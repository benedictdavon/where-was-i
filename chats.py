"""Find any T3 thread and write its whole conversation out as Markdown, plain text or JSON.

Follows T3's own rules for what a conversation contains (orchestrationV2Timeline.ts and ProjectionStore.ts in T3 0.1.16):
undone turns and messages cancelled while queued are left out, and a forked thread starts with its parent's history.
Only reads. Every query takes the thread id as a parameter, because helper threads have ids with ':' and '%' in them.
"""
from __future__ import annotations

import json
import re
from datetime import datetime

P = "orchestration_v2_projection_"
MAKERS = {"claude": "Claude", "codex": "Codex", "antigravity": "Antigravity"}
OUTPUT_LIMIT = 4000
RESERVED = re.compile(r"^(con|prn|aux|nul|com\d|lpt\d)$", re.I)


def maker(instance: str | None) -> str:
    return next((m for m in MAKERS if (instance or "").lower().startswith(m)), "other")


def moment(value: str | None) -> datetime | None:
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone() if value else None
    except ValueError:
        return None


def when(at: datetime | None) -> str:
    return f"{at.day} {at:%b %Y, %H:%M}" if at else "time unknown"


# ---------------------------------------------------------------- finding threads
def search(con, text: str = "", helpers: bool = False, offset: int = 0, limit: int = 40) -> dict:
    """Newest first. A search looks in titles and projects, then in the messages themselves."""
    text = " ".join(text.lower().split())[:200]
    con.create_function("lowered", 1, lambda s: s.lower() if s else "", deterministic=True)  # SQLite's own only knows A to Z
    rows = con.execute(f"""
        SELECT t.thread_id, t.title, coalesce(p.title, 'No project'), t.payload_json, t.updated_at,
               (SELECT count(*) FROM {P}turn_items i WHERE i.thread_id = t.thread_id AND i.type IN ('user_message', 'assistant_message'))
        FROM {P}threads t LEFT JOIN projection_projects p ON p.project_id = t.project_id
        WHERE t.deleted_at IS NULL ORDER BY t.updated_at DESC, t.thread_id""").fetchall()
    found_in_text = set()
    if text:
        found_in_text = {r[0] for r in con.execute(
            f"SELECT DISTINCT thread_id FROM {P}messages WHERE instr(lowered(json_extract(payload_json, '$.text')), ?) > 0", (text,))}
    named, said = [], []
    for tid, title, project, payload, at, count in rows:
        data = json.loads(payload)
        helper = (data.get("lineage") or {}).get("relationshipToParent") == "subagent"
        if (helper and not helpers) or not count:
            continue
        hit = not text or text in f"{title} {project}".lower()
        if hit or tid in found_in_text:
            seen = moment(at)
            (named if hit else said).append({
                "id": tid, "title": title, "project": project, "by": maker(data.get("providerInstanceId")), "helper": helper,
                "at": seen.timestamp() if seen else None, "count": count, "inside": not hit})
    found = named + said
    return {"chats": found[offset:offset + limit], "total": len(found)}


# ---------------------------------------------------------------- reading one conversation
def visible_items(con, tid: str, seen: frozenset = frozenset()) -> list[dict]:
    row = con.execute(f"SELECT payload_json, fork_run_ids_json, created_at FROM {P}threads WHERE thread_id = ?", (tid,)).fetchone()
    if not row:
        return []
    thread = json.loads(row[0])
    items = local_items(con, tid)
    fork = thread.get("forkedFrom") or {}
    if fork.get("type") == "run" and not (thread.get("lineage") or {}).get("sideChat") and fork.get("threadId") not in seen | {tid}:
        before = inherited(con, fork["threadId"], fork.get("runId"), json.loads(row[1]) if row[1] else None, row[2], seen | {tid})
        if before:
            items = before + [{"type": "fork", "at": row[2]}] + items
    return items


def local_items(con, tid: str, runs: set | None = None, keep_undone: bool = False, imported: bool = True) -> list[dict]:
    status = dict(con.execute(f"SELECT run_id, status FROM {P}runs WHERE thread_id = ?", (tid,)))
    was_cancelled = {r for (r,) in con.execute(f"SELECT DISTINCT run_id FROM {P}run_attempts WHERE thread_id = ? AND status = 'cancelled'", (tid,))}
    out = []
    for run, body in con.execute(f"SELECT run_id, payload_json FROM {P}turn_items WHERE thread_id = ? ORDER BY ordinal, turn_item_id", (tid,)):
        item, state = json.loads(body), status.get(run)
        if runs is not None and not (run in runs if run else imported):
            continue
        if state == "rolled_back":
            if not keep_undone:
                continue
            state = "cancelled" if run in was_cancelled else None
        if state in ("queued", "cancelled") and item.get("type") == "user_message" and item.get("inputIntent") == "queued_turn":
            continue
        item["at"] = item.get("startedAt") or item.get("completedAt") or item.get("updatedAt")
        out.append(item)
    return out


def inherited(con, source: str, run_id: str | None, members: list | None, forked_at: str, seen: frozenset) -> list[dict]:
    """The parent's conversation up to the turn this thread was forked from."""
    row = con.execute(f"SELECT payload_json FROM {P}threads WHERE thread_id = ?", (source,)).fetchone()
    cut = con.execute(f"SELECT ordinal FROM {P}runs WHERE run_id = ? AND thread_id = ?", (run_id, source)).fetchone()
    if not row or not cut:
        return []
    runs = set()
    for rid, ordinal, state, done in con.execute(f"SELECT run_id, ordinal, status, completed_at FROM {P}runs WHERE thread_id = ?", (source,)):
        undone_before = state == "rolled_back" and done and (moment(done) or datetime.max.astimezone()) < (moment(forked_at) or datetime.min.astimezone())
        if ordinal <= cut[0] and (rid in members if members is not None else not undone_before):
            runs.add(rid)
    own = local_items(con, source, runs, keep_undone=True, imported=json.loads(row[0]).get("historyOrigin") == "v1_import")
    whole = visible_items(con, source, seen)
    marker = next((i for i, x in enumerate(whole) if x["type"] == "fork"), None)
    return (whole[:marker + 1] if marker is not None else []) + own


def conversation(con, tid: str, work: bool = False) -> dict | None:
    row = con.execute(f"""SELECT t.title, coalesce(p.title, 'No project'), t.payload_json, t.created_at
                          FROM {P}threads t LEFT JOIN projection_projects p ON p.project_id = t.project_id
                          WHERE t.thread_id = ? AND t.deleted_at IS NULL""", (tid,)).fetchone()
    if not row:
        return None
    data = json.loads(row[2])
    agent = MAKERS.get(maker(data.get("providerInstanceId")), "Agent")
    helper = (data.get("lineage") or {}).get("relationshipToParent") == "subagent"
    entries = [e for e in (entry(x, agent, helper, work) for x in visible_items(con, tid)) if e]
    return {"id": tid, "title": row[0], "project": row[1], "agent": agent, "model": (data.get("modelSelection") or {}).get("model") or "",
            "created": row[3], "work": work, "entries": entries}


def clip(text: str) -> str:
    text = str(text or "").replace("\r\n", "\n").rstrip()
    if len(text) <= OUTPUT_LIMIT:
        return text
    half = OUTPUT_LIMIT // 2
    return f"{text[:half]}\n[... {len(text) - 2 * half:,} characters left out ...]\n{text[-half:]}"


def entry(x: dict, agent: str, helper: bool, work: bool) -> dict | None:
    """One line of the conversation: who, when and what. "work" entries are the agent's steps, only included on request."""
    kind, at = x.get("type"), x.get("at")
    text = str(x.get("text") or "").replace("\r\n", "\n").strip("\n")
    if kind == "user_message":
        who = "You" if x.get("createdBy") != "agent" else "Task" if helper else "T3" if x.get("creationSource") == "server" else "Another agent"
        files = [f"{a.get('name') or 'file'} ({a.get('mimeType') or 'unknown type'})" for a in x.get("attachments") or []]
        return {"kind": "message", "who": who, "at": at, "text": text, "files": files} if text or files else None
    if kind == "assistant_message":
        return {"kind": "message", "who": agent, "at": at, "text": text, "files": []} if text else None
    if kind == "proposed_plan":
        return {"kind": "message", "who": agent, "at": at, "text": "Proposed plan:\n\n" + str(x.get("markdown") or "").strip(), "files": []}
    if kind == "user_input_request":
        return {"kind": "question", "who": agent, "at": at, "pairs": answers(x)}
    if kind == "error":
        failure = x.get("failure") or {}
        return {"kind": "note", "at": at, "text": f"The run stopped: {failure.get('message') or 'unknown error'}"}
    if kind == "fork":
        return {"kind": "note", "at": at, "text": "Forked from the conversation above."}
    if not work:
        return None
    if kind == "command_execution":
        return {"kind": "work", "at": at, "label": "Command", "lang": "", "body": clip(x.get("input")), "result": clip(x.get("output"))}
    if kind == "file_change":
        return {"kind": "work", "at": at, "label": f"Changed {x.get('fileName') or 'a file'}", "lang": "diff", "body": clip(x.get("diffStr")), "result": ""}
    if kind == "dynamic_tool":
        body = x.get("input")
        out = x.get("output")
        return {"kind": "work", "at": at, "label": f"Tool: {x.get('toolName') or 'unknown'}", "lang": "json",
                "body": clip(json.dumps(body, ensure_ascii=False, indent=1) if body else ""),
                "result": clip(out if isinstance(out, str) else json.dumps(out, ensure_ascii=False, indent=1) if out else "")}
    if kind in ("web_search", "file_search"):
        terms = x.get("patterns") or [x.get("pattern") or ""]
        found = "\n".join(str(r.get("url") or "") for r in x.get("results") or [] if isinstance(r, dict))
        return {"kind": "work", "at": at, "label": "Web search" if kind == "web_search" else "File search", "lang": "",
                "body": clip("\n".join(map(str, terms))), "result": clip(found)}
    if kind == "subagent":
        return {"kind": "work", "at": at, "label": f"Helper: {x.get('title') or 'untitled'}", "lang": "", "body": clip(x.get("prompt")), "result": clip(x.get("result"))}
    if kind == "todo_list":
        steps = "\n".join(f"[{'x' if s.get('status') == 'completed' else ' '}] {s.get('text')}" for s in x.get("steps") or [])
        return {"kind": "work", "at": at, "label": "To-do list", "lang": "", "body": steps, "result": ""}
    return None


def answers(x: dict) -> list[dict]:
    given = (x.get("questionAnswer") or {}).get("answers") or {}
    texts = (x.get("questionAnswer") or {}).get("questionTextById") or {}
    pairs = []
    for q in x.get("questions") or []:
        text = q.get("question") or q.get("header") or ""
        value = next((given[k] for k in (q.get("id"), text, texts.get(q.get("id"))) if k in given), None)
        options = [o.get("label") if isinstance(o, dict) else str(o) for o in q.get("options") or []]
        pairs.append({"question": text, "options": [o for o in options if o],
                      "answer": ", ".join(map(str, value)) if isinstance(value, list) else str(value) if value not in (None, "") else ""})
    return pairs


# ---------------------------------------------------------------- writing it out
def close_fences(text: str) -> str:
    """An unfinished code block in one message must not swallow the rest of the file."""
    fence = None
    for line in text.split("\n"):
        m = re.match(r"^ {0,3}(`{3,}|~{3,})(.*)$", line)
        if not m:
            continue
        if fence is None:
            if not (m[1][0] == "`" and "`" in m[2]):
                fence = m[1]
        elif m[1][0] == fence[0] and len(m[1]) >= len(fence) and not m[2].strip():
            fence = None
    return f"{text}\n{fence}" if fence else text


def block(text: str, lang: str = "") -> str:
    ticks = "`" * max(3, 1 + max((len(m) for m in re.findall(r"`{3,}", text)), default=0))
    return f"{ticks}{lang}\n{text}\n{ticks}"


def markdown(c: dict) -> str:
    title = " ".join(c["title"].split())
    model = f" ({c['model']})" if c["model"] else ""
    out = [f"# {title}", f"- Project: {c['project']}\n- Agent: {c['agent']}{model}\n- Started: {when(moment(c['created']))}\n- Thread: `{c['id']}`"]
    speaker = None
    for e in c["entries"]:
        at = when(moment(e["at"]))
        if e["kind"] in ("message", "question"):
            if e["who"] != speaker:
                out += ["---", f"**{e['who']}** ({at})"]
                speaker = e["who"]
            if e["kind"] == "message":
                if e["text"]:
                    out.append(close_fences(e["text"]))
                if e["files"]:
                    out.append("Attached: " + ", ".join(e["files"]))
            else:
                for p in e["pairs"]:
                    options = "".join(f"\n> - {o}" for o in p["options"])
                    out.append("> **Question:** " + p["question"].replace("\n", "\n> ") + (f"\n>{options}" if options else "")
                               + "\n>\n> **Your answer:** " + (p["answer"] or "none").replace("\n", "\n> "))
        elif e["kind"] == "note":
            out.append(f"*{e['text']}* ({at})")
        else:
            out.append(f"**{e['label']}**")
            out += [block(e["body"], e["lang"])] if e["body"] else []
            out += ["Result:", block(e["result"])] if e["result"] else []
    return "\n\n".join(out) + "\n"


def plain(c: dict) -> str:
    out = [" ".join(c["title"].split()), f"{c['project']}, {c['agent']}, started {when(moment(c['created']))}"]
    speaker = None
    for e in c["entries"]:
        at = when(moment(e["at"]))
        if e["kind"] in ("message", "question") and e["who"] != speaker:
            out.append(f"{'=' * 60}\n{e['who']}, {at}")
            speaker = e["who"]
        if e["kind"] == "message":
            out += [e["text"]] if e["text"] else []
            out += ["Attached: " + ", ".join(e["files"])] if e["files"] else []
        elif e["kind"] == "question":
            out += [f"Question: {p['question']}\nYour answer: {p['answer'] or 'none'}" for p in e["pairs"]]
        elif e["kind"] == "note":
            out.append(f"[{e['text']}]")
        else:
            out.append(f"[{e['label']}]\n{e['body']}" + (f"\n[Result]\n{e['result']}" if e["result"] else ""))
    return "\n\n".join(out) + "\n"


def file_name(title: str, created: str | None, extension: str) -> str:
    """Safe on Windows: no reserved characters or names, no trailing dots, a sensible length."""
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f\x7f]+', " ", title)
    name = " ".join(name.split())[:80].strip(" .") or "chat"
    if RESERVED.match(name.split(".")[0].strip()):
        name = f"chat {name}"
    day = moment(created)
    return f"{name}{f' {day:%Y-%m-%d}' if day else ''}.{extension}"


def export(con, tid: str, form: str = "md", work: bool = False) -> dict | None:
    c = conversation(con, tid, work)
    if c is None:
        return None
    if form not in ("md", "txt", "json"):
        raise ValueError("Pick Markdown, text or JSON.")
    text = markdown(c) if form == "md" else plain(c) if form == "txt" else json.dumps(c, ensure_ascii=False, indent=2) + "\n"
    return {"name": file_name(c["title"], c["created"], form), "text": text, "title": c["title"],
            "messages": sum(e["kind"] == "message" for e in c["entries"])}

"""Tests against a throwaway T3 database and a fake t3 command. Nothing here touches the real T3."""
import http.client
import json
import sqlite3
import sys
import tempfile
import threading
import time
import unittest
from datetime import datetime, timedelta, timezone
from http.server import ThreadingHTTPServer
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import server as s  # noqa: E402

s.log = lambda *a: None  # keep test errors out of the real log

P = s.P
FAKE_CLI = """import json,sys,sqlite3,pathlib
here=pathlib.Path(sys.argv[1]); args=sys.argv[2:]; text=sys.stdin.buffer.read().decode('utf-8')
with open(here/'calls.jsonl','a',encoding='utf-8') as f: f.write(json.dumps({'args':args,'text':text})+'\\n')
if (here/'fail').exists(): print('No running T3 Code server.',file=sys.stderr); sys.exit(1)
if args[:2]==['thread','send']:
    c=sqlite3.connect(here/'userdata'/'statev2.sqlite')
    c.execute("INSERT INTO orchestration_v2_projection_messages (message_id,thread_id,role,created_at,payload_json) VALUES (?,?,?,?,?)",('sent-'+args[2],args[2],'user','2030-01-01T00:00:00Z',json.dumps({'text':text})))
    c.execute("INSERT INTO orchestration_v2_projection_runs VALUES (?,?,99,'running',NULL,NULL)",('run99-'+args[2],args[2])); c.commit()
print('{}')
"""


def tid(n: int) -> str:
    return f"00000000-0000-4000-8000-{n:012d}"


def stamp(minutes_ago: float) -> str:
    return (datetime.now(timezone.utc) - timedelta(minutes=minutes_ago)).strftime("%Y-%m-%dT%H:%M:%S.000Z")


class FakeT3(s.T3):
    def command(self):
        return [sys.executable, "-I", str(self.home / "cli.py"), str(self.home)], None

    def calls(self):
        try:
            return [json.loads(x) for x in (self.home / "calls.jsonl").read_text("utf-8").splitlines()]
        except FileNotFoundError:
            return []


def option(label, detail="", recommended=False, deletes=False):
    return {"label": label, "detail": detail, "recommended": recommended, "deletes": deletes}


def part(title, detail="", deletes=False, size="", recommended=False):
    return {"title": title, "detail": detail, "recommended": recommended, "deletes": deletes, "size": size}


def card(n, state="needs_you", topic="", question="", context="", urgency="optional", deadline="", note="", options=(), parts=()):
    return {"id": tid(n), "state": state, "topic": topic, "question": question, "context": context, "urgency": urgency,
            "deadline": deadline, "note": note, "options": list(options), "parts": list(parts)}


CARDS = [
    card(1, topic="PDF export method", question="Print window or real PDF download?", context="The report is correct, but printing turns pages sideways.",
         urgency="blocked", options=[option("Real PDF download", "More work, same result everywhere.", True), option("Keep the print window", "Less work.")]),
    card(2, topic="Merges and PDF patch", question="What can the agent merge?", context="Nothing has been merged yet.", urgency="blocked",
         parts=[part("Merge the website branches", "Both are on GitHub."), part("Merge PR #74 into master", "PDF reports ship later.")]),
    card(3, topic="Drive cleanup", question="Clear 31 GB of old test files?", context="All branches are on GitHub.",
         parts=[part("Close PR #71", "v1.0.4 replaced it."), part("Delete the old workspace", "Matches the zip, except the read alignments.", True, "19.4 GB"),
                part("Remove three abandoned runs", "The finished versions are kept.", False, "11.6 GB")]),
    card(4, topic="Data collector", question="Write the collector now?", context="The server isn't set up yet.",
         options=[option("Yes, write it"), option("Not yet")]),
    card(5, state="waiting", note="Waiting for a reply on issue #222."),
    card(6, state="finished", note="The old folder is deleted."),
    card(7, state="finished", note="All links were checked."),
    card(11, topic="Course report", question="Ready to submit the report?", context="The form is filled in.", urgency="blocked", deadline="Thu 24 Dec, 23:59",
         options=[option("Submit it"), option("Wait")]),
    card(12, topic="Old test branch", question="Delete the old test branch?", context="It is merged.", options=[option("Delete the branch", "It is on master."), option("Keep it")]),
    *[card(n, topic=f"Extra idea {n}", question=f"Try extra idea {n}?", context="Nothing depends on this.", options=[option("Yes"), option("No")]) for n in (13, 14, 15)],
]


SWITCHES = {13: ("haiku", "Only a small tidy-up is left"), 1: ("opus", "The design is still open")}
USES = {13: "claude-opus-5-6", 1: "claude-sonnet-5-5"}


class FakeReader(s.Reader):
    def __init__(self):
        self.read_calls, self.link_calls, self.broken = [], 0, False

    def read(self, threads):
        if self.broken:
            raise RuntimeError("Usage limit reached")
        self.read_calls.append([t["id"] for t in threads])
        known = {c["id"]: c for c in json.loads(json.dumps(CARDS))}
        out = {t["id"]: s.clean_card(known.get(t["id"]) or card(0, state="finished", note="Done.")) for t in threads}
        for n, (tier, why) in SWITCHES.items():
            if tid(n) in out:
                out[tid(n)].update(next_model=tier, model_why=why)
        return out

    def suggest(self, task, model):
        self.suggest_calls = [*getattr(self, "suggest_calls", []), (task, model)]
        if self.broken:
            raise RuntimeError("Usage limit reached")
        return {"level": "easy" if "typo" in task else "extreme", "why": "One small text edit"}

    def links(self, cards, repos):
        self.link_calls += 1
        waits = [{"thread": tid(2), "parts": [1], "on": tid(1), "why": "the PDF answer decides what PR #74 ships"}]
        return s.clean_links({"waits": waits if tid(1) in cards and tid(2) in cards else [], "outdated": [{"thread": tid(7), "why": "Newer links replaced it"}]}, cards)


def add_item(con, thread, run, ordinal, kind, at="2026-12-20T10:00:00Z", **data):
    body = {"type": kind, "startedAt": at, "runId": run, **data}
    con.execute(f"INSERT INTO {P}turn_items VALUES (?,?,?,?,?,'completed',?,?)", (thread, run, kind, ordinal, json.dumps(body), at, f"{thread}-{ordinal:04d}"))


def make_home(home: Path):
    (home / "userdata").mkdir(parents=True)
    (home / "cli.py").write_text(FAKE_CLI, "utf-8")
    con = sqlite3.connect(home / "userdata" / "statev2.sqlite")
    con.executescript(f"""
      CREATE TABLE {P}threads (thread_id TEXT, project_id TEXT, title TEXT, payload_json TEXT, archived_at TEXT, deleted_at TEXT,
        created_at TEXT DEFAULT '2026-12-20T09:00:00Z', updated_at TEXT DEFAULT '2026-12-21T09:00:00Z', fork_run_ids_json TEXT);
      CREATE TABLE {P}run_attempts (run_id TEXT, thread_id TEXT, status TEXT);
      CREATE TABLE projection_projects (project_id TEXT, title TEXT, workspace_root TEXT, archived_at TEXT, deleted_at TEXT);
      CREATE TABLE {P}messages (message_id TEXT, thread_id TEXT, role TEXT, created_at TEXT, payload_json TEXT, run_id TEXT);
      CREATE TABLE {P}runs (run_id TEXT, thread_id TEXT, ordinal INT, status TEXT, completed_at TEXT, requested_at TEXT);
      CREATE TABLE {P}subagents (thread_id TEXT, status TEXT, payload_json TEXT);
      CREATE TABLE {P}runtime_requests (thread_id TEXT, kind TEXT, status TEXT);
      CREATE TABLE {P}turn_items (thread_id TEXT, run_id TEXT, type TEXT, ordinal INT, payload_json TEXT, status TEXT, updated_at TEXT, turn_item_id TEXT);
      INSERT INTO projection_projects VALUES ('p1','lab-tool','C:/nowhere/lab-tool',NULL,NULL);""")
    con.execute("INSERT INTO projection_projects VALUES ('scratch','No project',?,NULL,NULL)", (str(home / "scratch"),))
    for n in range(1, 16):
        status = {8: "running", 9: "failed", 10: "failed"}.get(n, "completed")
        con.execute(f"INSERT INTO {P}threads (thread_id,project_id,title,payload_json) VALUES (?,?,?,?)", (tid(n), "p1", f"Thread {n}", json.dumps({"lineage": {"parentThreadId": None}, "providerInstanceId": ("claudeAgent", "claudeAgent", "codex", "antigravity")[n % 4],
            **({"modelSelection": {"instanceId": "claudeAgent", "model": USES[n], "options": [{"id": "effort", "value": "high"}]}} if n in USES else {})})))
        con.execute(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES (?,?,?,?,?)", (f"u{n}", tid(n), "user", stamp(60 * n + 5), json.dumps({"text": f"Please do task {n}"})))
        con.execute(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES (?,?,?,?,?)", (f"a{n}", tid(n), "assistant", stamp(60 * n), json.dumps({"text": f"**Result {n}**\n\n1. Done <b>x</b>"})))
        con.execute(f"INSERT INTO {P}runs VALUES (?,?,1,?,?,?)", (f"r{n}", tid(n), status, None if status == "running" else stamp(60 * n), stamp(60 * n + 5)))
    for n in range(1, 16):
        new = {"at": stamp(1)} if n == 8 else {}
        add_item(con, tid(n), f"r{n}", 1, "user_message", **new, text=f"Please do task {n}", createdBy="user", creationSource="web", inputIntent="turn_start")
        add_item(con, tid(n), f"r{n}", 2, "assistant_message", **new, text=f"**Result {n}**\n\n1. Done <b>x</b>")
    err = lambda n, **f: con.execute(f"INSERT INTO {P}turn_items VALUES (?,?,'error',50,?,'failed',NULL,'e')", (tid(n), f"r{n}", json.dumps({"failure": f})))
    err(9, **{"class": "usage_limit", "message": "Limit", "resetAt": stamp(-120)})
    err(10, **{"class": "provider_error", "message": "Can't reach the server"})
    con.commit()
    con.close()


CREW = [(21, "PDF export", "report-service", "read think edit run edit edit read edit", 0.1, 34, 0), (22, "Lighthouse beam", "portfolio-site", "edit run read run", 0.2, 6, 0),
        (23, "Literature review", "paper-reader", "web read web read team team", 1, 52, 3), (24, "Freshness fixes", "dev-tools", "read edit run read think", 0.3, 18, 0),
        (25, "Archive download", "paper-reader", "run read run", 11, 71, 0), (26, "Course report", "course-project", "read web read web", 0.1, 3, 0)]


def add_agents(home: Path, crew=CREW, file="PdfExport.tsx"):
    """Busy agents in every state, for looking at the Working view."""
    con = sqlite3.connect(home / "userdata" / "statev2.sqlite")
    seq = {"edit": ("file_change", {"fileName": f"C:/x/src/{file}"}), "run": ("command_execution", {}), "read": ("dynamic_tool", {"toolName": "Read"}),
           "think": ("reasoning", {}), "web": ("web_search", {}), "team": ("subagent", {}), "write": ("assistant_message", {})}
    for n, title, project, steps, quiet, minutes, helpers in crew:
        con.execute("INSERT INTO projection_projects VALUES (?,?,?,NULL,NULL)", (f"p{n}", project, f"C:/nowhere/{n}"))
        con.execute(f"INSERT INTO {P}threads (thread_id,project_id,title,payload_json) VALUES (?,?,?,?)", (tid(n), f"p{n}", title, json.dumps({"lineage": {"parentThreadId": None}, "providerInstanceId": {22: "antigravity", 24: "codex", 26: "codex"}.get(n, "claudeAgent_claude_personal")})))
        con.execute(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES (?,?,?,?,?)", (f"a{n}", tid(n), "assistant", stamp(minutes), json.dumps({"text": "Working on it."})))
        con.execute(f"INSERT INTO {P}runs VALUES (?,?,1,?,NULL,?)", (f"r{n}", tid(n), "completed" if helpers else "running", stamp(minutes)))
        names = steps.split()
        for i, k in enumerate(names):
            kind, body = seq[k]
            con.execute(f"INSERT INTO {P}turn_items VALUES (?,?,?,?,?,?,?,'s')", (tid(n), f"r{n}", kind, i, json.dumps(body), "running" if i == len(names) - 1 else "completed", stamp(quiet + len(names) - 1 - i)))
        for h, by in (("Harness review", "codex"), ("Data provenance audit", "claudeAgent"), ("Baselines", "codex"))[:helpers]:
            con.execute(f"INSERT INTO {P}subagents VALUES (?,'running',?)", (tid(n), json.dumps({"id": h, "title": h, "providerInstanceId": by})))
    con.commit()
    con.close()


REPOS = [{"path": "C:/x/paper-reader", "name": "paper-reader", "detail": "Never committed, and it has no GitHub repo.", "group": "first", "never": True},
         {"path": "C:/x/hiring-app", "name": "hiring-app", "detail": "107 uncommitted changes.", "group": "first", "never": False},
         {"path": "C:/x/chess-engine", "name": "chess-engine", "detail": "61 commits and no GitHub repo.", "group": "older", "never": False}]


def make_board(folder: Path, undo=0.4) -> s.Board:
    home = folder / "t3"
    if not home.exists():
        make_home(home)
    cfg = {**s.DEFAULTS, "undo_seconds": undo, "undo_seconds_delete": undo * 2, "repo_roots": []}
    board = s.Board(cfg, FakeT3(str(home)), FakeReader(), folder / "data")
    board.repo_loop = lambda: None
    board.repos = json.loads(json.dumps(REPOS))
    return board


def serve(board: s.Board, token="secret"):
    server = ThreadingHTTPServer(("127.0.0.1", 0), BaseHandler)
    port = server.server_address[1]
    server.RequestHandlerClass = s.make_handler(board, port, token)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, port


class BaseHandler:  # replaced once the port is known
    pass


class BoardTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.dir = Path(self.tmp.name)
        self.board = make_board(self.dir)
        self.board.read_changed()

    def tearDown(self):
        self.board.stop.set()
        time.sleep(0.05)
        self.tmp.cleanup()

    def ask(self, n):
        return next((a for a in self.board.state()["asks"] if a["id"] == (tid(n) if isinstance(n, int) else n)), None)

    def sending(self):
        threading.Thread(target=self.board.send_loop, daemon=True).start()

    def wait(self, check, seconds=8):
        end = time.time() + seconds
        while time.time() < end:
            if check():
                return True
            time.sleep(0.05)
        return False

    def sql(self, *a):
        con = sqlite3.connect(self.board.t3.db)
        con.execute(*a)
        con.commit()
        con.close()

    def test_sorting_into_groups_and_levels(self):
        st = self.board.state()
        level = {a["id"]: a["level"] for a in st["asks"]}
        self.assertEqual(level["backup"], 1)
        self.assertEqual(level[tid(1)], 1, "another thread waits on it")
        self.assertEqual(level[tid(11)], 1, "it has a deadline")
        self.assertEqual(level[tid(2)], 2, "the agent can't finish without it")
        self.assertEqual(level[tid(4)], 3, "an extra")
        self.assertEqual([x["id"] for x in st["working"]], [tid(8)])
        self.assertEqual({x["id"] for x in st["waiting"]}, {tid(5), tid(9)})
        self.assertEqual({x["id"] for x in st["finished"]}, {tid(6), tid(7)})
        self.assertIn("Can't reach the server", self.ask(10)["context"])
        self.assertEqual(sorted(a["level"] for a in st["asks"]), [a["level"] for a in st["asks"]])
        self.assertEqual([a["id"] for a in st["asks"][:3]], [tid(11), tid(1), "backup"], "deadline, then what unblocks others")

    def test_only_changed_threads_are_read_again(self):
        reader = self.board.reader
        before, links = len(reader.read_calls), reader.link_calls
        self.board.read_changed()
        self.assertEqual((len(reader.read_calls), reader.link_calls), (before, links))
        self.sql(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES ('new',?,'assistant','2031-01-01T00:00:00Z','{{\"text\":\"More\"}}')", (tid(4),))
        self.assertIsNone(self.ask(4), "an old question must not show for a changed thread")
        self.board.read_changed()
        self.assertEqual(reader.read_calls[-1], [tid(4)])

    def test_nothing_shows_before_it_is_compared_with_newer_work(self):
        self.board.saved["links"] = {}
        st = self.board.state()
        self.assertEqual({a["id"] for a in st["asks"]}, {"backup", tid(10)}, "only what needs no reading")
        self.assertEqual(st["unread"], 12)
        self.board.read_changed()
        self.assertEqual(self.board.state()["unread"], 0)

    def test_summaries_from_older_rules_are_not_shown(self):
        old, s.READER_VERSION = s.READER_VERSION, s.READER_VERSION + 1
        try:
            self.board = make_board(self.dir)
            self.assertEqual({a["id"] for a in self.board.state()["asks"]}, {"backup", tid(10)})
        finally:
            s.READER_VERSION = old

    def test_activity_comes_from_recorded_steps(self):
        add_agents(self.board.t3.home)
        w = {x["id"]: x["activity"] for x in self.board.state()["working"]}
        self.assertEqual((w[tid(21)]["kind"], w[tid(21)]["text"], w[tid(21)]["busy"]), ("edit", "Editing PdfExport.tsx", True))
        self.assertEqual(w[tid(22)]["text"], "Running a command")
        self.assertEqual([(h["title"], h["by"]) for h in w[tid(23)]["helpers"]], [("Harness review", "codex"), ("Data provenance audit", "claude"), ("Baselines", "codex")])
        self.assertAlmostEqual((time.time() - w[tid(25)]["last"]) / 60, 11, delta=0.2)
        self.assertEqual(w[tid(24)]["steps"], ["read", "edit", "run", "read", "think"])

    def test_quiet_threads_can_wait(self):
        self.sql(f"UPDATE {P}runs SET completed_at=? WHERE thread_id=?", (stamp(60 * 24 * 4 + 5), tid(2)))
        a = self.ask(2)
        self.assertEqual((a["level"], a["why"][1]), (3, "Quiet for 4 days"))

    def test_answer_waits_then_sends_exact_text(self):
        a = self.ask(1)
        text = "Print window or real PDF download?\nReal PDF download – 真的 \"quoted\" & %PATH%"
        self.board.answer({"id": a["id"], "rev": a["rev"], "text": text})
        self.sending()
        self.assertEqual(self.board.t3.calls(), [])
        self.assertTrue(self.wait(lambda: self.board.t3.calls()))
        call = self.board.t3.calls()[0]
        self.assertEqual(call["args"], ["thread", "send", tid(1), "-", "--json"])
        self.assertEqual(call["text"], text)
        self.assertTrue(self.wait(lambda: tid(1) in [w["id"] for w in self.board.state()["working"]]))
        self.assertEqual(len(self.board.t3.calls()), 1)

    def test_undo_stops_it(self):
        a = self.ask(1)
        job = self.board.answer({"id": a["id"], "rev": a["rev"], "text": "x"})["job"]
        self.sending()
        self.board.cancel({"job": job})
        time.sleep(0.9)
        self.assertEqual(self.board.t3.calls(), [])
        self.assertNotIn("job", self.ask(1))

    def test_nothing_is_sent_to_a_thread_that_moved_on(self):
        a = self.ask(3)
        self.board.answer({"id": a["id"], "rev": a["rev"], "text": "yes, delete it", "deletes": True})
        self.sql(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES ('later',?,'assistant','2031-01-01T00:00:00Z','{{\"text\":\"Wait, I found a problem\"}}')", (tid(3),))
        self.sending()
        self.assertTrue(self.wait(lambda: [j for j in self.board.state()["jobs"] if j["state"] == "moved"]))
        self.assertEqual(self.board.t3.calls(), [])

    def test_failure_brings_the_question_back(self):
        (self.board.t3.home / "fail").touch()
        a = self.ask(1)
        self.board.answer({"id": a["id"], "rev": a["rev"], "text": "x"})
        self.sending()
        self.assertTrue(self.wait(lambda: (self.ask(1) or {}).get("job", {}).get("state") == "failed"))
        self.assertIn("No running T3", self.ask(1)["job"]["error"])

    def test_no_double_answers_and_no_commands(self):
        a = self.ask(1)
        self.board.answer({"id": a["id"], "rev": a["rev"], "text": "/clear"})
        self.assertEqual(next(iter(self.board.saved["jobs"].values()))["text"], "Answer: /clear")
        with self.assertRaises(ValueError):
            self.board.answer({"id": a["id"], "rev": a["rev"], "text": "again"})
        for bad in ("backup", "x & calc", tid(1) + "\n"):
            with self.assertRaises(ValueError):
                self.board.answer({"id": bad, "rev": "", "text": "x"})

    def test_restart_never_sends_an_old_answer(self):
        a = self.ask(1)
        self.board.answer({"id": a["id"], "rev": a["rev"], "text": "x"})
        self.board = make_board(self.dir)
        self.sending()
        time.sleep(0.9)
        self.assertEqual(self.board.t3.calls(), [])
        self.assertEqual(self.ask(1)["job"]["state"], "failed")

    def test_locks_follow_answers_not_postponing(self):
        self.assertEqual(self.ask(2)["parts"][1]["lock"]["on"], tid(1))
        self.assertNotIn("lock", self.ask(2)["parts"][0])
        a = self.ask(1)
        self.board.later({"id": a["id"], "rev": a["rev"], "on": True})
        self.assertTrue(self.ask(1)["later"])
        self.assertIn("lock", self.ask(2)["parts"][1])
        self.board.answer({"id": a["id"], "rev": a["rev"], "text": "x"})
        self.assertNotIn("lock", self.ask(2)["parts"][1])

    def test_link_loops_are_refused(self):
        cards = {i: {"state": "needs_you", "parts": []} for i in "abc"}
        w = lambda a, b: {"thread": a, "on": b, "parts": [], "why": ""}
        out = s.clean_links({"waits": [w("a", "b"), w("b", "c"), w("c", "a"), w("a", "a"), w("a", "zz")], "outdated": []}, cards)
        self.assertEqual([(x["thread"], x["on"]) for x in out["waits"]], [("a", "b"), ("b", "c")])

    def test_deletions_are_caught_even_if_the_model_misses_them(self):
        self.assertTrue(self.ask(3)["parts"][2]["deletes"], "'Remove three abandoned runs' was not marked by the model")
        self.assertTrue(self.ask(12)["options"][0]["deletes"])
        self.assertFalse(self.ask(3)["parts"][0]["deletes"])

    def test_numbers_survive_cleaning(self):
        self.assertEqual(s.plain("19.4 GB"), "19.4 GB")
        self.assertEqual(s.plain("1. First\n- **Second** `x`"), "First Second x")
        self.assertEqual(s.plain("-5 degrees"), "-5 degrees")

    def test_clearing_lasts_until_a_new_message(self):
        f = [x for x in self.board.state()["finished"]]
        self.board.hide({"threads": [{"id": x["id"], "rev": x["rev"]} for x in f], "on": True})
        self.assertEqual(self.board.state()["finished"], [])
        self.sql(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES ('n6',?,'assistant','2031-01-01T00:00:00Z','{{\"text\":\"Also\"}}')", (tid(6),))
        self.board.read_changed()
        self.assertEqual([x["id"] for x in self.board.state()["finished"]], [tid(6)])

    def test_backup_plan_starts_one_thread_and_can_be_undone(self):
        job = self.board.plan({"path": "C:/x/paper-reader"})["job"]
        self.assertIn("hiring-app", self.ask("backup")["question"])
        self.board.cancel({"job": job})
        self.assertIn("both", self.ask("backup")["options"][0]["label"])
        self.board.plan({"path": "C:/x/paper-reader"})
        self.sending()
        self.assertTrue(self.wait(lambda: self.board.t3.calls()))
        call = self.board.t3.calls()[0]
        self.assertEqual(call["args"][:4], ["thread", "start", "scratch", "-"])
        self.assertIn("Don't commit, push", call["text"])
        with self.assertRaises(ValueError):
            self.board.plan({"path": "C:/Windows"})

    def test_reader_errors_leave_the_board_working(self):
        self.board.reader.broken = True
        self.sql(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES ('n4',?,'assistant','2031-01-01T00:00:00Z','{{\"text\":\"New\"}}')", (tid(4),))
        with self.assertRaises(RuntimeError):
            self.board.read_changed()
        self.assertIsNotNone(self.ask(1))
        self.assertEqual(self.board.state()["unread"], 1)

    def test_the_office_alone_never_counts_as_an_open_board(self):
        fresh = make_board(self.dir / "office")
        fresh.last_seen -= 60
        shown = fresh.office()
        self.assertFalse(fresh.watched())
        self.assertGreater(fresh.last_used, time.time() - 5)  # but it keeps the server running
        self.assertEqual((shown["unread"], shown["jobs"], shown["error"]), (0, [], ""))
        self.assertEqual([w["id"] for w in shown["working"]], [tid(8)])
        self.assertIn(tid(10), [a["id"] for a in shown["asks"]])  # a failed run needs no reading
        self.assertIn(tid(1), [t["id"] for t in shown["stopped"]])
        self.assertEqual([t["at"] for t in shown["stopped"]], sorted((t["at"] for t in shown["stopped"]), reverse=True))
        self.assertEqual(fresh.reader.read_calls, [])
        fresh.read_changed()
        shown = fresh.office()
        self.assertEqual(shown["stopped"], [])  # what the board already read is used
        self.assertIn(tid(1), [a["id"] for a in shown["asks"]])
        self.assertNotIn("stopped", fresh.state())
        self.assertTrue(fresh.watched())

    def test_database_is_opened_read_only(self):
        with self.board.t3.connect() as con, self.assertRaises(sqlite3.OperationalError):
            con.execute(f"DELETE FROM {P}threads")

    def test_other_pages_cannot_use_the_board(self):
        server, port = serve(self.board)
        host = f"127.0.0.1:{port}"

        def call(method, path, body=None, **headers):
            con = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
            con.request(method, path, body, {"Host": host, **{k.replace("_", "-"): v for k, v in headers.items()}})
            r = con.getresponse()
            data = r.read()
            con.close()
            return r.status, data, r.headers

        js = {"Content_Type": "application/json"}
        self.assertEqual(call("GET", "/api/state")[0], 403)
        self.assertEqual(call("GET", "/api/state", X_Board_Token="secret")[0], 200)
        self.assertEqual(call("GET", "/", Host="evil.example")[0], 403)
        self.assertEqual(call("POST", "/api/reread", "{}", X_Board_Token="secret", Origin="https://evil.example", **js)[0], 403)
        self.assertEqual(call("POST", "/api/reread", "{}", X_Board_Token="wrong", **js)[0], 403)
        self.assertEqual(call("POST", "/api/reread", "{}", X_Board_Token="secret", Content_Type="text/plain")[0], 403)
        self.assertEqual(call("POST", "/api/reread", "{}", X_Board_Token="secret", Origin=f"http://{host}", **js)[0], 200)
        self.assertEqual(call("POST", "/api/cancel", "{}", X_Board_Token="secret", **js)[0], 400)
        for path in ("/server.py", "/../server.py", "/data/state.json", "/config.json"):
            self.assertEqual(call("GET", path, X_Board_Token="secret")[0], 404)
        status, page, headers = call("GET", "/")
        self.assertIn(b'content="secret"', page)
        self.assertTrue(headers["Content-Security-Policy"].endswith("frame-ancestors t3code://app"))
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    if sys.argv[1:2] == ["--demo"]:  # a board on fake data, for trying the page: --demo <folder> [undo seconds] [quiet]
        folder = Path(sys.argv[2])
        demo = make_board(folder, float(sys.argv[3]) if len(sys.argv) > 3 else 10)
        add_agents(demo.t3.home)
        if sys.argv[4:] == ["quiet"]:
            demo.last_seen -= 60
        demo.start()
        web, number = serve(demo, "demo")
        print(number, flush=True)
        while True:
            time.sleep(1)
    unittest.main()

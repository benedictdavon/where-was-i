"""Tests for finding and exporting conversations, on a throwaway database."""
import json
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

sys.dont_write_bytecode = True
sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent)]
import chats  # noqa: E402
from test_board import P, add_item, make_home, tid  # noqa: E402

HELPER = "thread:delegated-task:command%3Amcp%3Aabc:delegate-task%3Aone"


class ChatsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        home = Path(self.tmp.name) / "t3"
        make_home(home)
        self.con = sqlite3.connect(home / "userdata" / "statev2.sqlite")
        self.thread("A", "Main chat")

    def tearDown(self):
        self.con.close()
        self.tmp.cleanup()

    def thread(self, i, title, by="claudeAgent", created="2026-12-20T09:00:00Z", updated="2026-12-22T09:00:00Z", members=None, **data):
        data = {"providerInstanceId": by, "modelSelection": {"model": "model-x"}, "lineage": {}, **data}
        self.con.execute(f"INSERT INTO {P}threads (thread_id,project_id,title,payload_json,created_at,updated_at,fork_run_ids_json) VALUES (?,?,?,?,?,?,?)",
                         (i, "p1", title, json.dumps(data), created, updated, json.dumps(members) if members is not None else None))

    def run_(self, i, run, ordinal, status="completed", done="2026-12-20T10:30:00Z"):
        self.con.execute(f"INSERT INTO {P}runs VALUES (?,?,?,?,?,NULL)", (run, i, ordinal, status, done))

    def turn(self, i, run, ordinal, you, agent, status="completed", intent="turn_start", done="2026-12-20T10:30:00Z", **extra):
        self.run_(i, run, ordinal, status, done)
        add_item(self.con, i, run, ordinal * 10, "user_message", text=you, createdBy="user", creationSource="web", inputIntent=intent, **extra)
        if agent:
            add_item(self.con, i, run, ordinal * 10 + 1, "assistant_message", text=agent)

    def texts(self, i, work=False):
        return [e.get("text") or e.get("label") for e in chats.conversation(self.con, i, work)["entries"]]

    def test_order_speakers_and_details(self):
        self.turn("A", "r1", 1, "Hello", "Hi", attachments=[{"name": "a.png", "mimeType": "image/png"}])
        add_item(self.con, "A", "r1", 12, "assistant_message", text="More")
        self.con.execute(f"UPDATE {P}turn_items SET rowid = rowid + 1000 WHERE ordinal = 10")
        md = chats.export(self.con, "A")["text"]
        self.assertTrue(md.startswith("# Main chat\n\n- Project: lab-tool\n- Agent: Claude (model-x)\n"))
        self.assertLess(md.index("Hello"), md.index("Hi"))
        self.assertIn("Attached: a.png (image/png)", md)
        self.assertEqual(md.count("**Claude** ("), 1, "one heading for a run of agent messages")

    def test_undone_and_cancelled_turns_are_left_out(self):
        self.turn("A", "r1", 1, "keep", "kept")
        self.turn("A", "r2", 2, "undone", "undone answer", status="rolled_back")
        self.turn("A", "r3", 3, "never sent", None, status="cancelled", intent="queued_turn")
        self.turn("A", "r4", 4, "sent, then stopped", "partial", status="cancelled")
        self.assertEqual(self.texts("A"), ["keep", "kept", "sent, then stopped", "partial"])

    def test_fork_starts_with_the_parents_history(self):
        self.turn("A", "r1", 1, "one", "1")
        self.turn("A", "r2", 2, "undone before", "x", status="rolled_back", done="2026-12-20T11:00:00Z")
        self.turn("A", "r3", 3, "three", "3")
        self.turn("A", "r4", 4, "after the fork", "4")
        self.thread("B", "Fork", created="2026-12-20T12:00:00Z", forkedFrom={"type": "run", "threadId": "A", "runId": "r3"}, lineage={"relationshipToParent": "fork", "parentThreadId": "A"})
        self.turn("B", "b1", 1, "new", "path")
        want = ["one", "1", "three", "3", "Forked from the conversation above.", "new", "path"]
        self.assertEqual(self.texts("B"), want)
        # undoing the parent's turn later does not rewrite the fork
        self.con.execute(f"UPDATE {P}runs SET status='rolled_back', completed_at='2026-12-21T00:00:00Z' WHERE run_id='r3'")
        self.assertEqual(self.texts("B"), want)
        # an explicit member list wins, and a fork of a fork keeps both prefixes
        self.thread("C", "Members", created="2026-12-22T00:00:00Z", members=["r1"], forkedFrom={"type": "run", "threadId": "A", "runId": "r3"})
        self.assertEqual(self.texts("C"), ["one", "1", "Forked from the conversation above."])
        self.thread("D", "Again", created="2026-12-23T00:00:00Z", forkedFrom={"type": "run", "threadId": "B", "runId": "b1"})
        self.assertEqual(self.texts("D"), want + ["Forked from the conversation above."])

    def test_broken_or_circular_forks_do_not_hang(self):
        self.thread("X", "X", forkedFrom={"type": "run", "threadId": "Y", "runId": "y1"})
        self.thread("Y", "Y", forkedFrom={"type": "run", "threadId": "X", "runId": "x1"})
        self.turn("X", "x1", 1, "x", "x!")
        self.turn("Y", "y1", 1, "y", "y!")
        self.assertIn("x", self.texts("X"))
        self.thread("Z", "Z", forkedFrom={"type": "run", "threadId": "gone", "runId": "r"})
        self.turn("Z", "z1", 1, "z", "z!")
        self.assertEqual(self.texts("Z"), ["z", "z!"])

    def test_questions_keep_their_answers(self):
        self.run_("A", "r1", 1)
        add_item(self.con, "A", "r1", 1, "user_input_request", questions=[{"id": "q1", "question": "Which one?", "options": [{"label": "Red"}, {"label": "Blue"}]}, {"id": "q2", "question": "Why?", "options": []}],
                 questionAnswer={"answers": {"Which one?": "Blue", "q2": ["a", "b"]}, "questionTextById": {"q1": "Which one?"}})
        md = chats.export(self.con, "A")["text"]
        self.assertIn("**Question:** Which one?", md)
        self.assertIn("> - Red", md)
        self.assertIn("**Your answer:** Blue", md)
        self.assertIn("**Your answer:** a, b", md)

    def test_steps_only_on_request_and_shortened(self):
        self.turn("A", "r1", 1, "go", "done")
        add_item(self.con, "A", "r1", 12, "command_execution", input="echo ```", output="x" * 9000)
        add_item(self.con, "A", "r1", 13, "file_change", fileName="a.py", diffStr="+1")
        add_item(self.con, "A", "r1", 14, "reasoning", text="private thoughts")
        self.assertEqual(self.texts("A"), ["go", "done"])
        md = chats.export(self.con, "A", "md", True)["text"]
        self.assertIn("````\necho ```\n````", md)
        self.assertIn("5,000 characters left out", md)
        self.assertIn("```diff\n+1\n```", md)
        self.assertNotIn("private thoughts", md)

    def test_an_open_code_block_cannot_swallow_the_rest(self):
        self.turn("A", "r1", 1, "look:\n```py\nx = 1", "answer")
        md = chats.export(self.con, "A")["text"]
        self.assertIn("```py\nx = 1\n```\n\n---", md)
        self.assertEqual(chats.close_fences("a\n````\n```\n````"), "a\n````\n```\n````")
        self.assertEqual(chats.close_fences("use ```inline``` here"), "use ```inline``` here")

    def test_formats(self):
        self.turn("A", "r1", 1, "你好 \"quoted\" \\ back", "ok\r\nfine")
        self.assertIn("你好 \"quoted\" \\ back", chats.export(self.con, "A", "txt")["text"])
        self.assertIn("ok\nfine", chats.export(self.con, "A", "md")["text"])
        data = json.loads(chats.export(self.con, "A", "json")["text"])
        self.assertEqual([e["who"] for e in data["entries"]], ["You", "Claude"])
        self.assertEqual(data["entries"][0]["text"], "你好 \"quoted\" \\ back")
        with self.assertRaises(ValueError):
            chats.export(self.con, "A", "exe")
        self.assertIsNone(chats.export(self.con, "nope"))

    def test_file_names_are_safe_on_windows(self):
        name = lambda t: chats.file_name(t, "2026-12-20T09:00:00Z", "md")
        self.assertEqual(name('a/b\\c:d*e?"f"<g>|h'), "a b c d e f g h 2026-12-20.md")
        self.assertEqual(name("../../etc/passwd"), "etc passwd 2026-12-20.md")
        self.assertEqual(name("con"), "chat con 2026-12-20.md")
        self.assertEqual(name("???"), "chat 2026-12-20.md")
        self.assertLessEqual(len(name("x" * 500)), 100)
        self.assertEqual(chats.file_name("NUL.txt", None, "md"), "chat NUL.txt.md")

    def test_search(self):
        self.turn("A", "r1", 1, "x", "y")
        self.con.execute(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES ('m','A','user','2026-12-20T09:00:00Z',?)", (json.dumps({"text": "Find the ZEBRA 100% \"here\""}),))
        self.thread(HELPER, "Helper one", by="codex", lineage={"relationshipToParent": "subagent", "parentThreadId": "A"})
        add_item(self.con, HELPER, None, 1, "user_message", text="zebra task", createdBy="agent")
        self.con.execute(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES ('h',?,'user','2026-12-20T09:00:00Z','{{\"text\":\"zebra task\"}}')", (HELPER,))
        found = lambda *a, **k: [(c["id"], c["inside"]) for c in chats.search(self.con, *a, **k)["chats"]]
        self.assertEqual(found("main CHAT"), [("A", False)])
        self.assertEqual(found("zebra"), [("A", True)])
        self.assertEqual({i for i, _ in found("zebra", True)}, {"A", HELPER})
        self.assertEqual(found('100% "here"'), [("A", True)])
        self.assertEqual(found("%"), [("A", True)], "a percent sign is not a wildcard")
        self.assertEqual(found("' OR 1=1 --"), [])
        every = chats.search(self.con)
        self.assertEqual(every["total"], 16)
        self.assertEqual(every["chats"][0]["id"], "A")
        self.assertEqual(len(chats.search(self.con, offset=10, limit=4)["chats"]), 4)
        self.con.execute(f"UPDATE {P}threads SET deleted_at='x' WHERE thread_id='A'")
        self.assertEqual(found("zebra"), [])
        self.assertIsNone(chats.export(self.con, "A"))

    def test_helper_threads_export_too(self):
        self.thread(HELPER, "Helper", by="codex", lineage={"relationshipToParent": "subagent", "parentThreadId": "A"})
        add_item(self.con, HELPER, None, 1, "user_message", text="Do this", createdBy="agent", creationSource="mcp")
        add_item(self.con, HELPER, None, 2, "assistant_message", text="Did it")
        self.assertEqual([e["who"] for e in chats.conversation(self.con, HELPER)["entries"]], ["Task", "Codex"])


if __name__ == "__main__":
    unittest.main()

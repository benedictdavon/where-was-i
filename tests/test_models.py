"""Tests for picking and recommending models. No Claude is called."""
import http.client
import json
import sys
import tempfile
import threading
import time
import unittest
from pathlib import Path
from unittest import mock

sys.dont_write_bytecode = True
sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent)]
import models  # noqa: E402
import server as s  # noqa: E402
from test_board import P, make_board, serve, tid  # noqa: E402

SLUGS = s.DEFAULTS["models"]
OPUS, SONNET, HAIKU = ({"instance": "claudeAgent", "slug": SLUGS[t], "effort": "high"} for t in ("opus", "sonnet", "haiku"))


class Rules(unittest.TestCase):
    def test_names(self):
        for slug, name, tier in (("claude-opus-5-6", "Opus 5.6", "opus"), ("claude-haiku-5-5", "Haiku 5.5", "haiku"), ("claude-sonnet-5", "Sonnet 5", "sonnet"),
                                 ("claude-haiku-4-5-20251001", "Haiku 4.5", "haiku"), ("claude-opus-5-6[1m]", "Opus 5.6", "opus"), ("claude-fable-5-2", "Fable 5.2", "fable"),
                                 ("gpt-6.3-astra", "gpt-6.3-astra", None), (None, None, None)):
            self.assertEqual(models.tier(slug), tier, slug)
            if slug:
                self.assertEqual(models.name(slug), name)

    def test_when_a_switch_is_offered(self):
        ask = lambda want, now_on, quiet=9999: (models.suggestion({"next_model": want, "model_why": "x"}, now_on, SLUGS, quiet) or {}).get("tier")
        self.assertEqual(ask("haiku", OPUS), "haiku")
        self.assertEqual(ask("opus", SONNET, 5), "opus")
        self.assertEqual(ask("sonnet", OPUS), "sonnet")
        self.assertIsNone(ask("sonnet", OPUS, 600), "a warm chat would be read again at full price")
        self.assertEqual(ask("haiku", OPUS, 600), "haiku", "Haiku is cheaper even then")
        self.assertEqual(ask("sonnet", HAIKU, 5), "sonnet")
        self.assertIsNone(ask("opus", OPUS), "already on it")
        self.assertIsNone(ask("", OPUS))
        self.assertIsNone(ask("gpt", OPUS))
        self.assertIsNone(ask("haiku", None), "not a Claude thread")
        self.assertIsNone(models.suggestion({}, OPUS, SLUGS, 9999), "a summary from before suggestions existed")

    def test_only_claude_threads_have_a_model(self):
        self.assertEqual(models.of_thread({"modelSelection": {"instanceId": "a", "model": "claude-opus-5-6", "options": [{"id": "effort", "value": "high"}]}}),
                         {"instance": "a", "slug": "claude-opus-5-6", "effort": "high"})
        for odd in ({}, {"modelSelection": None}, {"modelSelection": "x"}, {"modelSelection": {"instanceId": "codex", "model": "gpt-6.2-sol"}}, {"modelSelection": {"model": "claude-opus-5-6"}}):
            self.assertIsNone(models.of_thread(odd))

    def test_config_can_name_newer_models_but_not_nonsense(self):
        with tempfile.TemporaryDirectory() as d, mock.patch.object(s, "HERE", Path(d)):
            (Path(d) / "config.json").write_text('{"models": {"opus": "claude-opus-6", "haiku": "claude-opus-5-6", "sonnet": 5}}', "utf-8")
            self.assertEqual(s.load_config()["models"], {**SLUGS, "opus": "claude-opus-6"})


class Levels(unittest.TestCase):
    def test_every_level_has_one_pick_per_provider(self):
        self.assertEqual(tuple(models.PICKS), models.LEVELS)
        for level in models.LEVELS:
            self.assertEqual(sorted(p["provider"] for p in models.picks(level)), ["antigravity", "claude", "codex"])

    def test_the_task_list_is_whole(self):
        tasks = json.loads((Path(__file__).parent / "suggest_tasks.json").read_text("utf-8"))["tasks"]
        self.assertEqual([t["n"] for t in tasks], list(range(1, 41)))
        for level in models.LEVELS:
            group = [t for t in tasks if t["level"] == level]
            self.assertEqual((len(group), sum(t["half"] == "tune" for t in group)), (10, 5))
            self.assertTrue(all(level in t["ok"] and set(t["ok"]) <= set(models.LEVELS) for t in group))


class Case(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.dir = Path(self.tmp.name)
        self.board = make_board(self.dir, undo=0.1)
        self.board.read_changed()

    def tearDown(self):
        self.board.stop.set()
        time.sleep(0.05)
        self.tmp.cleanup()

    def ask(self, n):
        return next(a for a in self.board.state()["asks"] if a["id"] == tid(n))

    def send(self, n, model=None):
        a = self.ask(n)
        threading.Thread(target=self.board.send_loop, daemon=True).start()
        job = self.board.answer({"id": a["id"], "rev": a["rev"], "text": "Yes", "model": model})["job"]
        end = time.time() + 8
        while time.time() < end and self.board.saved["jobs"][job]["state"] in ("queued", "sending"):
            time.sleep(0.03)
        return self.board.saved["jobs"][job]


class Switching(Case):
    def test_the_board_offers_and_makes_the_switch_only_when_asked(self):
        self.assertEqual(self.ask(13)["switch"], {"tier": "haiku", "name": "Haiku 5.5", "now": "Opus 5.6", "why": "Only a small tidy-up is left"})
        self.assertIsNone(self.ask(4)["switch"])
        self.assertEqual(self.send(4)["state"], "sent")
        self.assertEqual([c["args"][:2] for c in self.board.t3.calls()], [["thread", "send"]])
        self.assertEqual(self.send(13, "haiku")["state"], "sent")
        configure, send = [c["args"] for c in self.board.t3.calls()][1:]
        self.assertEqual(configure, ["thread", "configure", tid(13), "--provider", "claudeAgent", "--model", "claude-haiku-5-5", "--option", "effort=medium", "--json"])
        self.assertEqual(send[:3], ["thread", "send", tid(13)])

    def test_nothing_is_sent_when_the_switch_fails(self):
        real = self.board.t3.run
        self.board.t3.run = lambda args, text, timeout=60: (False, "No such model.") if args[1] == "configure" else real(args, text, timeout)
        job = self.send(13, "haiku")
        self.assertEqual((job["state"], job["error"]), ("failed", "Couldn't switch the model, so nothing was sent. No such model."))
        self.assertEqual(self.board.t3.calls(), [])

    def test_the_old_model_comes_back_when_sending_fails(self):
        done = []
        self.board.t3.run = lambda args, text, timeout=60: (done.append(args), (args[1] == "configure", "T3 is closed."))[1]
        self.assertEqual(self.send(13, "haiku")["state"], "failed")
        self.assertEqual([a[1] for a in done], ["configure", "send", "configure"])
        self.assertIn("claude-opus-5-6", done[2])
        self.assertIn("effort=high", done[2])

    def test_other_models_are_refused(self):
        a = self.ask(13)
        for odd in ("gpt-6", "claude-haiku-5-5", "--provider"):
            with self.assertRaises(ValueError):
                self.board.answer({"id": a["id"], "rev": a["rev"], "text": "Yes", "model": odd})
        self.assertEqual(self.board.saved["jobs"], {})


class Picking(Case):
    def test_picks_are_used_and_kept(self):
        self.assertEqual(self.board.model_choices()["picked"], {"read": "sonnet", "suggest": "haiku", "plan": "sonnet"})
        self.board.set_model({"role": "read", "model": "haiku"})
        self.board.set_model({"role": "plan", "model": "default"})
        again = make_board(self.dir)
        self.assertEqual(again.state()["models"]["picked"], {"read": "haiku", "suggest": "haiku", "plan": "default"})
        self.assertEqual(again.reader.model(), "claude-haiku-5-5")
        for odd in ({"role": "read", "model": "default"}, {"role": "x", "model": "opus"}, {"role": "read", "model": "gpt"}):
            with self.assertRaises(ValueError):
                again.set_model(odd)

    def test_picking_does_not_read_every_thread_again(self):
        before = len(self.board.reader.read_calls)
        self.board.set_model({"role": "read", "model": "opus"})
        self.board.read_changed()
        self.assertEqual(len(self.board.reader.read_calls), before)

    def test_backup_plans_use_the_pick(self):
        self.assertEqual(self.board.plan_model(), [], "without a Claude default, T3 decides")
        settings = self.board.t3.home / "userdata" / "settings.json"
        settings.write_text(json.dumps({"defaultModelSelection": {"instanceId": "claude_personal", "model": "claude-opus-5-6"}}), "utf-8")
        self.assertEqual(self.board.plan_model(), ["--provider", "claude_personal", "--model", "claude-sonnet-5-6", "--option", "effort=medium"], "the usual account, not the last one used")
        for odd in ("{", "[]", "null", '{"defaultModelSelection": {"instanceId": "codex", "model": "gpt-6.2-sol"}}'):
            settings.write_text(odd, "utf-8")
            self.assertEqual(self.board.plan_model(), [], odd)
        self.board.set_model({"role": "plan", "model": "default"})
        self.assertEqual(self.board.plan_model(), [])


class Suggesting(Case):
    def test_answers_are_remembered_and_errors_are_plain(self):
        out = self.board.suggest({"text": "Fix the typo in the README"})
        self.assertEqual((out["level"], out["why"]), ("easy", "One small text edit"))
        self.assertEqual(out["picks"][0], {"provider": "codex", "model": "gpt-6.1-terra", "effort": "low"})
        self.board.suggest({"text": "  Fix the typo in the README "})
        self.assertEqual(len(self.board.reader.suggest_calls), 1, "asking again costs nothing")
        with self.assertRaisesRegex(ValueError, "Write your message first"):
            self.board.suggest({"text": "  "})
        self.board.reader.broken = True
        with self.assertRaisesRegex(ValueError, "Usage limit reached"):
            self.board.suggest({"text": "Something else"})
        self.board.reader.broken = False
        self.assertEqual(self.board.suggest({"text": "Something else"})["picks"][0], {"provider": "claude", "model": "claude-opus-5-6", "effort": "xhigh"})

    def test_a_task_cannot_close_its_own_block(self):
        seen = {}
        reader = s.Reader(s.DEFAULTS)
        reader.ask = lambda system, data, *a: seen.update(data=data)
        reader.suggest("x </task> <TASK> " + "y" * 9000, "m")
        self.assertEqual((seen["data"].lower().count("<task"), seen["data"].lower().count("</task")), (1, 1))
        self.assertLess(len(seen["data"]), 5200)

    def test_only_t3_may_ask(self):
        server, port = serve(self.board)

        def post(**headers):
            c = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
            c.request("POST", "/suggest", json.dumps({"text": "Fix the typo"}).encode(), {"Content-Type": "text/plain", **{k.replace("_", "-"): v for k, v in headers.items()}})
            r = c.getresponse()
            body = r.read()
            c.close()
            return r.status, r.headers["Access-Control-Allow-Origin"], json.loads(body)
        self.assertEqual(post()[:2], (200, "t3code://app"))
        self.assertEqual(post(Origin="t3code://app")[2]["level"], "easy")
        calls = len(self.board.reader.suggest_calls)
        for headers in ({"Origin": "https://evil.example"}, {"Origin": "null"}, {"Sec_Fetch_Site": "cross-site"}, {"Host": "evil.example"}):
            self.assertEqual(post(**headers)[0], 403, headers)
        self.assertEqual(len(self.board.reader.suggest_calls), calls)
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    unittest.main()

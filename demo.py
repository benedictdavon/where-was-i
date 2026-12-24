"""Run the board on invented threads. It needs neither T3 Code nor Claude, and sends nothing anywhere.

python demo.py [--port 47700] [--no-browser]
"""
import argparse
import json
import sqlite3
import sys
import tempfile
import time
import webbrowser
from datetime import datetime, timedelta
from pathlib import Path

sys.dont_write_bytecode = True
sys.path[:0] = [str(Path(__file__).resolve().parent / "tests"), str(Path(__file__).resolve().parent)]
import server as s  # noqa: E402
from test_board import P, FakeReader, FakeT3, add_agents, add_item, card, make_home, option, part, stamp, tid  # noqa: E402

tomorrow = datetime.now() + timedelta(days=1)
DUE = f"{tomorrow:%a} {tomorrow.day} {tomorrow:%b}, 18:00"

# id: title, project, hours ago, what you asked, what the agent answered
THREADS = {
    1: ("Grant report", "field-notes", 3, "Get the grant report ready to send.",
        f"The report is complete and the budget table matches the ledger.\n\nTwo things are left, and both need you:\n\n1. Read the summary on page 2. I shortened it to fit the limit.\n2. Submit it on the funder's site. It closes **{DUE}**.\n\nI saved the final PDF as `report-final.pdf`."),
    2: ("Move to new logins", "clinic-booking", 5, "Replace our old login code with the new sign-in service.",
        "The new sign-in works on staging. Before I switch production, one decision:\n\n- **Keep people signed in.** Old sessions stay valid for 30 days. This needs a small bridge that we remove later.\n- **Sign everyone out once.** Less code, but about 2,000 people have to sign in again.\n\nI recommend the first."),
    3: ("Mobile release 2.4", "clinic-booking", 6, "Prepare the 2.4 release.",
        "Release 2.4 is ready apart from the login change. Shall I:\n\n1. publish the release notes\n2. submit the app for review\n3. close the four fixed issues?"),
    4: ("Slow recipe search", "recipe-box", 9, "Search takes three seconds. Find out why.",
        "I found the cause: every search reads all 48,000 recipes, because the title column has no index.\n\nAn index brings it to about 40 ms. A search service would also handle typos, but it is another thing to run.\n\nI can't go further until you pick one."),
    5: ("Free up the server", "home-server", 30, "The disk is almost full. What can go?",
        "I found 26.8 GB that looks safe to remove:\n\n- 18.2 GB of backups older than a year. The newer ones are complete, I test-restored two.\n- 8.6 GB of unused container images.\n\nNothing is deleted yet."),
    6: ("Print view", "recipe-box", 20, "Add a print view for recipes.",
        "The print view is merged. Want me to update the changelog and close the issue?"),
    7: ("Trail difficulty colours", "trail-maps", 26, "Make the trail colours readable for colour-blind people.",
        "Done. All five levels now pass the contrast check. I could also add patterns for people who print the map in black and white. Shall I?"),
    8: ("API review", "clinic-booking", 12, "Open the pull request for the booking API.", "Pull request #118 is open. It waits for Mira's review."),
    9: ("Import old photos", "field-notes", 50, "Import the photos from the old drive.", "All 1,204 photos are imported, and no file failed."),
    10: ("Fix the broken links", "portfolio", 40, "Check every link on my site.", "I checked 86 links and fixed the 5 that were broken."),
}
CARDS = [
    card(1, topic="Grant report", question="Read the summary and submit the grant report?", context=f"The report is finished and saved as a PDF. The funder's site closes {DUE}, and only you can submit it.",
         urgency="blocked", deadline=DUE, parts=[part("Read the shortened summary", "Page 2. The agent cut it to fit the limit.", recommended=True), part("Submit the report", "On the funder's site, under your account.", recommended=True)]),
    card(2, topic="New logins", question="Should people stay signed in during the switch?", context="The new sign-in works on staging. About 2,000 people have an open session right now.", urgency="blocked",
         options=[option("Keep them signed in", "Needs a small bridge for 30 days, then it can go.", True), option("Sign everyone out once", "Less code, but 2,000 people have to sign in again.")]),
    card(3, topic="Release 2.4", question="Which release steps can the agent do?", context="Everything is ready apart from the login change.", urgency="blocked",
         parts=[part("Publish the release notes", "They describe the login change."), part("Submit the app for review", "The review takes about two days."), part("Close the four fixed issues", "All four are tested.", recommended=True)]),
    card(4, topic="Slow search", question="How should the slow search be fixed?", context="Every search reads all 48,000 recipes, because the title column has no index.", urgency="blocked",
         options=[option("Add an index", "Brings a search from 3 seconds to about 40 ms.", True), option("Add a search service", "Also handles typos, but it is one more thing to run.")]),
    card(5, topic="Server disk", question="Free up 26.8 GB on the server?", context="The disk is almost full. Nothing is deleted yet.",
         parts=[part("Delete backups older than a year", "Newer backups are complete, and two were test-restored.", True, "18.2 GB", True), part("Remove unused container images", "They can be downloaded again.", True, "8.6 GB", True)]),
    card(6, topic="Print view", question="Tidy up after the print view?", context="The print view is merged. The changelog and the issue still need an update.", options=[option("Yes, tidy up", "Updates the changelog and closes the issue.", True), option("Leave it")]),
    card(7, topic="Trail colours", question="Add patterns for black and white prints?", context="All five trail colours now pass the contrast check.", options=[option("Add patterns"), option("Colours are enough")]),
    card(8, state="waiting", topic="API review", note="Waiting for Mira's review of pull request #118."),
    card(9, state="finished", note="All 1,204 photos are imported, and none failed."),
    card(10, state="finished", note="Five broken links are fixed."),
]
CREW = [(21, "Import the bus timetable", "city-transit", "read think edit run edit edit read edit", 0.1, 34, 0), (22, "New landing page", "portfolio", "edit run read run", 0.2, 6, 0),
        (23, "Survey of trail apps", "trail-maps", "web read web read team team", 1, 52, 3), (24, "Flaky checkout test", "clinic-booking", "read edit run read think", 0.3, 18, 0),
        (26, "Vaccine opening hours", "clinic-booking", "read web read web", 0.1, 3, 0)]
REPOS = [{"path": "C:/demo/trail-maps", "name": "trail-maps", "detail": "Never committed, and it has no GitHub repo.", "group": "first", "never": True},
         {"path": "C:/demo/field-notes", "name": "field-notes", "detail": "112 uncommitted changes. Last commit was 3 weeks ago.", "group": "first", "never": False},
         {"path": "C:/demo/recipe-box", "name": "recipe-box", "detail": "7 commits not pushed.", "group": "soon", "never": False},
         {"path": "C:/demo/chess-notes", "name": "chess-notes", "detail": "14 commits and no GitHub repo.", "group": "older", "never": False}]


class DemoReader(FakeReader):
    def read(self, threads):
        known = {c["id"]: c for c in json.loads(json.dumps(CARDS))}
        out = {t["id"]: s.clean_card(known[t["id"]]) for t in threads if t["id"] in known}
        if tid(6) in out:
            out[tid(6)].update(next_model="haiku", model_why="Only a small tidy-up is left")
        return out

    def links(self, cards, repos):
        waits = [{"thread": tid(3), "parts": [0, 1], "on": tid(2), "why": "the login decision changes what release 2.4 contains"}]
        return s.clean_links({"waits": waits if tid(2) in cards and tid(3) in cards else [], "outdated": []}, cards)


def fill(home: Path):
    make_home(home)
    con = sqlite3.connect(home / "userdata" / "statev2.sqlite")
    for table in ("threads", "messages", "runs", "turn_items"):
        con.execute(f"DELETE FROM {P}{table}")
    con.execute("DELETE FROM projection_projects WHERE project_id='p1'")
    for n, (title, project, hours, asked, said) in THREADS.items():
        if not con.execute("SELECT 1 FROM projection_projects WHERE project_id=?", (project,)).fetchone():
            con.execute("INSERT INTO projection_projects VALUES (?,?,?,NULL,NULL)", (project, project, f"C:/demo/{project}"))
        by, model = {4: ("codex", "gpt-6.2-sol"), 7: ("antigravity", "gemini-4-neon"), 9: ("codex", "gpt-6.2-sol")}.get(n, ("claudeAgent", "claude-opus-5-6"))
        data = {"lineage": {"parentThreadId": None}, "providerInstanceId": by, "modelSelection": {"instanceId": by, "model": model, "options": [{"id": "effort", "value": "high"}]}}
        con.execute(f"INSERT INTO {P}threads (thread_id,project_id,title,payload_json,created_at,updated_at) VALUES (?,?,?,?,?,?)", (tid(n), project, title, json.dumps(data), stamp(hours * 60 + 20), stamp(hours * 60)))
        for i, (role, text) in enumerate((("user", asked), ("assistant", said))):
            at = stamp(hours * 60 + 15 * (1 - i))
            con.execute(f"INSERT INTO {P}messages (message_id,thread_id,role,created_at,payload_json) VALUES (?,?,?,?,?)", (f"{role}{n}", tid(n), role, at, json.dumps({"text": text})))
            add_item(con, tid(n), f"r{n}", i + 1, f"{role}_message", at=at, text=text, **({"createdBy": "user", "creationSource": "web", "inputIntent": "turn_start"} if role == "user" else {}))
        con.execute(f"INSERT INTO {P}runs VALUES (?,?,1,'completed',?,?)", (f"r{n}", tid(n), stamp(hours * 60), stamp(hours * 60 + 15)))
    con.commit()
    con.close()
    add_agents(home, CREW, "timetable.py")


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--port", type=int, default=47700)
    args.add_argument("--no-browser", action="store_true")
    a = args.parse_args()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        home = Path(folder) / "t3"
        fill(home)
        board = s.Board({**s.DEFAULTS, "repo_roots": []}, FakeT3(str(home)), DemoReader(), Path(folder) / "data")
        board.repo_loop, board.repos = lambda: None, REPOS
        board.start()
        server = s.ThreadingHTTPServer(("127.0.0.1", a.port), s.make_handler(board, a.port, "demo"))
        server.daemon_threads = True
        print(f"The demo board is at http://127.0.0.1:{a.port}. Press Ctrl+C to stop it.", flush=True)
        if not a.no_browser:
            time.sleep(1)
            webbrowser.open(f"http://127.0.0.1:{a.port}")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()

"""Score the Suggest button on the made-up tasks in suggest_tasks.json. This calls Claude, about 3,000 Haiku tokens a time, so it isn't part of the normal tests.

python tests/suggest_eval.py [--half tune|test|fresh|all] [--times 3] [--save results.json] [--claude folder]

"fresh" is a second set, written by someone who had not seen the rules.
"""
import argparse
import collections
import concurrent.futures as futures
import json
import sys
import time
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import server as s  # noqa: E402

ORDER = ("easy", "medium", "hard", "extreme")


def level_of(out: dict) -> str:
    """The level behind an answer. The first version named a model, and its strongest pick was Opus on high, which is our pick for hard tasks."""
    return out.get("level") or {"haiku": "easy", "sonnet": "medium", "opus": "hard"}[out["model"]]


def judge(task: dict, level: str) -> str:
    if level in task["ok"]:
        return "ok"
    return "weak" if ORDER.index(level) < min(map(ORDER.index, task["ok"])) else "strong"


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--half", default="all", choices=("tune", "test", "fresh", "all"))
    args.add_argument("--times", type=int, default=3)
    args.add_argument("--save")
    args.add_argument("--claude", help="Claude profile folder to use for this run, instead of the board's own")
    a = args.parse_args()
    file = "suggest_tasks_fresh.json" if a.half == "fresh" else "suggest_tasks.json"
    tasks = [t for t in json.loads((HERE / file).read_text("utf-8"))["tasks"] if a.half in ("all", t["half"])]
    cfg = {**s.load_config(), **({"claude_config_dir": a.claude} if a.claude else {})}
    reader, model, used, real = s.Reader(cfg), cfg["models"]["haiku"], collections.Counter(), s.run_tool

    def spy(*x, **k):
        done = real(*x, **k)
        try:
            usage = json.loads(done.stdout)["usage"]
            used.update({k: usage.get(k) or 0 for k in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens")})
        except (ValueError, KeyError):
            used.update(unreadable=1)
        return done
    s.run_tool = spy

    limit = []

    def ask(task):
        for wait in (0, 5, 20):
            if limit:
                return task["n"], {"error": limit[0]}
            time.sleep(wait)
            began = time.time()
            try:
                return task["n"], {**reader.suggest(task["text"], model), "seconds": round(time.time() - began, 1)}
            except Exception as error:
                last = f"{type(error).__name__}: {error}"[:160]
                if "limit" in last:
                    limit.append(last)  # nothing more will get through, so stop asking
        return task["n"], {"error": last}
    began, answers = time.time(), collections.defaultdict(list)
    with futures.ThreadPoolExecutor(4) as pool:
        for n, out in pool.map(ask, tasks * a.times):
            answers[n].append(out)
    fit, exact, steady, weak, errors = 0, 0, 0, 0, 0
    for t in tasks:
        outs = [o for o in answers[t["n"]] if "error" not in o]
        errors += len(answers[t["n"]]) - len(outs)
        if not outs:
            print(f"{t['n']:>2} no answer: {answers[t['n']][0]['error']}")
            continue
        levels = [level_of(o) for o in outs]
        common = collections.Counter(levels).most_common(1)[0][0]
        verdict = judge(t, common)
        fit, exact, steady = fit + (verdict == "ok"), exact + (common == t["level"]), steady + (len(set(levels)) == 1)
        weak += verdict == "weak" and t["level"] in ("hard", "extreme")
        t["result"] = verdict
        if verdict != "ok" or len(set(levels)) > 1:
            print(f"{t['n']:>2} {verdict:6} want {'/'.join(t['ok']):13} got {', '.join(levels):24} {outs[0]['why']}{'  [trap: ' + t['trap'] + ']' if t.get('trap') else ''}")
    seconds = sorted(o["seconds"] for v in answers.values() for o in v if "seconds" in o)
    hardest = sum(t["level"] in ("hard", "extreme") for t in tasks)
    print(f"\n{a.half}: {fit} of {len(tasks)} acceptable, {exact} exactly the expected level, {weak} of the {hardest} hardest too weak, {steady} of {len(tasks)} the same every time, {errors} failed calls")
    for level in ORDER:
        group = [t for t in tasks if t["level"] == level]
        if group:
            print(f"  {level:8} {sum(t.get('result') == 'ok' for t in group)} of {len(group)}")
    print(f"  {len(seconds)} calls in {time.time() - began:.0f} s, middle call {seconds[len(seconds) // 2] if seconds else 0} s, tokens {dict(used)}")
    if a.save:
        Path(a.save).write_text(json.dumps(answers, ensure_ascii=False, indent=1), "utf-8")


if __name__ == "__main__":
    main()

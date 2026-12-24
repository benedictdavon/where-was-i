# Where was I?

A local inbox for people who run several coding agents at once.

With ten agents open, it is easy to forget which one asked a question three hours ago, and which of those questions is holding up the rest. This board reads the threads in [T3 Code](https://github.com/pingdotgg/t3code), works out what each one needs from you, and puts the questions in order. You answer on the board and the reply goes back to the right thread.

![A question on the board, with the list of open questions on the left](docs/images/question.png)

Everything in these pictures is invented and comes from the included demo. It runs without T3 Code or an AI account:

```
python demo.py
```

## Purpose

A coding agent asks its question, stops and waits. With one agent you notice. With ten, the questions are spread over ten threads, some of them depend on each other, and a few are about deleting things.

The board answers three questions: what needs me now, what can wait, and who is still working. It is made for one person on one computer. If you run one or two agents at a time, T3 Code's own thread list is enough.

## What it does

### Puts questions in order

Questions fall into three levels, and every one shows the reason it landed there.

| Level | When |
|---|---|
| Do first | It has a deadline, another thread waits for the answer, an agent is paused on it, or work could be lost |
| Next | The agent cannot finish without you |
| Can wait | The work is done and this is an extra step, or nothing has happened for two days |

If an answer in one thread decides something in another, the second question is locked until the first is answered. You can still override that.

### Treats deletions differently

An answer that deletes something says so in red, with the size. It takes a separate click to confirm and can be undone for 20 seconds. If the agent writes again in the meantime, nothing is sent and the board shows the new question.

![Confirming a deletion of 18.2 GB of old backups](docs/images/delete.png)

### Shows who is working

The office view is drawn from the steps each agent records, such as editing a file, running a command or searching the web. The hat tells you the project and the body tells you whose agent it is: Telly the television is Claude, Bit the little robot is Codex, and Zip the drone is Antigravity. Helpers stand next to the agent that started them.

Their faces follow what is going on. They type, lean back to think, wave when they need you, get upset when a run fails and sleep through a usage limit.

The office also has a page of its own, at http://127.0.0.1:47615/?view=office, and its own button inside T3 Code. Claude reads nothing for that page, so it costs nothing. An agent that has stopped since its thread was last read stands at the door with "New message", and you open the thread to see what it wants.

![The office page, with four agents at work and the others at the door or in the break room](docs/images/office-page.png)

![Animated office with five agents at their desks](docs/images/office.gif)

### Suggests a model for the job

In a new chat, a Suggest button judges how hard the message is and offers a fitting model and effort level from each provider you have. It runs when you click it and changes nothing by itself.

![Suggest offering three models for a hard task](docs/images/suggest.png)

### Copies whole conversations

Any thread can be found by title or by something said in it, then copied or saved as Markdown, plain text or JSON.

It also lists projects whose work exists only on this computer, and it can run inside T3 Code as a page of its own ([picture](docs/images/in-t3.png)).

## Use it with your own T3 Code

The board works next to the T3 Code you already have (0.1.16), without changing it. You need Windows, Python 3.12 or later, Git, and the `claude` command, signed in.

```
git clone https://github.com/benedictdavon/where-was-i.git
cd where-was-i
.\start.cmd
```

It opens in your browser and reads your open threads. Reading uses your Claude account, see [the cost](#what-it-costs) below.

To have the board, Copy chat and Suggest inside the T3 Code window, you build a changed copy of its page. The [setup guide](docs/setup.md#showing-the-board-inside-t3-code) has the steps.

## What it costs

The board is free, but Claude reads your threads and that uses your account. These numbers come from the `claude` command's own price report, using invented threads of about 5,000 characters and Sonnet 5.6, the default.

| What | When | Time | API price |
|---|---|---|---|
| Summarise a thread | Its agent stops with something new | 5 s | $0.01 to $0.02 |
| Compare all open threads | After such a change | 8 to 10 s | about $0.04 for 28 threads |
| Suggest a model | You click it | 3 to 5 s | under $0.001, with Haiku 5.5 |

One new message from an agent therefore costs about $0.06, and a hundred in a day about $6. By the same numbers, the first read of 28 threads comes to about $0.35. With a Claude subscription you don't pay per call, but it counts towards your usage limit.

Nothing is read while the page is closed. You can pick a cheaper model on the Models page.

## Tradeoffs

| Choice | What it gives | What it costs |
|---|---|---|
| Claude reads the messages | It finds the real question in a long answer, and links between threads | Money or usage, a few seconds, and sometimes a wrong summary |
| All open threads are compared after each change | Questions that block each other, or are out of date, are caught | The largest part of the cost |
| Reading only while the page is open | No cost in the background | No alerts, and a short wait when you come back |
| T3 Code's database is read directly | Works with T3 Code as it is | An update to T3 Code can break it |
| Every answer waits 10 seconds, and deletions 20 | Time to undo | The agent starts a little later |
| Python's standard library only | Nothing to install or keep up to date | One long server file, and more code written by hand |

## How it is built

The server is about 1,600 lines of Python and uses only the standard library. The page is plain JavaScript and CSS without a build step. The characters are drawn in code as SVG pixels.

```mermaid
flowchart LR
  DB[(T3 Code database)] -- read-only --> S[Local server]
  G[Git projects] -- status --> S
  S -- new messages --> C[Claude]
  C -- questions and links --> S
  S <--> P[Board page]
  S -- your answer --> T[t3 command]
  T --> A[Agent thread]
```

Four decisions shaped most of the code.

**The database is never written to.** The board opens T3 Code's SQLite file in read-only mode and sends answers through the official `t3` command. An update to T3 Code can break the reading side, but the board cannot damage your threads.

**An answer is checked again right before it is sent.** Between reading a question and answering it, the agent may have moved on. The server compares the thread's latest message with the one you saw and refuses if they differ. If a send times out, it looks for the message in the thread before it reports a failure, so you are not told "not sent" about something that arrived.

**Agent messages are treated as untrusted text.** They are passed to Claude as data, with no tools available, and a message cannot close its own block and pose as another thread. The answer comes back in a fixed JSON format. A label that mentions deleting something is always marked as a deletion, even when the model did not mark it.

**Other websites cannot use the board.** It listens on this computer only. Requests need the right host, the right origin and a token that changes with every start, and only T3 Code's own window may show the board inside it.

## Testing

| Tests | Count | What they cover |
|---|---|---|
| Server | 82 | Reading, ordering, sending, exports, security |
| Page, in Chrome | 212 checks | Keyboard use, undo, live updates while typing, narrow screens |

The tests use an invented T3 database and a stand-in for the `t3` command. An audit of an earlier version found 56 problems, 13 of them serious. The most telling one was a delete confirmation that a double-click could skip. Those cases are now part of the test suite.

The export was compared with T3 Code's own view of 52 real threads, including every fork and every thread with undone turns. All 52 matched.

Suggest was scored on 40 written tasks and on 20 more from an author who had not seen its rules. It judged 39 of 40 and 19 of 20 as expected, up from 32 and 17 for the first version. This measures how it rates difficulty. Which model is best at each level comes from published benchmarks and was not tested here.

```
python tests/test_board.py          # also test_chats, test_models and test_regressions
npm install && npm test             # page tests, need Chrome and Python
```

## Limits

- Windows only for now. It was written against T3 Code 0.1.16.
- Sending has been tested against the stand-in, and switching a thread's model against a separate copy of T3 Code. Answering real threads from the board still needs a longer trial.
- Claude writes the questions and summaries, so they can be wrong. The agent's own message is one key press away (`M`).

More on settings, keys and what is sent where is in the [setup guide](docs/setup.md).

---

Released under the [MIT License](LICENSE).

An independent project, not affiliated with T3 Tools, Anthropic, OpenAI or Google. The characters were drawn for this board. The font is [Geist](https://github.com/vercel/geist-font) and the icons come from [Lucide](https://lucide.dev). Their licences are in [docs/licenses](docs/licenses).

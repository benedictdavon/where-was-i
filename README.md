# Where was I?

A local inbox for people who run several coding agents at once.

With ten agents open, it is easy to forget which one asked a question three hours ago, and which of those questions is holding up the rest. This board reads the threads in [T3 Code](https://github.com/pingdotgg/t3code), works out what each one needs from you, and puts the questions in order. You answer on the board and the reply goes back to the right thread.

![A question on the board, with the list of open questions on the left](docs/images/question.png)

Everything in these pictures is invented and comes from the included demo. It runs without T3 Code or an AI account:

```
python demo.py
```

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

![Animated office with five agents at their desks](docs/images/office.gif)

### Suggests a model for the job

In a new chat, a Suggest button judges how hard the message is and offers a fitting model and effort level from each provider you have. It runs when you click it and changes nothing by itself.

![Suggest offering three models for a hard task](docs/images/suggest.png)

### Copies whole conversations

Any thread can be found by title or by something said in it, then copied or saved as Markdown, plain text or JSON.

It also lists projects whose work exists only on this computer, and it can run inside T3 Code as a page of its own ([picture](docs/images/in-t3.png)).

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
| Server | 81 | Reading, ordering, sending, exports, security |
| Page, in Chrome | 201 checks | Keyboard use, undo, live updates while typing, narrow screens |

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

[Setup, settings and what is sent where](docs/setup.md)

---

Released under the [MIT License](LICENSE).

An independent project, not affiliated with T3 Tools, Anthropic, OpenAI or Google. The characters were drawn for this board. The font is [Geist](https://github.com/vercel/geist-font) and the icons come from [Lucide](https://lucide.dev). Their licences are in [docs/licenses](docs/licenses).

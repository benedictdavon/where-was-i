# Setup

You need Windows, Python 3.12 or later, Git, [T3 Code](https://github.com/pingdotgg/t3code) and the `claude` command, signed in.

Double-click `start.cmd`. It opens http://127.0.0.1:47615 and stops by itself 30 minutes after you close the page. If Python isn't on your PATH, set `BOARD_PYTHON` to the full path of `pythonw.exe`.

## Settings

Put any of these in a file called `config.json` next to `server.py`.

| Key | Meaning | Default |
|---|---|---|
| `claude_config_dir` | Claude profile that reads your threads | `~/.claude` |
| `repo_roots` | Folders searched for work that was never pushed | `["~/Projects"]`, written as a full path |
| `models` | Model names behind Haiku, Sonnet and Opus | The newest ones known to this version |
| `undo_seconds`, `undo_seconds_delete` | Time to undo an answer | 10 and 20 |
| `idle_exit_minutes` | When the server stops after the page is closed | 30 |
| `port` | Address of the board | 47615 |
| `t3_home` | T3 Code's data folder | `~/.t3` |

Which model writes the summaries, answers Suggest and runs backup plans is set on the board's Models page. The model offered for each level of difficulty is in `models.py`.

## Showing the board inside T3 Code

The button, Copy chat and Suggest are changes to T3 Code's page, kept in [a fork](https://github.com/benedictdavon/t3code/pull/1).

1. Check out the branch and run `vp i`.
2. Create `apps/web/.env.local` with `VITE_BOARD_FOLDER=` and the full path of this folder.
3. Run `vp build` in `apps/web`.
4. In T3 Code, open View, then Use Custom Frontend, and pick `apps/web/dist`.

View, then Restore Bundled Frontend goes back to the original. After a T3 Code update, the branch has to be brought up to date and built again.

## What is read and what is sent

**Read on this computer:** T3 Code's database, the Git status of the folders in `repo_roots`, and the Git status of each open thread's own folder.

**Sent to Claude,** under the profile in `claude_config_dir`:

- When a stopped thread has new messages, its last six, with long ones shortened. Before a deletion, also older lines that mention copies.
- Short summaries of all open threads, plus recent commit titles and branch names, to find questions that wait for each other or are out of date.
- The message you are writing, when you click Suggest. It is not saved.

This happens while the page is open and for up to 45 seconds afterwards. If the account reaches its limit, the board waits and tries again.

**Sent to your agents:** the answers you give, after the time to undo has passed. "Plan backup" starts a new thread that is told to plan and change nothing.

**Kept on disk:** `data/state.json` holds the summaries and, until it is sent, the text of an answer. `data/board.log` records the time, type and line of an error, without any text from your threads.

Copying and saving a chat sends nothing anywhere.

## Keys

| Key | Action |
|---|---|
| `1` to `9` | Pick an answer |
| `Enter` | Send several answers |
| `J` and `K` | Next and previous question |
| `R` | Write your own answer |
| `M` | Read the agent's message |
| `L` | Ask again tomorrow |
| `O` | Open the thread's project |
| `U` | Undo |
| `\` | Hide or show the list |

## Tests

The server tests are plain `unittest` files in `tests/`. The page tests start a demo server and need Chrome. `CHROME` and `PYTHON` override what they find.

`tests/suggest_eval.py` scores Suggest. It calls Claude about 180 times for the full set, so it is run by hand.

`node docs/screenshots.cjs` takes the pictures in the README again, apart from the two inside T3 Code.

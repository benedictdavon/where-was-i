# Setup

You need Windows, Python 3.12 or later, Git, [T3 Code](https://github.com/pingdotgg/t3code) and the `claude` command, signed in.

```
git clone https://github.com/benedictdavon/where-was-i.git
```

Double-click `start.cmd` in that folder. It opens http://127.0.0.1:47615 and stops by itself 30 minutes after you close the page. If Python isn't on your PATH, set `BOARD_PYTHON` to the full path of `pythonw.exe`.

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

For example:

```json
{
  "repo_roots": ["C:/Users/you/code"],
  "undo_seconds": 15
}
```

Which model writes the summaries, answers Suggest and runs backup plans is set on the board's Models page. The model offered for each level of difficulty is in `models.py`.

## Showing the board inside T3 Code

You don't need this to use the board. It adds four things to the T3 Code window: a button that opens the board, a button that opens only the office, a Copy button for whole chats, and Suggest in new chats.

They are [two commits on top of T3 Code 0.1.16](https://github.com/benedictdavon/t3code/pull/1), so your desktop app must be version 0.1.16 too. You can see yours under About T3 Code. A changed page has the same rights as the app itself, so look through them before you use it.

1. Install [Vite+](https://viteplus.dev/guide/). It provides the `vp` command and the right version of Node.
2. Download the branch and install what the page needs. It takes about 3 GB of disk space.

   ```
   git clone -c core.longpaths=true --depth 1 --branch where-was-i-0.1.16 https://github.com/benedictdavon/t3code.git
   cd t3code
   vp i --filter "@t3tools/web..."
   ```
3. Create a text file `apps/web/.env.local` with one line, the folder that has `start.cmd` in it. Use forward slashes.

   ```
   VITE_BOARD_FOLDER=C:/path/to/where-was-i
   ```
4. Build the page.

   ```
   cd apps/web
   vp build
   ```
5. In T3 Code, press Alt, open View, then Use Custom Frontend. Paste the full path of `apps/web/dist` and choose Trust and Use.

At the bottom left of the sidebar, the tray icon opens "Where was I?" and the robot opens only the office. Either one starts the board when it isn't running. If they are missing, check the line in `.env.local` and build again.

View, then Restore Bundled Frontend goes back to the original. Do that when T3 Code updates, because the branch only fits 0.1.16.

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

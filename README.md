# pedroid-viewer

Open any local Markdown file and start reading it right away: formatted, comfortable, light or dark. Edit it and save it back to the same file. Turn a rough draft into a structured prompt for Claude Code.

Built with [Laravel for Rust](https://laravel.com/rust/docs) + Inertia + React. Documents never leave the browser: the server never receives a local path or file contents.

## Use it locally (macOS, step by step)

This sets pedroid-viewer up as an everyday app: a release build that starts in the background at login, and a browser-installed app that opens `.md` files from Finder.

> **Let an agent do it.** Open this repository in Claude Code (or any coding agent) and say:
>
> ```text
> Read README.md and follow "Use it locally" to set pedroid-viewer up on this Mac (run scripts/setup.sh, or the steps by hand if it fails). Stop and ask me for NAN_API_KEY and NAN_MODEL, never print the key, and leave the Chrome install and the Finder default to me.
> ```

You need [Rust](https://rustup.rs), Node.js 20+ and Chrome or Edge.

### One command

```sh
git clone <this-repo-url> pedroid-viewer && cd pedroid-viewer
scripts/setup.sh
```

It checks the requirements, installs dependencies, creates `.env` (setting `SESSION_DRIVER=cookie` and asking for `NAN_API_KEY` / `NAN_MODEL` without echoing the key; press Enter to skip), builds, starts the background server and opens `http://127.0.0.1:8000`. The only thing left is installing the app from the browser (step 5 below). Run it again any time to update after pulling changes.

### Step by step

The same, by hand:

1. **Get the code and its dependencies**

   ```sh
   git clone <this-repo-url> pedroid-viewer && cd pedroid-viewer
   npm install
   ```

2. **Create `.env`**

   ```sh
   cargo run -- key:generate   # creates .env from .env.example with a fresh APP_KEY
   ```

   Then edit `.env` so it contains:

   ```ini
   SESSION_DRIVER=cookie        # the app has no database
   NAN_API_KEY=your-key         # only for the prompt structurer; never commit it
   NAN_MODEL=deepseek-v4-flash  # a model ID listed in your NaN dashboard
   ```

   Do not set `SERVER_HOST=0.0.0.0`: the default `127.0.0.1` keeps the server reachable only from your Mac.

3. **Build once**

   ```sh
   npm run build
   cargo build --release        # a few minutes the first time
   ```

4. **Keep the server running in the background**

   ```sh
   scripts/launch-agent.sh install
   ```

   This writes a LaunchAgent (`~/Library/LaunchAgents/com.pedroid.viewer.plist`) that starts the release binary at login and restarts it if it stops. Check it with `scripts/launch-agent.sh status`. Open `http://127.0.0.1:8000`: you should see **Abrir archivo**.

5. **Install the app** from `http://127.0.0.1:8000` in Chrome or Edge, as described in [Install the app](#install-the-app-macos-chrome-or-edge). From then on, open it from the Dock, Launchpad or Spotlight like any other app.

6. **Open Markdown from Finder**: right-click a `.md` → **Open With** → `pedroid-viewer`. To make double-click use it, see [Open Markdown files from Finder](#open-markdown-files-from-finder).

**After pulling changes**, rebuild and restart:

```sh
npm run build && cargo build --release && scripts/launch-agent.sh restart
```

| Task | Command |
|---|---|
| Status | `scripts/launch-agent.sh status` |
| Logs | `tail -f ~/Library/Logs/pedroid-viewer.log` |
| Restart | `scripts/launch-agent.sh restart` |
| Remove | `scripts/launch-agent.sh uninstall` |

The LaunchAgent stores the absolute path of this folder: if you move the folder, run `scripts/launch-agent.sh install` again.

## Run it for development

```sh
npm install
npm run build          # build the assets the installed app uses
cargo run              # serves http://127.0.0.1:8000
```

`.env` must contain `SESSION_DRIVER=cookie`: the MVP has no database.

For frontend work use `npm run dev` instead (Vite hot reload). Install the app from a `npm run build` + `cargo run` session so the installed app always loads built assets from the same origin.

## Install the app (macOS, Chrome or Edge)

1. Open `http://127.0.0.1:8000` in Chrome or Edge. Always use this exact origin: the installed app, its file permissions and its theme belong to it.
2. Install it: the install icon in the address bar, or **⋮ → Cast, save and share → Install page as app** (Edge: **… → Apps → Install this site as an app**).
3. The browser creates `pedroid-viewer.app` (Chrome: `~/Applications/Chrome Apps.localized/`).

The server must be running the first time you open the app. Afterwards a service worker caches the reader, so it also opens when the server is down; only the prompt structurer needs the server.

## Open Markdown files from Finder

The manifest registers `.md` and `.markdown` through `file_handlers`; the app receives the file through `launchQueue` and asks for write permission when you save.

- **Try it without changing defaults:** right-click a `.md` → **Open With** → `pedroid-viewer`. The first time, the browser asks whether the app may open that file type; allow it.
- **Make double-click open it:** right-click a `.md` → **Get Info** → **Open with:** `pedroid-viewer` → **Change All…**. This changes your Mac's default app for `.md`, so it is a choice only you make; undo it the same way.
- **Inside the app:** **Abrir archivo** (⌘O) opens the system picker.

Shortcuts: ⌘O open, ⌘E read/edit, ⌘S save in place.

### If Finder cannot hand the file to the app

The in-app picker keeps working, but it does not cover double-click. Fallback options:

- Remove the app (`chrome://apps` → right-click → Remove) and reinstall it from `http://127.0.0.1:8000`, then repeat **Open With**: file handlers are registered at install time.
- A local launcher: a tiny native wrapper (for example a Tauri app) registered as the `.md` handler that loads the same page. It is not part of the MVP.

## Structure a prompt

Open the **Prompt** tab, write or paste a draft and press **Estructurar prompt**. Only the draft is sent, only on that click; the open document never leaves the browser. The result is editable Markdown with objective, context, constraints, deliverables, acceptance criteria and open questions, ready to copy.

Configure the server in `.env` (never in the frontend or the repository):

```ini
NAN_API_KEY=...
NAN_MODEL=...
# optional, seconds
NAN_TIMEOUT=60
```

Drafts are limited to 20,000 characters. Tests fake NaN, so `cargo test` never spends quota.

## Checks

```sh
cargo test
cargo clippy --all-targets
npm run types:check
npm run check
npm run build
```

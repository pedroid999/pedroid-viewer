# pedroid-viewer

Open any local Markdown file and start reading it right away: formatted, comfortable, light or dark. Edit it and save it back to the same file. Turn a rough draft into a structured prompt for Claude Code.

Your documents never leave your Mac: the app reads and saves them in the browser, and the server never receives a file or a path.

## Install

**You need:** macOS and Chrome (or Edge). On an Intel Mac you also need [Git](https://git-scm.com), [Rust](https://rustup.rs) and [Node.js 20+](https://nodejs.org), because it builds from source.

Paste this in Terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/pedroid999/pedroid-viewer/main/install.sh | bash
```

It installs the app into `~/.pedroid-viewer`, starts it in the background (it also starts at login) and opens `http://127.0.0.1:8000`. It asks for an optional [NaN](https://cloud.nan.builders) API key; press Enter to skip it.

Then, in the browser window it opened, **install the app**: the install icon at the right of the address bar (Edge: **… → Apps → Install this site as an app**). That's it.

> Prefer to read the script first? `curl -fsSL https://raw.githubusercontent.com/pedroid999/pedroid-viewer/main/install.sh -o install.sh`, read it, then `bash install.sh`.

> **Or let an agent do it.** In Claude Code (or any coding agent), say:
>
> ```text
> Install pedroid-viewer on this Mac following https://github.com/pedroid999/pedroid-viewer#install. Ask me before running the install command, never print my NaN key, and leave the browser install to me.
> ```

## Use it

- **Open a Markdown file:** right-click a `.md` in Finder → **Open With** → **pedroid-viewer**. The first time, allow the app to open that file type.
- **Double-click to open:** right-click a `.md` → **Get Info** → **Open with:** pedroid-viewer → **Change All…** (this changes your Mac's default app for `.md`; undo it the same way).
- **Inside the app:** **Abrir archivo** (⌘O), **Editar** (⌘E), **Guardar** (⌘S) saves over the same file, and **Claro / Oscuro** switches the theme.
- **Structure a prompt:** open the **Prompt** tab, paste a draft and press **Estructurar prompt**. Only the draft is sent, and only when you press the button.

The reader keeps working when the server is stopped; the prompt structurer needs it.

## Update, configure, uninstall

| To | Run |
|---|---|
| Update | the same `curl … \| bash` command |
| Add or change the NaN key | edit `~/.pedroid-viewer/.env` (`NAN_API_KEY`, `NAN_MODEL`), then `~/.pedroid-viewer/scripts/launch-agent.sh restart` |
| Check that it is running | `~/.pedroid-viewer/scripts/launch-agent.sh status` |
| See the log | `tail -f ~/Library/Logs/pedroid-viewer.log` |
| Uninstall | `~/.pedroid-viewer/scripts/uninstall.sh`, then remove the browser app in `chrome://apps` (right-click → Remove) |

**Troubleshooting**

- *The page does not load:* check the status and the log above. Something else may be using port 8000.
- *Open With does not list pedroid-viewer:* remove the browser app in `chrome://apps` and install it again from `http://127.0.0.1:8000`. Browsers register file types when the app is installed.
- *Estructurar prompt says NaN is not configured:* add `NAN_API_KEY` as shown above. Model IDs are listed in your NaN dashboard (for example `deepseek-v4-flash`).

## Development

Built with [Laravel for Rust](https://laravel.com/rust/docs) + Inertia + React + Tailwind.

```sh
git clone https://github.com/pedroid999/pedroid-viewer.git && cd pedroid-viewer
scripts/setup.sh       # installs dependencies, builds, writes .env, runs it in the background
```

For frontend work run `npm run dev` next to `cargo run` (stop the background server first with `scripts/launch-agent.sh uninstall`). `.env` needs `SESSION_DRIVER=cookie`, since there is no database.

Checks:

```sh
cargo test             # NaN is faked: tests never spend quota
cargo clippy --all-targets
npm run types:check
npm run check
```

Releasing: `scripts/package.sh` builds `dist/pedroid-viewer-macos-arm64.tar.gz`; attach it to a GitHub release and `install.sh` picks it up as the latest download.

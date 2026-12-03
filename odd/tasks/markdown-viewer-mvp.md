# markdown-viewer-mvp

Objective: local Markdown reader/editor PWA (open from Finder, read, edit, save in place) plus a prompt structurer backed by NaN, on the laravel-rust skeleton.
Branch: `feat/markdown-viewer-mvp` · Delivery: `ask-on-risk` · Runners: `cargo test`, `npm run check`, `npm run types:check`, `npm run build`.

## Specs

- **S0 — Skills visible.** "las skills oficiales del esqueleto Rust están en `.agents/skills/`, no en `.claude/skills/`." Keep `CLAUDE.md` → `@AGENTS.md`. Check what Claude Code sees and what `.atl/skill-registry.md` lists after `gentle-ai skill-registry refresh`. If not discovered: keep `.agents/skills/` as single source; "prueba enlaces relativos por skill desde `.claude/skills/` y verifica que funcionan; no copies ni muevas las originales y no cambies mi configuración global."
- **S1 — PWA file handling (macOS, Chrome/Edge desktop).** "una PWA instalada que registre `.md` con `file_handlers`, reciba el archivo vía `launchQueue` y pueda escribirlo con el permiso correspondiente. Usa un origen local estable. No cambies tú la asociación predeterminada de mi equipo; documenta cómo probar «Abrir con» y cómo activarla para el doble clic."
- **S2 — Open from Finder + in-app button.** "Desde Finder, un `.md` de una carpeta que yo elija se abre directamente en la app, sin tener que seleccionarlo otra vez. También debe haber un botón «Abrir archivo» dentro de la app."
- **S3 — Fallback.** "Si la asociación falla en ese entorno, deja funcionando el selector, documenta qué falló y propón un lanzador local como alternativa. El selector por sí solo no cumple el requisito del doble clic."
- **S4 — Reading view first.** "Al abrir un archivo, muestra directamente la vista de lectura, sin pasar por una pantalla intermedia ni esperar a NaN. Cuida la tipografía, el ancho de lectura, los encabezados, las tablas y los bloques de código. Debe ser fácil pasar a editar."
- **S5 — Theme.** "Añade un selector visible de **tema claro y tema oscuro**. La elección se aplica tanto al lector como al editor, y se recuerda al reabrir la app."
- **S6 — Edit and save in place.** "Edito el texto, veo una vista previa segura y guardo **sobre el mismo archivo**, sin crear una descarga. Si se deniega el permiso de escritura, informa del error y conserva mi edición. El documento se queda en el navegador; nunca envíes al backend una ruta local ni implementes un endpoint que lea archivos por ruta."
- **S7 — Prompt structurer UI.** "Añade un campo donde pueda escribir o pegar mi borrador a mano, un botón «Estructurar prompt» y una salida Markdown editable y copiable. El resultado debe organizar el borrador en **objetivo, contexto, restricciones, entregables y criterios de aceptación**. Conserva mis requisitos, nombres y ejemplos; si faltan datos importantes, indícalos como preguntas abiertas, sin inventarlos. No ejecutes el prompt ni modifiques mis agentes."
- **S8 — Endpoint input.** "Solo al pulsar el botón, envía **el borrador**, no el archivo abierto. Valida en Laravel que no esté vacío y pon un límite de tamaño razonable."
- **S9 — NaN call.** "Desde Laravel Rust llama a `POST https://api.nan.builders/v1/chat/completions`. Usa `NAN_API_KEY` y `NAN_MODEL` como configuración del servidor. No pongas la clave en el frontend, el repositorio ni los logs. Ante timeout o error de NaN, muestra un mensaje útil y conserva el borrador."
- **S10 — Tests first.** "Escribe primero tests HTTP para el borrador vacío (sin llamada a NaN), una respuesta correcta y un fallo del proveedor. Simula NaN en los tests; no gastes cuota para ejecutarlos."
- **S11 — Out of scope / close.** "Fuera del MVP: base de datos, login, historial, streaming y despliegue público. Al cerrar cada incremento, dime cómo arrancarlo, qué pruebas pasaron y qué sigue pendiente de comprobar en mi Mac. No des por verificado el doble clic de Finder si no lo has probado allí."

Assumptions: reuse the skeleton's React + Inertia + Tailwind frontend (it exists, so Vue is not used). Stable origin = `http://127.0.0.1:8000` (loopback is a secure context). The draft endpoint lives in the `web` group (CSRF-protected) so other sites cannot spend NaN quota.

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T0 | S0 | inline | done — native discovery confirmed (7 skills listed by Claude Code after symlinks) | `3504830` |
| T1 | S1–S6 | inline | done in code; Finder/«Abrir con»/save-in-place pending on user's Mac | RED→GREEN `tests/viewer.rs` (2) |
| T2 | S7–S10 | inline | done in code; real NaN call pending (needs user's key) | RED (6×404) → GREEN `tests/prompt_structures.rs` (6) |
| T3 | S3, S11 | inline | pending (needs user's Mac) | — |

## Log

- **L1 (2026-12-03, user request verbatim, abridged headings kept):** "# Implementa mi MVP: editor Markdown local y estructurador de prompts … **La prioridad de pedroid-viewer es que pueda abrir cualquier Markdown local que yo elija y ponerme a leerlo enseguida: rápido, cómodo, bonito y sin pasos de más.** Editar y estructurar prompts son funciones del MVP, pero no deben estorbar al abrir un archivo para leerlo. … Usa mi flujo **Gentle-AI con ODD y RDD** … Empieza por el primer incremento; no te quedes solo en el plan." Full requirement text is quoted per section in S0–S11.
- **L2:** Registry refresh (cache-hit) already lists all 7 `.agents/skills` as project scope. Claude Code's skill list did not include them → added per-skill relative symlinks `.claude/skills/<name> -> ../../.agents/skills/<name>`; they resolve. Native discovery only verifiable after a session restart.
- **L3:** Repo had no git → `git init`, baseline `5e9d1c5`, symlinks `3504830`, branch `feat/markdown-viewer-mvp`. RDD: on (default).
- **L4:** T1 GREEN: `cargo test` 3 passed, clippy clean, `npm run check`/`types:check`/`build` pass. Browser check (Chrome, http://127.0.0.1:8000, in-app file input): reading view renders headings/GFM table/code/quote/tasks; `<script>` not executed, `javascript:` link stripped, external links `_blank`; theme toggle persists `pedroid:theme`; edit split view + live preview + dirty marker; SW active. Not verified here: install, Finder «Abrir con», double click, write permission prompt, save in place (need native macOS dialogs).
- **L5:** Skeleton uses `SESSION_DRIVER=database` → page 500 without DB. Docs: `cookie` driver needs no storage. Editing `.env`/`.env.example` was blocked for the agent → server started with `SESSION_DRIVER=cookie` in the process env; user must set it in `.env`.
- **L6:** T1 commit `a950a73`; RDD assess: risk medium, review_due false (`under_budget`) → pending in slice.
- **L7:** T2 RED: 6 tests failed with 404. GREEN: `cargo test` 9 passed; clippy clean; `npm run check`/`types:check`/`build` pass. Endpoint `POST /prompt-structures` (web group, CSRF), `Draft { draft: required, max_length(20000) }`, config `Nan` section without `Debug` (key never formatted), errors → 503 not configured / 504 unreachable / 502 status or bad body, each with a Spanish message; draft kept client-side (state + localStorage). Browser: blank draft → client message; same-origin fetch with CSRF meta → 422 from server, NaN not called. No real NaN call made (no quota spent).
- **L8:** T2 raised to high risk by parent (credentials, item 2). Independent read-only verifier: 7/7 PASS (key never in frontend/repo/logs, no document or path sent, no path-reading endpoint, validation before NaN, CSRF, `cargo test` 9 passed); 0 blockers; advisories: no dedicated timeout test (documented as `Error::Connection`), 422 messages in English, cached page may send stale CSRF (handled by 419 message). Parent spot check: `cargo test --test prompt_structures` → 6 passed.

import { useEffect, useState } from 'react';

import { structurePrompt } from '@/prompts/structure-prompt';

const draftKey = 'pedroid:prompt-draft';
const maxLength = 20000;

export default function PromptStructurer() {
    const [draft, setDraft] = useState('');
    const [prompt, setPrompt] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        setDraft(localStorage.getItem(draftKey) ?? '');
    }, []);

    const updateDraft = (value: string) => {
        setDraft(value);
        localStorage.setItem(draftKey, value);
    };

    const submit = async () => {
        if (busy) {
            return;
        }

        if (draft.trim() === '') {
            setError('Escribe o pega un borrador antes de estructurarlo.');

            return;
        }

        setBusy(true);
        setError(null);
        const result = await structurePrompt(draft);
        setBusy(false);

        if (result.ok) {
            setPrompt(result.prompt);
        } else {
            setError(result.message);
        }
    };

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(prompt);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError('No se pudo copiar al portapapeles. Selecciona el texto y cópialo a mano.');
        }
    };

    return (
        <div className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 lg:grid-cols-2">
            <section className="flex flex-col gap-3">
                <label htmlFor="prompt-draft" className="text-sm font-medium">
                    Borrador
                </label>
                <textarea
                    id="prompt-draft"
                    value={draft}
                    onChange={(event) => updateDraft(event.target.value)}
                    maxLength={maxLength}
                    placeholder="Escribe o pega aquí tu borrador…"
                    className={textareaClass}
                />
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => void submit()}
                        disabled={busy}
                        className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-stone-700 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
                    >
                        {busy ? 'Estructurando…' : 'Estructurar prompt'}
                    </button>
                    <span className="text-xs text-stone-500 dark:text-stone-400">
                        {draft.length.toLocaleString('es')} / {maxLength.toLocaleString('es')}
                    </span>
                </div>
                {error && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-900 dark:bg-red-950 dark:text-red-200"
                    >
                        {error}
                    </p>
                )}
                <p className="text-xs text-stone-500 dark:text-stone-400">
                    Solo se envía este borrador, y solo al pulsar el botón. El archivo abierto nunca sale del navegador.
                </p>
            </section>

            <section className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <label htmlFor="prompt-output" className="text-sm font-medium">
                        Prompt estructurado (Markdown)
                    </label>
                    <button
                        type="button"
                        onClick={() => void copy()}
                        disabled={prompt === ''}
                        className="rounded-lg px-2.5 py-1 text-sm text-stone-700 hover:bg-stone-200 disabled:opacity-40 dark:text-stone-300 dark:hover:bg-stone-800"
                    >
                        {copied ? 'Copiado' : 'Copiar'}
                    </button>
                </div>
                <textarea
                    id="prompt-output"
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    placeholder="Objetivo, contexto, restricciones, entregables, criterios de aceptación y preguntas abiertas aparecerán aquí."
                    className={textareaClass}
                />
            </section>
        </div>
    );
}

const textareaClass =
    'min-h-[50vh] flex-1 resize-none rounded-xl border border-stone-200 bg-white p-4 font-mono text-sm leading-relaxed text-stone-900 outline-none focus:border-stone-400 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-stone-500';

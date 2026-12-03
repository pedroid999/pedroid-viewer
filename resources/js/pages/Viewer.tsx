import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import MarkdownView from '@/components/MarkdownView';
import PromptStructurer from '@/components/PromptStructurer';
import ThemeToggle from '@/components/ThemeToggle';
import {
    canSaveInPlace,
    consumeLaunchedFiles,
    type MarkdownFile,
    pickMarkdownFile,
    readFile,
    saveInPlace,
} from '@/documents/markdown-file';
import { useTheme } from '@/theme';

type Mode = 'read' | 'edit';
type View = 'document' | 'prompt';
type Notice = { tone: 'info' | 'error'; text: string } | null;

export default function Viewer() {
    const [theme, setTheme] = useTheme();
    const [file, setFile] = useState<MarkdownFile | null>(null);
    const [draft, setDraft] = useState('');
    const [mode, setMode] = useState<Mode>('read');
    const [view, setView] = useState<View>('document');
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState<Notice>(null);
    const fallbackInput = useRef<HTMLInputElement>(null);

    const dirty = file !== null && draft !== file.text;

    const show = useCallback((opened: MarkdownFile) => {
        setFile(opened);
        setDraft(opened.text);
        setMode('read');
        setView('document');
        setNotice(
            opened.handle
                ? null
                : {
                      tone: 'info',
                      text: 'Este navegador solo permite leer: guardar sobre el archivo requiere Chrome o Edge.',
                  },
        );
    }, []);

    const fail = useCallback((error: unknown) => {
        setNotice({
            tone: 'error',
            text: `No se pudo abrir el archivo: ${error instanceof Error ? error.message : String(error)}`,
        });
    }, []);

    const open = useCallback(async () => {
        if (dirty && !confirm('Tienes cambios sin guardar. ¿Abrir otro archivo y descartarlos?')) {
            return;
        }

        if (!canSaveInPlace()) {
            fallbackInput.current?.click();

            return;
        }

        try {
            const opened = await pickMarkdownFile();

            if (opened) {
                show(opened);
            }
        } catch (error) {
            fail(error);
        }
    }, [dirty, show, fail]);

    const save = useCallback(async () => {
        if (!file?.handle || saving) {
            return;
        }

        setSaving(true);
        const text = draft;
        const result = await saveInPlace(file.handle, text);
        setSaving(false);

        if (result.ok) {
            setFile({ ...file, text });
            setNotice({ tone: 'info', text: 'Guardado.' });
        } else {
            setNotice({ tone: 'error', text: result.message });
        }
    }, [file, draft, saving]);

    useEffect(() => consumeLaunchedFiles(show, fail), [show, fail]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (!(event.metaKey || event.ctrlKey)) {
                return;
            }

            const key = event.key.toLowerCase();

            if (key === 'o') {
                event.preventDefault();
                void open();
            } else if (key === 's' && file && view === 'document') {
                event.preventDefault();
                void save();
            } else if (key === 'e' && file && view === 'document') {
                event.preventDefault();
                setMode((current) => (current === 'read' ? 'edit' : 'read'));
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, save, file, view]);

    useEffect(() => {
        if (!dirty) {
            return;
        }

        const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener('beforeunload', onBeforeUnload);

        return () => window.removeEventListener('beforeunload', onBeforeUnload);
    }, [dirty]);

    useEffect(() => {
        if (notice?.tone !== 'info') {
            return;
        }

        const timer = setTimeout(() => setNotice(null), 3000);

        return () => clearTimeout(timer);
    }, [notice]);

    return (
        <>
            <Head title={file ? `${dirty ? '• ' : ''}${file.name}` : 'pedroid-viewer'} />

            <div className="flex min-h-screen flex-col">
                <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-stone-200 bg-stone-50/90 px-4 py-2 backdrop-blur dark:border-stone-800 dark:bg-stone-900/90">
                    <div role="tablist" aria-label="Sección" className="flex items-center gap-1">
                        <ToolbarButton
                            role="tab"
                            aria-selected={view === 'document'}
                            active={view === 'document'}
                            onClick={() => setView('document')}
                        >
                            Documento
                        </ToolbarButton>
                        <ToolbarButton
                            role="tab"
                            aria-selected={view === 'prompt'}
                            active={view === 'prompt'}
                            onClick={() => setView('prompt')}
                        >
                            Prompt
                        </ToolbarButton>
                    </div>

                    <p className="min-w-0 flex-1 truncate text-sm font-medium" title={file?.name}>
                        {file ? (
                            <>
                                {file.name}
                                {dirty && (
                                    <span className="ml-1.5 text-amber-600 dark:text-amber-400">• sin guardar</span>
                                )}
                            </>
                        ) : (
                            'pedroid-viewer'
                        )}
                    </p>

                    {file && view === 'document' && (
                        <div className="flex items-center gap-1">
                            <ToolbarButton active={mode === 'read'} onClick={() => setMode('read')} title="Leer (⌘E)">
                                Leer
                            </ToolbarButton>
                            <ToolbarButton active={mode === 'edit'} onClick={() => setMode('edit')} title="Editar (⌘E)">
                                Editar
                            </ToolbarButton>
                            {file.handle && (
                                <ToolbarButton
                                    onClick={() => void save()}
                                    disabled={!dirty || saving}
                                    title="Guardar (⌘S)"
                                >
                                    {saving ? 'Guardando…' : 'Guardar'}
                                </ToolbarButton>
                            )}
                        </div>
                    )}

                    <ToolbarButton onClick={() => void open()} title="Abrir archivo (⌘O)">
                        Abrir archivo
                    </ToolbarButton>
                    <ThemeToggle theme={theme} onChange={setTheme} />
                </header>

                {notice && (
                    <div
                        role={notice.tone === 'error' ? 'alert' : 'status'}
                        className={`mx-auto mt-3 max-w-[72ch] rounded-lg px-4 py-2 text-sm ${
                            notice.tone === 'error'
                                ? 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200'
                                : 'bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200'
                        }`}
                    >
                        {notice.text}
                    </div>
                )}

                <div className={view === 'prompt' ? 'flex flex-1 flex-col' : 'hidden'}>
                    <PromptStructurer />
                </div>

                <main className={view === 'document' ? 'flex flex-1 flex-col' : 'hidden'}>
                    {!file && <EmptyState onOpen={() => void open()} />}

                    {file && mode === 'read' && <MarkdownView source={draft} className="w-full px-6 py-10" />}

                    {file && mode === 'edit' && (
                        <div className="grid flex-1 lg:grid-cols-2">
                            <textarea
                                value={draft}
                                onChange={(event) => setDraft(event.target.value)}
                                spellCheck
                                autoFocus
                                aria-label="Contenido Markdown"
                                className="min-h-[60vh] w-full resize-none border-0 border-stone-200 bg-white p-6 font-mono text-sm leading-relaxed text-stone-900 outline-none lg:border-r dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100"
                            />
                            <div className="hidden overflow-y-auto lg:block">
                                <MarkdownView source={draft} className="px-6 py-10" />
                            </div>
                        </div>
                    )}
                </main>
            </div>

            <input
                ref={fallbackInput}
                type="file"
                accept=".md,.markdown,text/markdown"
                className="hidden"
                onChange={(event) => {
                    const picked = event.target.files?.[0];
                    event.target.value = '';

                    if (picked) {
                        readFile(picked).then(show, fail);
                    }
                }}
            />
        </>
    );
}

function EmptyState({ onOpen }: { onOpen: () => void }) {
    // Fades in late so a file launched from Finder lands straight on the reading view...
    return (
        <div className="flex flex-1 animate-[fade-in_200ms_ease-out_250ms_both] flex-col items-center justify-center gap-4 px-6 text-center">
            <button
                type="button"
                onClick={onOpen}
                className="rounded-xl bg-stone-900 px-5 py-2.5 font-medium text-white shadow-sm hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
            >
                Abrir archivo
            </button>
            <p className="max-w-sm text-sm text-stone-500 dark:text-stone-400">
                O desde Finder: clic derecho sobre un <code>.md</code> → «Abrir con» → pedroid-viewer.
            </p>
        </div>
    );
}

function ToolbarButton({
    active = false,
    className = '',
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
    return (
        <button
            type="button"
            className={`rounded-lg px-2.5 py-1 text-sm transition disabled:opacity-40 ${
                active
                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                    : 'text-stone-700 hover:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800'
            } ${className}`}
            {...props}
        />
    );
}

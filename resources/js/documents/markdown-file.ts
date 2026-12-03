export interface MarkdownFile {
    handle: FileSystemFileHandle | null;
    name: string;
    text: string;
}

export type SaveResult = { ok: true } | { ok: false; denied: boolean; message: string };

const markdownTypes = [{ description: 'Markdown', accept: { 'text/markdown': ['.md', '.markdown'] } }];

export function canSaveInPlace(): boolean {
    return typeof window !== 'undefined' && typeof window.showOpenFilePicker === 'function';
}

export async function pickMarkdownFile(): Promise<MarkdownFile | null> {
    if (!window.showOpenFilePicker) {
        return null;
    }

    try {
        const [handle] = await window.showOpenFilePicker({ types: markdownTypes, multiple: false });

        return await readHandle(handle);
    } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
            return null;
        }

        throw error;
    }
}

export async function readFile(file: File): Promise<MarkdownFile> {
    return { handle: null, name: file.name, text: await file.text() };
}

export function consumeLaunchedFiles(open: (file: MarkdownFile) => void, fail: (error: unknown) => void): void {
    window.launchQueue?.setConsumer((params) => {
        const handle = params.files.find((entry): entry is FileSystemFileHandle => entry.kind === 'file');

        if (handle) {
            readHandle(handle).then(open, fail);
        }
    });
}

export async function saveInPlace(handle: FileSystemFileHandle, text: string): Promise<SaveResult> {
    try {
        if (!(await hasWritePermission(handle))) {
            return {
                ok: false,
                denied: true,
                message: 'Permiso de escritura denegado. Tu edición sigue aquí sin guardar.',
            };
        }

        const writable = await handle.createWritable();
        await writable.write(text);
        await writable.close();

        return { ok: true };
    } catch (error) {
        const denied =
            error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'SecurityError');
        const reason = error instanceof Error ? error.message : String(error);

        return {
            ok: false,
            denied,
            message: denied
                ? 'Permiso de escritura denegado. Tu edición sigue aquí sin guardar.'
                : `No se pudo guardar el archivo (${reason}). Tu edición sigue aquí sin guardar.`,
        };
    }
}

async function readHandle(handle: FileSystemFileHandle): Promise<MarkdownFile> {
    const file = await handle.getFile();

    return { handle, name: file.name, text: await file.text() };
}

async function hasWritePermission(handle: FileSystemFileHandle): Promise<boolean> {
    const descriptor = { mode: 'readwrite' } as const;

    if ((await handle.queryPermission(descriptor)) === 'granted') {
        return true;
    }

    return (await handle.requestPermission(descriptor)) === 'granted';
}

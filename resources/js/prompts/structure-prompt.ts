export type StructureResult = { ok: true; prompt: string } | { ok: false; message: string };

interface ErrorBody {
    message?: string;
    errors?: Record<string, string[]>;
}

export async function structurePrompt(draft: string): Promise<StructureResult> {
    let response: Response;

    try {
        response = await fetch('/prompt-structures', {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
            },
            body: JSON.stringify({ draft }),
        });
    } catch {
        return {
            ok: false,
            message: 'No se pudo contactar con el servidor local. ¿Está arrancado? Tu borrador sigue aquí.',
        };
    }

    const body = (await response.json().catch(() => ({}))) as ErrorBody & { prompt?: string };

    if (response.ok && typeof body.prompt === 'string') {
        return { ok: true, prompt: body.prompt };
    }

    if (response.status === 419) {
        return {
            ok: false,
            message: 'La sesión caducó. Recarga la app (⌘R) y vuelve a intentarlo; tu borrador se conserva.',
        };
    }

    const message = body.errors?.draft?.[0] ?? body.message;

    return { ok: false, message: message ?? `Error inesperado (${response.status}). Tu borrador sigue aquí.` };
}

function csrfToken(): string {
    return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
}

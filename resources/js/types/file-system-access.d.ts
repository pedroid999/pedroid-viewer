// Chromium-only APIs (File Handling + File System Access) that lib.dom does not declare yet.

interface FileSystemHandlePermissionDescriptor {
    mode?: 'read' | 'readwrite';
}

interface FileSystemHandle {
    queryPermission(descriptor?: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
    requestPermission(descriptor?: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
}

interface OpenFilePickerOptions {
    types?: { description?: string; accept: Record<string, string[]> }[];
    excludeAcceptAllOption?: boolean;
    multiple?: boolean;
}

interface LaunchParams {
    readonly targetURL?: string;
    readonly files: readonly FileSystemHandle[];
}

interface LaunchQueue {
    setConsumer(consumer: (params: LaunchParams) => void): void;
}

interface Window {
    showOpenFilePicker?(options?: OpenFilePickerOptions): Promise<FileSystemFileHandle[]>;
    launchQueue?: LaunchQueue;
}

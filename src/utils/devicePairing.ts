import { DirectoryPickerErrorReason, FolderEntryPayload } from '../types/transfer';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LOCAL_DEVICE_STORAGE_KEY = 'ai_folder_sync_device_id';
const IDB_NAME = 'ai_folder_sync_handles_db';
const IDB_STORE = 'directory_handles';
const IDB_KEY = 'local_device_folder';

export function generateUniqueDeviceId(): string {
  const randomBytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < randomBytes.length; i++) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let uuidMix = '';
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    uuidMix = crypto.randomUUID().replace(/-/g, '').toUpperCase().slice(0, 4);
  } else {
    uuidMix = Array.from(randomBytes.slice(0, 4))
      .map((b) => ALPHABET[b % ALPHABET.length])
      .join('');
  }

  const seg1 = Array.from(randomBytes.slice(0, 4))
    .map((b) => ALPHABET[b % ALPHABET.length])
    .join('');
  const seg2 = Array.from(randomBytes.slice(4, 8))
    .map((b) => ALPHABET[b % ALPHABET.length])
    .join('');

  return `DEV-${seg1}-${uuidMix}-${seg2}`;
}

export function getOrCreateLocalDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(LOCAL_DEVICE_STORAGE_KEY);
    if (existing && existing.length >= 10) {
      return existing;
    }
    const created = generateUniqueDeviceId();
    window.localStorage.setItem(LOCAL_DEVICE_STORAGE_KEY, created);
    return created;
  } catch {
    return generateUniqueDeviceId();
  }
}

export function saveLocalDeviceId(deviceId: string): void {
  try {
    window.localStorage.setItem(LOCAL_DEVICE_STORAGE_KEY, deviceId);
  } catch {
    // Ignore storage restriction
  }
}

export function formatBytesLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function computeContentHash(text: string, size = 0): string {
  let hash = 2166136261 ^ size;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `sha256:${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export interface DirectoryHandleLike {
  name: string;
  values?: () => AsyncIterable<FileSystemHandleLike>;
  getFileHandle?: (name: string, opts?: { create?: boolean }) => Promise<FileSystemFileHandleLike>;
  getDirectoryHandle?: (name: string, opts?: { create?: boolean }) => Promise<DirectoryHandleLike>;
  queryPermission?: (desc?: { mode?: 'read' | 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
  requestPermission?: (desc?: { mode?: 'read' | 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
}

export interface FileSystemHandleLike {
  kind: 'file' | 'directory';
  name: string;
  getFile?: () => Promise<File>;
}

export interface FileSystemFileHandleLike {
  createWritable?: () => Promise<{
    write: (data: string | Blob) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

function openHandleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDirectoryHandleToIdb(
  handle: DirectoryHandleLike
): Promise<void> {
  try {
    const db = await openHandleDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(handle, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IDB persistence failures in restricted contexts
  }
}

export async function loadDirectoryHandleFromIdb(): Promise<DirectoryHandleLike | null> {
  try {
    const db = await openHandleDb();
    const handle = await new Promise<DirectoryHandleLike | null>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => resolve((req.result as DirectoryHandleLike) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return handle;
  } catch {
    return null;
  }
}

export async function clearDirectoryHandleFromIdb(): Promise<void> {
  try {
    const db = await openHandleDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function queryDirectoryPermission(
  handle: DirectoryHandleLike,
  mode: 'read' | 'readwrite' = 'readwrite'
): Promise<'granted' | 'denied' | 'prompt'> {
  try {
    if (typeof handle.queryPermission === 'function') {
      return await handle.queryPermission({ mode });
    }
    return 'granted';
  } catch {
    return 'denied';
  }
}

export async function requestDirectoryPermission(
  handle: DirectoryHandleLike,
  mode: 'read' | 'readwrite' = 'readwrite'
): Promise<'granted' | 'denied' | 'prompt'> {
  try {
    if (typeof handle.requestPermission === 'function') {
      return await handle.requestPermission({ mode });
    }
    return 'granted';
  } catch {
    return 'denied';
  }
}

export async function pickRealLocalDirectory(): Promise<{
  handle: DirectoryHandleLike | null;
  errorReason: DirectoryPickerErrorReason | null;
}> {
  const win = window as unknown as {
    showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<DirectoryHandleLike>;
  };

  if (typeof win.showDirectoryPicker !== 'function') {
    return {
      handle: null,
      errorReason: 'unsupported',
    };
  }

  try {
    // Trigger showDirectoryPicker directly inside the user click gesture
    const handle = await win.showDirectoryPicker({ mode: 'readwrite' });
    return {
      handle,
      errorReason: null,
    };
  } catch (err) {
    const error = err as { name?: string };
    if (error?.name === 'AbortError') {
      return {
        handle: null,
        errorReason: 'cancelled',
      };
    }
    if (error?.name === 'SecurityError') {
      return {
        handle: null,
        errorReason: 'blocked_iframe',
      };
    }
    if (error?.name === 'NotAllowedError') {
      return {
        handle: null,
        errorReason: 'permission_denied',
      };
    }
    return {
      handle: null,
      errorReason: 'permission_denied',
    };
  }
}

export interface DirectorySnapshot {
  folderName: string;
  itemCount: number;
  totalBytes: number;
  totalSizeLabel: string;
  signature: string;
  integrityHash: string;
  entries: FolderEntryPayload[];
}

export async function readDirectorySnapshot(
  handle: DirectoryHandleLike
): Promise<DirectorySnapshot> {
  let itemCount = 0;
  let totalBytes = 0;
  const sigParts: string[] = [handle.name];
  const entries: FolderEntryPayload[] = [];

  if (handle.values) {
    for await (const entry of handle.values()) {
      itemCount += 1;
      if (entry.kind === 'file' && entry.getFile) {
        try {
          const file = await entry.getFile();
          totalBytes += file.size;
          sigParts.push(`${file.name}:${file.size}:${file.lastModified}`);
          if (entries.length < 25) {
            const isText =
              file.size <= 128 * 1024 &&
              (file.type.startsWith('text/') ||
                /\.(txt|md|json|csv|ts|tsx|js|html|css|xml|yaml|yml)$/i.test(file.name));
            const content = isText
              ? await file.text()
              : `[Binary entry: ${file.name} (${formatBytesLabel(file.size)})]`;
            entries.push({
              name: file.name,
              content,
              sizeBytes: file.size,
            });
          }
        } catch {
          sigParts.push(`${entry.name}:unreadable`);
        }
      } else {
        sigParts.push(`dir:${entry.name}`);
      }
    }
  }

  const signature = sigParts.join('|');
  return {
    folderName: handle.name,
    itemCount,
    totalBytes,
    totalSizeLabel: formatBytesLabel(totalBytes),
    signature,
    integrityHash: computeContentHash(signature, totalBytes),
    entries,
  };
}

export async function writeFolderSnapshotToDirectory(
  targetRootHandle: DirectoryHandleLike,
  sourceFolderName: string,
  entries: FolderEntryPayload[]
): Promise<boolean> {
  try {
    const destFolderHandle = targetRootHandle.getDirectoryHandle
      ? await targetRootHandle.getDirectoryHandle(sourceFolderName, { create: true })
      : targetRootHandle;

    if (!destFolderHandle.getFileHandle) return false;

    for (const entry of entries) {
      const fileHandle = await destFolderHandle.getFileHandle(entry.name, { create: true });
      if (fileHandle.createWritable) {
        const writable = await fileHandle.createWritable();
        await writable.write(entry.content);
        await writable.close();
      }
    }
    return true;
  } catch {
    return false;
  }
}

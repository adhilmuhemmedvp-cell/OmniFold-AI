import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AiCloudRelayHub } from './components/AiCloudRelayHub';
import { DevicePairingCard } from './components/DevicePairingCard';
import { FinalOriginalContentSection } from './components/FinalOriginalContentSection';
import { LocalDevicePanel } from './components/LocalDevicePanel';
import { PeerDevicePanel } from './components/PeerDevicePanel';
import { PreviewModal } from './components/PreviewModal';
import { SyncActivitySection } from './components/SyncActivitySection';
import { TopBar } from './components/TopBar';
import { TransferLogSection } from './components/TransferLogSection';
import {
  INITIAL_RECEIVED_ITEMS,
  INITIAL_SOURCE_ITEMS,
  INITIAL_TRANSFER_LOGS,
} from './data/mockWorkspace';
import { UI_COPY, t } from './data/translations';
import {
  DirectoryPickerErrorReason,
  LanguageMode,
  LocalDeviceState,
  ParsedIntent,
  PeerInfo,
  ReceivedItem,
  SourceItem,
  SyncActivityEntry,
  TransferJob,
  TransferLogEntry,
} from './types/transfer';
import { formatDurationSaved, parseNaturalLanguageCommand } from './utils/aiCommandParser';
import {
  DirectoryHandleLike,
  DirectorySnapshot,
  clearDirectoryHandleFromIdb,
  generateUniqueDeviceId,
  getOrCreateLocalDeviceId,
  loadDirectoryHandleFromIdb,
  pickRealLocalDirectory,
  queryDirectoryPermission,
  readDirectorySnapshot,
  requestDirectoryPermission,
  saveDirectoryHandleToIdb,
  saveLocalDeviceId,
  writeFolderSnapshotToDirectory,
} from './utils/devicePairing';

function formatClockNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatClockWithSeconds(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function buildSourceFolderItem(snapshot: DirectorySnapshot): SourceItem {
  return {
    id: `real-dir-${snapshot.folderName}`,
    name: snapshot.folderName,
    mlName: snapshot.folderName,
    kind: 'folder',
    sizeOrDomain: `${snapshot.itemCount} items · ${snapshot.totalSizeLabel}`,
    formatLabel: 'Real Local Directory (Unmodified)',
    mlFormatLabel: 'യഥാർത്ഥ ലോക്കൽ ഫോൾഡർ (മാറ്റമില്ലാത്തത്)',
    pathOrUrl: `local://${snapshot.folderName}`,
    integrityHash: snapshot.integrityHash,
    summary: `Selected real local folder (${snapshot.itemCount} items, ${snapshot.totalSizeLabel}).`,
    mlSummary: `തിരഞ്ഞെടുത്ത യഥാർത്ഥ ലോക്കൽ ഫോൾഡർ (${snapshot.itemCount} ഇനങ്ങൾ, ${snapshot.totalSizeLabel}).`,
    folderItemCount: snapshot.itemCount,
    folderEntries: snapshot.entries,
    keywords: [snapshot.folderName.toLowerCase(), 'folder', 'directory'],
  };
}

interface IncomingRelayPayload {
  id: string;
  kind: 'folder' | 'link';
  fromDeviceId: string;
  toDeviceId: string;
  itemName: string;
  sourceRef: string;
  itemCount: number;
  totalSizeLabel: string;
  integrityHash: string;
  entries: { name: string; content: string; sizeBytes: number }[];
  action: 'synced' | 'updated' | 'transferred';
  commandUsed?: string;
  priority?: 'high' | 'normal' | 'background';
  timeSavedSeconds?: number;
  syncedAt: string;
}

export default function App() {
  const [languageMode, setLanguageMode] = useState<LanguageMode>('en');
  const [sourceItems, setSourceItems] = useState<SourceItem[]>(INITIAL_SOURCE_ITEMS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [commandText, setCommandText] = useState<string>(
    UI_COPY.localDevice.defaultCommand.en
  );
  const [customLink, setCustomLink] = useState<string>('');
  const [localFolderError, setLocalFolderError] =
    useState<DirectoryPickerErrorReason | null>(null);

  const [activeJob, setActiveJob] = useState<TransferJob | null>(null);
  const [jobQueue, setJobQueue] = useState<TransferJob[]>([]);
  const [lastIntent, setLastIntent] = useState<ParsedIntent | null>(null);

  const [receivedItems, setReceivedItems] = useState<ReceivedItem[]>(
    INITIAL_RECEIVED_ITEMS
  );
  const [selectedOriginalId, setSelectedOriginalId] = useState<string | null>(null);
  const [transferLogs, setTransferLogs] = useState<TransferLogEntry[]>(
    INITIAL_TRANSFER_LOGS
  );

  const [modalState, setModalState] = useState<{
    item: ReceivedItem | null;
    mode: 'preview' | 'open';
  }>({ item: null, mode: 'preview' });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [localDevice, setLocalDevice] = useState<LocalDeviceState>(() => ({
    deviceId: getOrCreateLocalDeviceId(),
    pairedPeer: null,
    connectionStatus: 'disconnected',
    folderName: null,
    folderItemCount: 0,
    folderTotalSize: null,
    folderIntegrityHash: null,
    autoSyncEnabled: true,
    lastSyncedAt: null,
    folderError: null,
    needsPermissionReconnect: false,
  }));

  const [pairError, setPairError] = useState<string | null>(null);
  const [syncEntries, setSyncEntries] = useState<SyncActivityEntry[]>([]);

  const dirHandleRef = useRef<DirectoryHandleLike | null>(null);
  const snapshotSigRef = useRef<string | null>(null);
  const localDeviceRef = useRef<LocalDeviceState>(localDevice);
  localDeviceRef.current = localDevice;

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const applyDirectorySnapshotToState = useCallback(
    (handle: DirectoryHandleLike, snapshot: DirectorySnapshot) => {
      dirHandleRef.current = handle;
      snapshotSigRef.current = snapshot.signature;
      setLocalFolderError(null);

      setLocalDevice((prev) => ({
        ...prev,
        folderName: snapshot.folderName,
        folderItemCount: snapshot.itemCount,
        folderTotalSize: snapshot.totalSizeLabel,
        folderIntegrityHash: snapshot.integrityHash,
        folderError: null,
        needsPermissionReconnect: false,
      }));

      const newSourceFolder = buildSourceFolderItem(snapshot);
      setSourceItems((prev) => [
        newSourceFolder,
        ...prev.filter((item) => item.id !== newSourceFolder.id),
      ]);
      setSelectedIds((prev) =>
        prev.includes(newSourceFolder.id) ? prev : [newSourceFolder.id, ...prev]
      );
    },
    []
  );

  // Restore saved FileSystemDirectoryHandle from IndexedDB on mount
  useEffect(() => {
    let active = true;
    const restoreHandle = async () => {
      const savedHandle = await loadDirectoryHandleFromIdb();
      if (!active || !savedHandle) return;

      const perm = await queryDirectoryPermission(savedHandle, 'readwrite');
      if (!active) return;

      if (perm === 'granted') {
        try {
          const snapshot = await readDirectorySnapshot(savedHandle);
          if (!active) return;
          applyDirectorySnapshotToState(savedHandle, snapshot);
        } catch {
          dirHandleRef.current = savedHandle;
          setLocalDevice((prev) => ({
            ...prev,
            folderName: savedHandle.name,
            needsPermissionReconnect: true,
          }));
        }
      } else if (perm === 'prompt') {
        dirHandleRef.current = savedHandle;
        setLocalDevice((prev) => ({
          ...prev,
          folderName: savedHandle.name,
          needsPermissionReconnect: true,
        }));
      }
    };

    void restoreHandle();
    return () => {
      active = false;
    };
  }, [applyDirectorySnapshotToState]);

  // Register this device instance with Express relay
  const registerWithRelay = useCallback(async (state: LocalDeviceState) => {
    try {
      await fetch('/api/devices/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: state.deviceId,
          folderName: state.folderName,
          folderItemCount: state.folderItemCount,
          folderTotalSize: state.folderTotalSize,
        }),
      });
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    void registerWithRelay(localDevice);
  }, [
    localDevice.deviceId,
    localDevice.folderName,
    localDevice.folderItemCount,
    localDevice.folderTotalSize,
    registerWithRelay,
  ]);

  const propagateFolderToPeer = useCallback(
    async (
      snapshot: DirectorySnapshot,
      action: 'synced' | 'updated',
      overrideState?: LocalDeviceState
    ) => {
      const state = overrideState ?? localDeviceRef.current;
      if (
        state.connectionStatus !== 'connected' ||
        !state.autoSyncEnabled ||
        !state.pairedPeer
      ) {
        return;
      }

      const syncTime = formatClockWithSeconds();
      setLocalDevice((prev) => ({ ...prev, lastSyncedAt: syncTime }));

      try {
        const res = await fetch('/api/sync/push', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            kind: 'folder',
            fromDeviceId: state.deviceId,
            toDeviceId: state.pairedPeer.deviceId,
            itemName: snapshot.folderName,
            sourceRef: `local://${snapshot.folderName}`,
            itemCount: snapshot.itemCount,
            totalSizeLabel: snapshot.totalSizeLabel,
            integrityHash: snapshot.integrityHash,
            entries: snapshot.entries,
            action,
            syncedAt: syncTime,
          }),
        });

        if (res.ok) {
          setSyncEntries((prev) => [
            {
              id: `sync-push-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              timestamp: syncTime,
              folderName: snapshot.folderName,
              itemCount: snapshot.itemCount,
              totalSizeLabel: snapshot.totalSizeLabel,
              action,
              fromDeviceId: state.deviceId,
              toDeviceId: state.pairedPeer!.deviceId,
              integrityHash: snapshot.integrityHash,
              status: 'Folder Auto-Synced',
            },
            ...prev,
          ]);
          showToast(`${t(languageMode, UI_COPY.toasts.autoSyncedFolder)} ${snapshot.folderName}`);
        }
      } catch {
        // Ignore network errors
      }
    },
    [languageMode, showToast]
  );

  // Poll Express relay for paired peer status + incoming synced folders/links
  useEffect(() => {
    const interval = window.setInterval(async () => {
      const state = localDeviceRef.current;
      try {
        const res = await fetch(
          `/api/devices/${encodeURIComponent(state.deviceId)}/status`
        );
        if (res.status === 404) {
          await registerWithRelay(state);
          return;
        }
        if (!res.ok) return;

        const data = (await res.json()) as {
          device: { pairedWith: string | null };
          peer: PeerInfo | null;
          incomingPayloads: IncomingRelayPayload[];
        };

        if (data.device.pairedWith && data.peer) {
          setLocalDevice((prev) => ({
            ...prev,
            pairedPeer: data.peer,
            connectionStatus: 'connected',
          }));
        } else if (!data.device.pairedWith && state.connectionStatus === 'connected') {
          setLocalDevice((prev) => ({
            ...prev,
            pairedPeer: null,
            connectionStatus: 'disconnected',
          }));
        }

        for (const incoming of data.incomingPayloads) {
          if (incoming.kind === 'folder' && dirHandleRef.current) {
            const perm = await queryDirectoryPermission(dirHandleRef.current, 'readwrite');
            if (perm === 'granted') {
              await writeFolderSnapshotToDirectory(
                dirHandleRef.current,
                incoming.itemName,
                incoming.entries
              );
              const refreshed = await readDirectorySnapshot(dirHandleRef.current);
              snapshotSigRef.current = refreshed.signature;
              setLocalDevice((prev) => ({
                ...prev,
                folderItemCount: refreshed.itemCount,
                folderTotalSize: refreshed.totalSizeLabel,
                folderIntegrityHash: refreshed.integrityHash,
                lastSyncedAt: incoming.syncedAt,
              }));
            }
          } else {
            setLocalDevice((prev) => ({ ...prev, lastSyncedAt: incoming.syncedAt }));
          }

          const newReceived: ReceivedItem = {
            id: `rx-${incoming.id}-${Math.random().toString(36).slice(2, 5)}`,
            name: incoming.itemName,
            mlName: incoming.itemName,
            kind: incoming.kind,
            sizeOrDomain:
              incoming.kind === 'folder'
                ? `${incoming.itemCount} items · ${incoming.totalSizeLabel}`
                : incoming.totalSizeLabel,
            formatLabel:
              incoming.kind === 'link'
                ? 'Exact HTTPS / Network Reference (Unmodified)'
                : 'Directory Folder (Unmodified)',
            mlFormatLabel:
              incoming.kind === 'link'
                ? 'കൃത്യമായ ലിങ്ക് / റഫറൻസ് (മാറ്റമില്ലാത്തത്)'
                : 'ഡയറക്ടറി ഫോൾഡർ (മാറ്റമില്ലാത്തത്)',
            pathOrUrl:
              incoming.kind === 'link'
                ? incoming.sourceRef
                : dirHandleRef.current
                  ? `local://${dirHandleRef.current.name}/${incoming.itemName}`
                  : `synced://${incoming.itemName}`,
            originalSourcePath: incoming.sourceRef,
            integrityHash: incoming.integrityHash,
            summary:
              incoming.kind === 'link'
                ? `Original link delivered verbatim from Connected Peer (${incoming.fromDeviceId}).`
                : `Real directory folder delivered from Connected Peer (${incoming.fromDeviceId}).`,
            mlSummary:
              incoming.kind === 'link'
                ? `പെയർ (${incoming.fromDeviceId}) വഴി മാറ്റമില്ലാതെ എത്തിയ ലിങ്ക്.`
                : `പെയർ (${incoming.fromDeviceId}) വഴി മാറ്റമില്ലാതെ എത്തിയ ഫോൾഡർ.`,
            folderItemCount: incoming.itemCount,
            folderEntries: incoming.entries,
            priority: incoming.priority ?? 'normal',
            receivedAt: incoming.syncedAt,
            timeSavedSeconds: incoming.timeSavedSeconds ?? 210,
            fromDeviceId: incoming.fromDeviceId,
            fromCommand:
              incoming.commandUsed ??
              `Peer Sync (${incoming.fromDeviceId} → ${state.deviceId})`,
            isNew: true,
          };

          setReceivedItems((prev) => [
            newReceived,
            ...prev
              .filter((p) => !(p.name === incoming.itemName && p.fromDeviceId === incoming.fromDeviceId))
              .map((p) => ({ ...p, isNew: false })),
          ]);
          setSelectedOriginalId(newReceived.id);

          if (incoming.action === 'synced' || incoming.action === 'updated') {
            setSyncEntries((prev) => [
              {
                id: `sync-rx-${incoming.id}`,
                timestamp: incoming.syncedAt,
                folderName: incoming.itemName,
                itemCount: incoming.itemCount,
                totalSizeLabel: incoming.totalSizeLabel,
                action: incoming.action === 'updated' ? 'updated' : 'synced',
                fromDeviceId: incoming.fromDeviceId,
                toDeviceId: state.deviceId,
                integrityHash: incoming.integrityHash,
                status: 'Folder Auto-Synced',
              },
              ...prev,
            ]);
          } else {
            const logEntry: TransferLogEntry = {
              id: `log-rx-${incoming.id}`,
              timestamp: incoming.syncedAt,
              itemNames: [incoming.itemName],
              mlItemNames: [incoming.itemName],
              itemKinds: [incoming.kind],
              sourceDeviceId: incoming.fromDeviceId,
              targetDeviceId: state.deviceId,
              priority: incoming.priority ?? 'normal',
              timeSavedSeconds: incoming.timeSavedSeconds ?? 180,
              durationMs: 1120,
              commandUsed:
                incoming.commandUsed ??
                `Relay from ${incoming.fromDeviceId}`,
              status: 'Completed',
            };
            setTransferLogs((prev) => [logEntry, ...prev]);
          }

          showToast(`${t(languageMode, UI_COPY.toasts.autoSyncedFolder)} ${incoming.itemName}`);
        }
      } catch {
        // Ignore transient polling errors
      }
    }, 1800);

    return () => window.clearInterval(interval);
  }, [languageMode, registerWithRelay, showToast]);

  // Watch granted FileSystemDirectoryHandle for real local folder edits
  useEffect(() => {
    const watcher = window.setInterval(async () => {
      const handle = dirHandleRef.current;
      const state = localDeviceRef.current;
      if (!handle || state.needsPermissionReconnect) return;

      const perm = await queryDirectoryPermission(handle, 'readwrite');
      if (perm !== 'granted') return;

      const snapshot = await readDirectorySnapshot(handle);
      if (snapshotSigRef.current !== null && snapshotSigRef.current !== snapshot.signature) {
        snapshotSigRef.current = snapshot.signature;
        setLocalDevice((prev) => ({
          ...prev,
          folderItemCount: snapshot.itemCount,
          folderTotalSize: snapshot.totalSizeLabel,
          folderIntegrityHash: snapshot.integrityHash,
        }));
        const updatedItem = buildSourceFolderItem(snapshot);
        setSourceItems((prev) => [
          updatedItem,
          ...prev.filter((item) => item.id !== updatedItem.id),
        ]);
        await propagateFolderToPeer(snapshot, 'updated');
      }
    }, 2400);

    return () => window.clearInterval(watcher);
  }, [propagateFolderToPeer]);

  // Device ID & Pairing Handlers
  const handleCopyCode = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(localDevice.deviceId).catch(() => {});
    }
    showToast(t(languageMode, UI_COPY.toasts.codeCopied));
  };

  const handleRegenerateCode = async () => {
    const oldId = localDevice.deviceId;
    const newId = generateUniqueDeviceId();
    saveLocalDeviceId(newId);

    try {
      await fetch('/api/devices/unpair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: oldId }),
      });
    } catch {
      // Ignore
    }

    setPairError(null);
    setLocalDevice((prev) => ({
      ...prev,
      deviceId: newId,
      pairedPeer: null,
      connectionStatus: 'disconnected',
    }));
    showToast(t(languageMode, UI_COPY.toasts.codeRegenerated));
  };

  const handleConnectPairCode = async (rawPeerId: string) => {
    const peerId = rawPeerId.trim().toUpperCase();
    setPairError(null);
    if (!peerId) return;

    if (peerId === localDevice.deviceId) {
      setPairError(t(languageMode, UI_COPY.pairing.selfPairError));
      return;
    }

    try {
      await registerWithRelay(localDevice);
      const res = await fetch('/api/devices/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          myCode: localDevice.deviceId,
          peerCode: peerId,
        }),
      });

      if (!res.ok) {
        setPairError(t(languageMode, UI_COPY.pairing.peerNotFoundError));
        return;
      }

      const data = (await res.json()) as { peer: PeerInfo };
      const nextState: LocalDeviceState = {
        ...localDevice,
        pairedPeer: data.peer,
        connectionStatus: 'connected',
      };
      setLocalDevice(nextState);
      showToast(t(languageMode, UI_COPY.toasts.pairedSuccess));

      if (dirHandleRef.current && nextState.autoSyncEnabled && !nextState.needsPermissionReconnect) {
        const snapshot = await readDirectorySnapshot(dirHandleRef.current);
        await propagateFolderToPeer(snapshot, 'synced', nextState);
      }
    } catch {
      setPairError(t(languageMode, UI_COPY.pairing.peerNotFoundError));
    }
  };

  const handleDisconnectPair = async () => {
    try {
      await fetch('/api/devices/unpair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: localDevice.deviceId }),
      });
    } catch {
      // Ignore
    }
    setLocalDevice((prev) => ({
      ...prev,
      pairedPeer: null,
      connectionStatus: 'disconnected',
    }));
    showToast(t(languageMode, UI_COPY.toasts.unpairedSuccess));
  };

  // Direct-gesture directory selection (no awaits before window.showDirectoryPicker)
  const handleChooseLocalFolder = async (fromSourcePanel = false) => {
    const result = await pickRealLocalDirectory();

    if (!result.handle) {
      if (fromSourcePanel) {
        setLocalFolderError(result.errorReason);
      }
      setLocalDevice((prev) => ({
        ...prev,
        folderError: result.errorReason,
      }));
      return;
    }

    let perm = await queryDirectoryPermission(result.handle, 'readwrite');
    if (perm !== 'granted') {
      perm = await requestDirectoryPermission(result.handle, 'readwrite');
    }
    if (perm !== 'granted') {
      if (fromSourcePanel) {
        setLocalFolderError('permission_denied');
      }
      setLocalDevice((prev) => ({
        ...prev,
        folderError: 'permission_denied',
      }));
      return;
    }

    await saveDirectoryHandleToIdb(result.handle);
    const snapshot = await readDirectorySnapshot(result.handle);
    applyDirectorySnapshotToState(result.handle, snapshot);

    showToast(`${t(languageMode, UI_COPY.toasts.folderSelected)} ${snapshot.folderName}`);
    await propagateFolderToPeer(snapshot, 'synced');
  };

  const handleReconnectSavedFolder = async () => {
    const handle = dirHandleRef.current;
    if (!handle) return;

    const perm = await requestDirectoryPermission(handle, 'readwrite');
    if (perm !== 'granted') {
      setLocalDevice((prev) => ({
        ...prev,
        folderError: 'permission_denied',
      }));
      return;
    }

    const snapshot = await readDirectorySnapshot(handle);
    applyDirectorySnapshotToState(handle, snapshot);
    showToast(`${t(languageMode, UI_COPY.toasts.folderReconnected)} ${snapshot.folderName}`);
    await propagateFolderToPeer(snapshot, 'synced');
  };

  const handleSyncFolderNow = async () => {
    const handle = dirHandleRef.current;
    if (!handle) return;
    const perm = await queryDirectoryPermission(handle, 'readwrite');
    if (perm !== 'granted') {
      setLocalDevice((prev) => ({ ...prev, needsPermissionReconnect: true }));
      return;
    }
    const snapshot = await readDirectorySnapshot(handle);
    await propagateFolderToPeer(snapshot, 'synced');
  };

  const handleToggleAutoSync = () => {
    setLocalDevice((prev) => ({ ...prev, autoSyncEnabled: !prev.autoSyncEnabled }));
  };

  const handleToggleLanguage = () => {
    setLanguageMode((prev) => {
      const next: LanguageMode = prev === 'en' ? 'ml' : 'en';
      if (commandText === UI_COPY.localDevice.defaultCommand[prev]) {
        setCommandText(UI_COPY.localDevice.defaultCommand[next]);
      }
      return next;
    });
  };

  const enqueueTransfer = useCallback((intent: ParsedIntent) => {
    const newJob: TransferJob = {
      id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      intent,
      stage: 'parsing',
      progress: 12,
      startedAt: formatClockNow(),
    };

    setLastIntent(intent);
    setActiveJob((current) => {
      if (!current) return newJob;
      setJobQueue((q) => [...q, newJob]);
      return current;
    });
  }, []);

  // Live relay transition & remote push
  useEffect(() => {
    if (!activeJob) return;

    const isHigh = activeJob.intent.priority === 'high';
    const stepMs = isHigh ? 340 : 480;

    const timer = window.setTimeout(() => {
      setActiveJob((prev) => {
        if (!prev) return null;

        if (prev.stage === 'parsing') {
          return { ...prev, stage: 'packaging', progress: 42 };
        }
        if (prev.stage === 'packaging') {
          return { ...prev, stage: 'relaying', progress: 74 };
        }
        if (prev.stage === 'relaying') {
          return { ...prev, stage: 'delivering', progress: 94 };
        }

        const completedAt = formatClockNow();
        const state = localDeviceRef.current;
        const peerId = state.pairedPeer?.deviceId ?? null;
        const itemCount = prev.intent.matchedItems.length;
        const perItemTimeSaved = Math.max(
          65,
          Math.round(prev.intent.estimatedTimeSavedSeconds / Math.max(1, itemCount))
        );

        const newlyDelivered: ReceivedItem[] = prev.intent.matchedItems.map((m) => ({
          id: `rx-${Date.now()}-${m.id}-${Math.random().toString(36).slice(2, 5)}`,
          sourceId: m.id,
          name: m.name,
          mlName: m.mlName,
          kind: m.kind,
          sizeOrDomain: m.sizeOrDomain,
          formatLabel: m.formatLabel,
          mlFormatLabel: m.mlFormatLabel,
          pathOrUrl:
            m.kind === 'link'
              ? m.pathOrUrl
              : state.pairedPeer?.folderName
                ? `peer://${state.pairedPeer.deviceId}/${state.pairedPeer.folderName}/${m.name}`
                : `delivered://${m.name}`,
          originalSourcePath: m.pathOrUrl,
          integrityHash: m.integrityHash,
          summary: m.summary,
          mlSummary: m.mlSummary,
          folderItemCount: m.folderItemCount,
          folderEntries: m.folderEntries,
          priority: prev.intent.priority,
          receivedAt: completedAt,
          timeSavedSeconds: perItemTimeSaved,
          fromDeviceId: state.deviceId,
          fromCommand: prev.intent.rawCommand,
          isNew: true,
        }));

        // Push unaltered items over the Express relay to Connected Peer if paired
        if (peerId) {
          for (const m of prev.intent.matchedItems) {
            void fetch('/api/sync/push', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                id: `tx-${Date.now()}-${m.id}`,
                kind: m.kind,
                fromDeviceId: state.deviceId,
                toDeviceId: peerId,
                itemName: m.name,
                sourceRef: m.pathOrUrl,
                itemCount: m.folderItemCount ?? 0,
                totalSizeLabel: m.sizeOrDomain,
                integrityHash: m.integrityHash,
                entries: m.folderEntries ?? [],
                action: 'transferred',
                commandUsed: prev.intent.rawCommand,
                priority: prev.intent.priority,
                timeSavedSeconds: perItemTimeSaved,
                syncedAt: completedAt,
              }),
            });
          }
        }

        setReceivedItems((existing) => [
          ...newlyDelivered,
          ...existing.map((e) => ({ ...e, isNew: false })),
        ]);
        if (newlyDelivered[0]) {
          setSelectedOriginalId(newlyDelivered[0].id);
        }

        const durationMs = isHigh ? 1020 : 1440;
        const logEntry: TransferLogEntry = {
          id: `log-${Date.now()}`,
          timestamp: completedAt,
          itemNames: prev.intent.matchedItems.map((m) => m.name),
          mlItemNames: prev.intent.matchedItems.map((m) => m.mlName),
          itemKinds: prev.intent.matchedItems.map((m) => m.kind),
          sourceDeviceId: state.deviceId,
          targetDeviceId: peerId ?? t(languageMode, UI_COPY.connectedPeer.notConnectedLabel),
          priority: prev.intent.priority,
          timeSavedSeconds: prev.intent.estimatedTimeSavedSeconds,
          durationMs,
          commandUsed: prev.intent.rawCommand,
          status: 'Completed',
        };

        setTransferLogs((existing) => [logEntry, ...existing]);
        showToast(
          peerId
            ? `${t(languageMode, UI_COPY.toasts.deliveredPrefix)} ${formatDurationSaved(prev.intent.estimatedTimeSavedSeconds)}`
            : `${t(languageMode, UI_COPY.toasts.deliveredPrefix)} ${formatDurationSaved(prev.intent.estimatedTimeSavedSeconds)}`
        );

        return null;
      });
    }, stepMs);

    return () => window.clearTimeout(timer);
  }, [activeJob, languageMode, showToast]);

  useEffect(() => {
    if (!activeJob && jobQueue.length > 0) {
      const [next, ...rest] = jobQueue;
      setJobQueue(rest);
      setActiveJob(next);
    }
  }, [activeJob, jobQueue]);

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleInterpretAndRoute = (overrideCommand?: string) => {
    const cmd = overrideCommand !== undefined ? overrideCommand : commandText;
    const intent = parseNaturalLanguageCommand(
      cmd,
      overrideCommand !== undefined ? [] : selectedIds,
      customLink,
      sourceItems,
      localDevice.pairedPeer?.deviceId ?? null
    );
    if (intent.matchedItems.length === 0) {
      setLastIntent(intent);
      showToast(t(languageMode, UI_COPY.toasts.nothingToRoute));
      return;
    }
    enqueueTransfer(intent);
  };

  const handleSendSelectedDirectly = () => {
    const intent = parseNaturalLanguageCommand(
      '',
      selectedIds,
      customLink,
      sourceItems,
      localDevice.pairedPeer?.deviceId ?? null
    );
    if (intent.matchedItems.length === 0) {
      showToast(t(languageMode, UI_COPY.toasts.nothingToRoute));
      return;
    }
    enqueueTransfer(intent);
  };

  const handleRouteSelectedFolders = () => {
    const intent = parseNaturalLanguageCommand(
      commandText,
      selectedIds,
      customLink,
      sourceItems,
      localDevice.pairedPeer?.deviceId ?? null
    );
    if (intent.matchedItems.length === 0) {
      showToast(t(languageMode, UI_COPY.toasts.nothingToRoute));
      return;
    }
    enqueueTransfer(intent);
  };

  const handleCopyOriginal = useCallback(
    (item: ReceivedItem) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(item.originalSourcePath).catch(() => {});
      }
      showToast(t(languageMode, UI_COPY.toasts.copiedUrl));
    },
    [languageMode, showToast]
  );

  const handleShareOriginal = useCallback(
    (item: ReceivedItem) => {
      setSelectedOriginalId(item.id);
      const displayName = languageMode === 'ml' ? item.mlName : item.name;
      if (navigator.share) {
        navigator
          .share({
            title: displayName,
            text: `${displayName} — ${item.originalSourcePath}`,
            url: item.originalSourcePath.startsWith('http')
              ? item.originalSourcePath
              : undefined,
          })
          .catch(() => {});
      } else if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(item.originalSourcePath).catch(() => {});
      }
      showToast(`${t(languageMode, UI_COPY.toasts.sharedPrefix)} ${displayName}`);
    },
    [languageMode, showToast]
  );

  const handleDownloadUnmodified = useCallback(
    (item: ReceivedItem) => {
      let contentToSave: string;
      let downloadName: string;
      let mimeType = 'text/plain;charset=utf-8';

      if (item.kind === 'link') {
        downloadName = `${item.name.replace(/[^a-zA-Z0-9._-]+/g, '_')}.url`;
        contentToSave = `[InternetShortcut]\nURL=${item.originalSourcePath}\n`;
      } else {
        downloadName = `${item.name.replace(/[^a-zA-Z0-9._-]+/g, '_')}_folder_archive.json`;
        mimeType = 'application/json;charset=utf-8';
        contentToSave = JSON.stringify(
          {
            folderName: item.name,
            originalSourceReference: item.originalSourcePath,
            destinationReference: item.pathOrUrl,
            format: item.formatLabel ?? item.sizeOrDomain,
            integrityHash: item.integrityHash,
            receivedAt: item.receivedAt,
            itemCount: item.folderItemCount ?? 0,
            entries: item.folderEntries ?? [],
          },
          null,
          2
        );
      }

      const blob = new Blob([contentToSave], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      const displayName = languageMode === 'ml' ? item.mlName : item.name;
      showToast(`${t(languageMode, UI_COPY.toasts.downloadedPrefix)} ${displayName}`);
    },
    [languageMode, showToast]
  );

  const handleResetWorkspace = async () => {
    setActiveJob(null);
    setJobQueue([]);
    setLastIntent(null);
    setSourceItems(INITIAL_SOURCE_ITEMS);
    setSelectedIds([]);
    setCommandText(UI_COPY.localDevice.defaultCommand[languageMode]);
    setCustomLink('');
    setLocalFolderError(null);
    setReceivedItems(INITIAL_RECEIVED_ITEMS);
    setSelectedOriginalId(null);
    setTransferLogs(INITIAL_TRANSFER_LOGS);
    setModalState({ item: null, mode: 'preview' });

    try {
      await fetch('/api/devices/unpair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: localDevice.deviceId }),
      });
    } catch {
      // Ignore
    }

    await clearDirectoryHandleFromIdb();
    dirHandleRef.current = null;
    snapshotSigRef.current = null;
    setSyncEntries([]);
    setPairError(null);
    setLocalDevice((prev) => ({
      ...prev,
      pairedPeer: null,
      connectionStatus: 'disconnected',
      folderName: null,
      folderItemCount: 0,
      folderTotalSize: null,
      folderIntegrityHash: null,
      lastSyncedAt: null,
      folderError: null,
      needsPermissionReconnect: false,
    }));

    showToast(t(languageMode, UI_COPY.toasts.resetDone));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <TopBar
        languageMode={languageMode}
        onToggleLanguage={handleToggleLanguage}
        onResetWorkspace={handleResetWorkspace}
      />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-6 py-8 space-y-8">
        {/* Hero Intro */}
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {t(languageMode, UI_COPY.heroTitle)}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            {t(languageMode, UI_COPY.heroSubtitle)}
          </p>
        </div>

        {/* 3-Column Transfer Studio: This Device -> AI Cloud Relay -> Connected Peer */}
        <div
          id="transfer-studio"
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_320px_minmax(0,1.1fr)] gap-6 items-stretch"
        >
          <LocalDevicePanel
            languageMode={languageMode}
            deviceId={localDevice.deviceId}
            sourceItems={sourceItems}
            selectedIds={selectedIds}
            commandText={commandText}
            customLink={customLink}
            folderPickError={localFolderError}
            onToggleSelect={handleToggleSelect}
            onCommandChange={setCommandText}
            onCustomLinkChange={setCustomLink}
            onSelectRealFolder={() => handleChooseLocalFolder(true)}
            onInterpretAndRoute={handleInterpretAndRoute}
            onSendSelectedDirectly={handleSendSelectedDirectly}
            onCopiedAppUrl={() => showToast(t(languageMode, UI_COPY.toasts.appUrlCopied))}
            pairingSlot={
              <DevicePairingCard
                languageMode={languageMode}
                localDevice={localDevice}
                pairError={pairError}
                onCopyCode={handleCopyCode}
                onRegenerateCode={handleRegenerateCode}
                onConnectPairCode={handleConnectPairCode}
                onDisconnectPair={handleDisconnectPair}
                onChooseLocalFolder={() => handleChooseLocalFolder(false)}
                onReconnectSavedFolder={handleReconnectSavedFolder}
                onToggleAutoSync={handleToggleAutoSync}
                onSyncFolderNow={handleSyncFolderNow}
                onCopiedAppUrl={() => showToast(t(languageMode, UI_COPY.toasts.appUrlCopied))}
              />
            }
          />

          <AiCloudRelayHub
            languageMode={languageMode}
            localDeviceId={localDevice.deviceId}
            peerDeviceId={localDevice.pairedPeer?.deviceId ?? null}
            activeJob={activeJob}
            queuedCount={jobQueue.length}
            lastIntent={lastIntent}
            onRouteFinalOriginalItems={handleRouteSelectedFolders}
          />

          <PeerDevicePanel
            languageMode={languageMode}
            pairedPeer={localDevice.pairedPeer}
            receivedItems={receivedItems}
            transferLogs={transferLogs}
            activeJob={activeJob}
            onInspectOriginal={(item) => {
              setSelectedOriginalId(item.id);
              setModalState({ item, mode: 'preview' });
            }}
            onShareOriginal={handleShareOriginal}
            onDownloadUnmodified={(item) => handleDownloadUnmodified(item)}
          />
        </div>

        {/* Paired Folder Auto-Sync Activity & Status */}
        <SyncActivitySection
          languageMode={languageMode}
          localDevice={localDevice}
          syncEntries={syncEntries}
        />

        {/* Final Original Content & Share Section */}
        <FinalOriginalContentSection
          languageMode={languageMode}
          receivedItems={receivedItems}
          selectedItemId={selectedOriginalId}
          onSelectItem={setSelectedOriginalId}
          onCopyOriginal={handleCopyOriginal}
          onShareOriginal={handleShareOriginal}
          onDownloadUnmodified={handleDownloadUnmodified}
        />

        {/* Transfer Log & Time Saved Table */}
        <TransferLogSection languageMode={languageMode} logs={transferLogs} />
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 px-6 mt-4">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {t(languageMode, UI_COPY.footer.title)} ·{' '}
            {t(languageMode, UI_COPY.footer.tagline)}
          </span>
          <span className="font-mono">
            {localDevice.deviceId} → {t(languageMode, UI_COPY.relay.aiCloudShort)} →{' '}
            {localDevice.pairedPeer?.deviceId ?? t(languageMode, UI_COPY.connectedPeer.notConnectedLabel)}
          </span>
        </div>
      </footer>

      {/* Original Content Inspector Modal */}
      <PreviewModal
        item={modalState.item}
        mode={modalState.mode}
        languageMode={languageMode}
        onClose={() => setModalState({ item: null, mode: 'preview' })}
        onCopyOriginal={handleCopyOriginal}
        onShareOriginal={handleShareOriginal}
        onDownload={handleDownloadUnmodified}
      />

      {/* Non-intrusive Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

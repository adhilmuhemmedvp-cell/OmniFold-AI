export type LanguageMode = 'en' | 'ml';

export type ItemKind = 'folder' | 'link';

export type TransferPriority = 'high' | 'normal' | 'background';

export type RelayStage =
  | 'idle'
  | 'parsing'
  | 'packaging'
  | 'relaying'
  | 'delivering'
  | 'completed';

export interface FolderEntryPayload {
  name: string;
  content: string;
  sizeBytes: number;
}

export interface SourceItem {
  id: string;
  name: string;
  mlName: string;
  kind: ItemKind;
  sizeOrDomain: string;
  formatLabel: string;
  mlFormatLabel: string;
  pathOrUrl: string;
  integrityHash: string;
  summary: string;
  mlSummary: string;
  folderItemCount?: number;
  folderEntries?: FolderEntryPayload[];
  keywords: string[];
}

export interface ReceivedItem {
  id: string;
  sourceId?: string;
  name: string;
  mlName: string;
  kind: ItemKind;
  sizeOrDomain: string;
  formatLabel?: string;
  mlFormatLabel?: string;
  pathOrUrl: string;
  originalSourcePath: string;
  integrityHash: string;
  summary: string;
  mlSummary?: string;
  folderItemCount?: number;
  folderEntries?: FolderEntryPayload[];
  priority: TransferPriority;
  receivedAt: string;
  timeSavedSeconds: number;
  fromDeviceId?: string;
  fromCommand?: string;
  isNew?: boolean;
}

export interface ParsedIntent {
  rawCommand: string;
  matchedItems: {
    id: string;
    name: string;
    mlName: string;
    kind: ItemKind;
    pathOrUrl: string;
    sizeOrDomain: string;
    formatLabel?: string;
    mlFormatLabel?: string;
    integrityHash: string;
    summary: string;
    mlSummary?: string;
    folderItemCount?: number;
    folderEntries?: FolderEntryPayload[];
  }[];
  targetDeviceLabel: string;
  targetDeviceLabelMl: string;
  priority: TransferPriority;
  routingMode: string;
  routingModeMl: string;
  explanation: string;
  explanationMl: string;
  estimatedTimeSavedSeconds: number;
}

export interface TransferJob {
  id: string;
  intent: ParsedIntent;
  stage: RelayStage;
  progress: number;
  startedAt: string;
}

export interface TransferLogEntry {
  id: string;
  timestamp: string;
  itemNames: string[];
  mlItemNames?: string[];
  itemKinds: ItemKind[];
  sourceDeviceId: string;
  targetDeviceId: string;
  priority: TransferPriority;
  timeSavedSeconds: number;
  durationMs: number;
  commandUsed: string;
  status: 'Completed' | 'In Progress';
}

export type PairingConnectionStatus = 'disconnected' | 'connected';

export type DirectoryPickerErrorReason =
  | 'unsupported'
  | 'blocked_iframe'
  | 'permission_denied'
  | 'cancelled';

export interface PeerInfo {
  deviceId: string;
  folderName: string | null;
  folderItemCount: number;
  folderTotalSize: string | null;
}

export interface LocalDeviceState {
  deviceId: string;
  pairedPeer: PeerInfo | null;
  connectionStatus: PairingConnectionStatus;
  folderName: string | null;
  folderItemCount: number;
  folderTotalSize: string | null;
  folderIntegrityHash: string | null;
  autoSyncEnabled: boolean;
  lastSyncedAt: string | null;
  folderError: DirectoryPickerErrorReason | null;
  needsPermissionReconnect: boolean;
}

export interface SyncActivityEntry {
  id: string;
  timestamp: string;
  folderName: string;
  itemCount: number;
  totalSizeLabel: string;
  action: 'synced' | 'updated';
  fromDeviceId: string;
  toDeviceId: string;
  integrityHash: string;
  status: 'Folder Auto-Synced';
}

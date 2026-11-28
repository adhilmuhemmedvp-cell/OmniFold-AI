import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

interface RegisteredDevice {
  deviceId: string;
  folderName: string | null;
  folderItemCount: number;
  folderTotalSize: string | null;
  pairedWith: string | null;
  lastSeen: number;
}

interface SyncedFolderEntryPayload {
  name: string;
  content: string;
  sizeBytes: number;
}

interface PeerRelayPayload {
  id: string;
  kind: 'folder' | 'link';
  fromDeviceId: string;
  toDeviceId: string;
  itemName: string;
  sourceRef: string;
  itemCount: number;
  totalSizeLabel: string;
  integrityHash: string;
  entries: SyncedFolderEntryPayload[];
  action: 'synced' | 'updated' | 'transferred';
  commandUsed?: string;
  priority?: 'high' | 'normal' | 'background';
  timeSavedSeconds?: number;
  syncedAt: string;
  timestampMs: number;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const devices = new Map<string, RegisteredDevice>();
const pendingRelayQueue = new Map<string, PeerRelayPayload[]>();

function pruneStaleDevices() {
  const cutoff = Date.now() - 1000 * 60 * 60 * 4;
  for (const [deviceId, dev] of devices.entries()) {
    if (dev.lastSeen < cutoff) {
      devices.delete(deviceId);
      pendingRelayQueue.delete(deviceId);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, devices: devices.size });
  });

  app.post('/api/devices/register', (req, res) => {
    pruneStaleDevices();
    const body = req.body as {
      code?: string;
      folderName?: string | null;
      folderItemCount?: number;
      folderTotalSize?: string | null;
    };

    const deviceId = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
    if (!deviceId || deviceId.length < 6) {
      res.status(400).json({ error: 'Invalid device ID' });
      return;
    }

    const existing = devices.get(deviceId);
    const updated: RegisteredDevice = {
      deviceId,
      folderName:
        body.folderName === null
          ? null
          : typeof body.folderName === 'string' && body.folderName.trim()
            ? body.folderName.trim()
            : existing?.folderName ?? null,
      folderItemCount:
        typeof body.folderItemCount === 'number'
          ? body.folderItemCount
          : existing?.folderItemCount ?? 0,
      folderTotalSize:
        body.folderTotalSize === null
          ? null
          : typeof body.folderTotalSize === 'string'
            ? body.folderTotalSize
            : existing?.folderTotalSize ?? null,
      pairedWith: existing?.pairedWith ?? null,
      lastSeen: Date.now(),
    };

    devices.set(deviceId, updated);
    if (!pendingRelayQueue.has(deviceId)) {
      pendingRelayQueue.set(deviceId, []);
    }

    res.json({ device: updated });
  });

  app.post('/api/devices/pair', (req, res) => {
    const body = req.body as { myCode?: string; peerCode?: string };
    const myId = typeof body.myCode === 'string' ? body.myCode.trim().toUpperCase() : '';
    const peerId = typeof body.peerCode === 'string' ? body.peerCode.trim().toUpperCase() : '';

    if (!myId || !peerId) {
      res.status(400).json({ error: 'Both device IDs are required' });
      return;
    }

    if (myId === peerId) {
      res.status(400).json({ error: 'Cannot pair a device with its own ID' });
      return;
    }

    const me = devices.get(myId);
    const peer = devices.get(peerId);

    if (!me) {
      res.status(404).json({ error: 'Local device not registered' });
      return;
    }

    if (!peer) {
      res.status(404).json({ error: 'Peer device ID not found. Ensure the peer app is open.' });
      return;
    }

    if (me.pairedWith && me.pairedWith !== peerId) {
      const oldPeer = devices.get(me.pairedWith);
      if (oldPeer && oldPeer.pairedWith === myId) {
        oldPeer.pairedWith = null;
      }
    }
    if (peer.pairedWith && peer.pairedWith !== myId) {
      const oldPeer = devices.get(peer.pairedWith);
      if (oldPeer && oldPeer.pairedWith === peerId) {
        oldPeer.pairedWith = null;
      }
    }

    me.pairedWith = peerId;
    me.lastSeen = Date.now();
    peer.pairedWith = myId;
    peer.lastSeen = Date.now();

    res.json({
      paired: true,
      device: me,
      peer,
    });
  });

  app.post('/api/devices/unpair', (req, res) => {
    const body = req.body as { code?: string };
    const deviceId = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
    const dev = devices.get(deviceId);
    if (dev) {
      if (dev.pairedWith) {
        const peer = devices.get(dev.pairedWith);
        if (peer && peer.pairedWith === deviceId) {
          peer.pairedWith = null;
        }
      }
      dev.pairedWith = null;
      dev.lastSeen = Date.now();
    }
    res.json({ unpaired: true });
  });

  app.get('/api/devices/:code/status', (req, res) => {
    const deviceId = req.params.code.trim().toUpperCase();
    const dev = devices.get(deviceId);
    if (!dev) {
      res.status(404).json({ error: 'Device not registered' });
      return;
    }
    dev.lastSeen = Date.now();

    const peer = dev.pairedWith ? devices.get(dev.pairedWith) ?? null : null;
    const queued = pendingRelayQueue.get(deviceId) ?? [];
    pendingRelayQueue.set(deviceId, []);

    res.json({
      device: dev,
      peer,
      incomingPayloads: queued,
    });
  });

  app.post('/api/sync/push', (req, res) => {
    const body = req.body as Partial<PeerRelayPayload>;
    const fromDeviceId =
      typeof body.fromDeviceId === 'string' ? body.fromDeviceId.trim().toUpperCase() : '';
    const toDeviceId =
      typeof body.toDeviceId === 'string' ? body.toDeviceId.trim().toUpperCase() : '';

    if (!fromDeviceId || !toDeviceId || typeof body.itemName !== 'string') {
      res.status(400).json({ error: 'Missing required relay payload fields' });
      return;
    }

    const fromDev = devices.get(fromDeviceId);
    const toDev = devices.get(toDeviceId);

    if (!fromDev || !toDev || fromDev.pairedWith !== toDeviceId) {
      res.status(409).json({ error: 'Devices are not actively paired' });
      return;
    }

    const payload: PeerRelayPayload = {
      id: typeof body.id === 'string' ? body.id : `relay-${Date.now()}`,
      kind: body.kind === 'link' ? 'link' : 'folder',
      fromDeviceId,
      toDeviceId,
      itemName: body.itemName,
      sourceRef: typeof body.sourceRef === 'string' ? body.sourceRef : body.itemName,
      itemCount: typeof body.itemCount === 'number' ? body.itemCount : 0,
      totalSizeLabel: typeof body.totalSizeLabel === 'string' ? body.totalSizeLabel : '0 B',
      integrityHash: typeof body.integrityHash === 'string' ? body.integrityHash : 'sha256:verified',
      entries: Array.isArray(body.entries) ? body.entries : [],
      action:
        body.action === 'updated'
          ? 'updated'
          : body.action === 'transferred'
            ? 'transferred'
            : 'synced',
      commandUsed: typeof body.commandUsed === 'string' ? body.commandUsed : undefined,
      priority:
        body.priority === 'high' || body.priority === 'background' ? body.priority : 'normal',
      timeSavedSeconds: typeof body.timeSavedSeconds === 'number' ? body.timeSavedSeconds : 180,
      syncedAt:
        typeof body.syncedAt === 'string'
          ? body.syncedAt
          : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      timestampMs: Date.now(),
    };

    const targetQueue = pendingRelayQueue.get(toDeviceId) ?? [];
    targetQueue.push(payload);
    pendingRelayQueue.set(toDeviceId, targetQueue);

    res.json({ queued: true, payload });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`AI Folder & Link Transfer server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

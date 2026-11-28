import { ParsedIntent, SourceItem, TransferPriority } from '../types/transfer';

function extractUrlsOrPaths(text: string): string[] {
  const matches: string[] = [];
  const urlRegex = /(https?:\/\/[^\s,]+|\/\/[a-zA-Z0-9.-]+\/[^\s,]+)/g;
  let match: RegExpExecArray | null;
  while ((match = urlRegex.exec(text)) !== null) {
    matches.push(match[1]);
  }
  return matches;
}

function deriveNameFromUrl(url: string): string {
  try {
    if (url.startsWith('//')) {
      const parts = url.split('/').filter(Boolean);
      return `Shared Folder (${parts[parts.length - 1] || parts[0]})`;
    }
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const tail = segments[segments.length - 1] || parsed.hostname;
    return `${parsed.hostname.replace(/^www\./, '')} · ${decodeURIComponent(tail).slice(0, 28)}`;
  } catch {
    return url.slice(0, 32);
  }
}

function deriveDomainFromUrl(url: string): string {
  if (url.startsWith('//')) {
    const parts = url.split('/').filter(Boolean);
    return parts[0] || 'network-share';
  }
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'shared-link';
  }
}

function detectPriority(lower: string): TransferPriority {
  if (
    /\b(urgent|urgently|high|asap|immediately|now|critical|priority)\b/.test(lower) ||
    lower.includes('അടിയന്തര') ||
    lower.includes('ഉടൻ') ||
    lower.includes('വേഗം')
  ) {
    return 'high';
  }
  if (
    /\b(low|background|later|whenever|quiet|silent)\b/.test(lower) ||
    lower.includes('പതുക്കെ')
  ) {
    return 'background';
  }
  return 'normal';
}

function resolveTargetDevice(targetPeerId: string | null): { en: string; ml: string } {
  if (targetPeerId) {
    return {
      en: `Connected Peer (Peer ID: ${targetPeerId})`,
      ml: `ബന്ധിപ്പിച്ച പെയർ (പെയർ ID: ${targetPeerId})`,
    };
  }
  return {
    en: 'Paired Peer (Not Connected)',
    ml: 'പെയർ ചെയ്ത ഉപകരണം (ബന്ധിപ്പിച്ചിട്ടില്ല)',
  };
}

export function parseNaturalLanguageCommand(
  commandText: string,
  selectedItemIds: string[],
  customLinkInput: string,
  sourceCatalog: SourceItem[],
  targetPeerId: string | null = null
): ParsedIntent {
  const trimmedCommand = commandText.trim();
  const lower = trimmedCommand.toLowerCase();

  const matchedMap = new Map<string, ParsedIntent['matchedItems'][number]>();

  // 1. Match genuinely selected/session folders or links mentioned in command
  if (trimmedCommand.length > 0) {
    for (const item of sourceCatalog) {
      const nameLower = item.name.toLowerCase();
      const keywordHit = item.keywords.some((kw) => lower.includes(kw.toLowerCase()));
      const exactNameHit = lower.includes(nameLower);
      const genericSelectedFolder =
        item.kind === 'folder' &&
        (lower.includes('selected folder') ||
          lower.includes('chosen folder') ||
          lower.includes('തിരഞ്ഞെടുത്ത ഫോൾഡർ'));

      if (exactNameHit || keywordHit || genericSelectedFolder) {
        matchedMap.set(item.id, {
          id: item.id,
          name: item.name,
          mlName: item.mlName,
          kind: item.kind,
          pathOrUrl: item.pathOrUrl,
          sizeOrDomain: item.sizeOrDomain,
          formatLabel: item.formatLabel,
          mlFormatLabel: item.mlFormatLabel,
          integrityHash: item.integrityHash,
          summary: item.summary,
          mlSummary: item.mlSummary,
          folderItemCount: item.folderItemCount,
          folderEntries: item.folderEntries,
        });
      }
    }
  }

  // 2. Include manually checked folders/links from This Device panel
  for (const id of selectedItemIds) {
    const found = sourceCatalog.find((item) => item.id === id);
    if (found && !matchedMap.has(found.id)) {
      matchedMap.set(found.id, {
        id: found.id,
        name: found.name,
        mlName: found.mlName,
        kind: found.kind,
        pathOrUrl: found.pathOrUrl,
        sizeOrDomain: found.sizeOrDomain,
        formatLabel: found.formatLabel,
        mlFormatLabel: found.mlFormatLabel,
        integrityHash: found.integrityHash,
        summary: found.summary,
        mlSummary: found.mlSummary,
        folderItemCount: found.folderItemCount,
        folderEntries: found.folderEntries,
      });
    }
  }

  // 3. Extract explicit URLs or network folder paths from command or link input
  const urlsInCommand = extractUrlsOrPaths(trimmedCommand);
  const trimmedCustomLink = customLinkInput.trim();
  const allUrls = Array.from(
    new Set([
      ...urlsInCommand,
      ...(trimmedCustomLink ? [trimmedCustomLink] : []),
    ])
  );

  for (const url of allUrls) {
    const alreadyCatalog = Array.from(matchedMap.values()).some(
      (m) => m.pathOrUrl.toLowerCase() === url.toLowerCase()
    );
    if (!alreadyCatalog) {
      const isNetworkPath = url.startsWith('//') || url.startsWith('/') || url.includes(':\\');
      matchedMap.set(`custom-${url}`, {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: deriveNameFromUrl(url),
        mlName: isNetworkPath ? 'ഷെയർഡ് നെറ്റ്‌വർക്ക് ഫോൾഡർ' : 'ഷെയർഡ് വെബ് ലിങ്ക്',
        kind: isNetworkPath ? 'folder' : 'link',
        pathOrUrl: url,
        sizeOrDomain: deriveDomainFromUrl(url),
        formatLabel: isNetworkPath
          ? 'Exact UNC / Network Folder Path (Unmodified)'
          : 'Exact HTTPS Workspace URL (Unmodified)',
        mlFormatLabel: isNetworkPath
          ? 'കൃത്യമായ നെറ്റ്‌വർക്ക് ഫോൾഡർ പാത്ത് (മാറ്റമില്ലാത്തത്)'
          : 'കൃത്യമായ HTTPS ലിങ്ക് (മാറ്റമില്ലാത്തത്)',
        integrityHash: `exact:${Math.abs(url.split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)).toString(16).padStart(8, '0')}`,
        summary: isNetworkPath
          ? 'Original office network folder path routed without altering structure.'
          : 'Original live URL transferred verbatim to Connected Peer.',
        mlSummary: isNetworkPath
          ? 'ഓഫീസ് നെറ്റ്‌വർക്ക് ഫോൾഡർ പാത്ത് മാറ്റമില്ലാതെ കൈമാറി.'
          : 'യഥാർത്ഥ ലിങ്ക് മാറ്റമില്ലാതെ Connected Peer-ലേക്ക് കൈമാറി.',
      });
    }
  }

  const matchedItems = Array.from(matchedMap.values());
  const priority = detectPriority(lower);
  const target = resolveTargetDevice(targetPeerId);

  const folderCount = matchedItems.filter((i) => i.kind === 'folder').length;
  const linkCount = matchedItems.filter((i) => i.kind === 'link').length;

  const estimatedTimeSavedSeconds =
    folderCount * 210 + linkCount * 95 + (priority === 'high' ? 35 : 0);

  const itemListText = matchedItems.map((i) => i.name).join(' + ');
  const itemListMl = matchedItems.map((i) => i.mlName).join(' + ');

  const routingMode =
    priority === 'high'
      ? 'Express Zero-Interruption Tunnel'
      : 'Background Cloud Sync';
  const routingModeMl =
    priority === 'high'
      ? 'തടസ്സമില്ലാത്ത അതിവേഗ ക്ലൗഡ് റൂട്ട്'
      : 'തടസ്സമില്ലാത്ത പശ്ചാത്തല ക്ലൗഡ് സിങ്ക്';

  return {
    rawCommand:
      trimmedCommand ||
      (itemListText ? `Send ${itemListText} to ${target.en}` : ''),
    matchedItems,
    targetDeviceLabel: target.en,
    targetDeviceLabelMl: target.ml,
    priority,
    routingMode,
    routingModeMl,
    explanation:
      matchedItems.length > 0
        ? `Parsed ${matchedItems.length} item${matchedItems.length > 1 ? 's' : ''} (${itemListText}) for ${target.en} · Priority: ${priority.toUpperCase()}`
        : 'No real folder selected or link provided yet.',
    explanationMl:
      matchedItems.length > 0
        ? `${matchedItems.length} ഇനങ്ങൾ (${itemListMl}) ${target.ml}-ലേക്ക് അയക്കാൻ തയ്യാറാക്കി`
        : 'യഥാർത്ഥ ഫോൾഡറോ ലിങ്കോ ഇതുവരെ തിരഞ്ഞെടുത്തിട്ടില്ല.',
    estimatedTimeSavedSeconds,
  };
}

export function formatDurationSaved(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

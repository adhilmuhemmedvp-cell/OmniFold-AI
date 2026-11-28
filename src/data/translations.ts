import { DirectoryPickerErrorReason, LanguageMode } from '../types/transfer';

export type BilingualText = {
  en: string;
  ml: string;
};

export function t(mode: LanguageMode, text: BilingualText): string {
  return mode === 'ml' ? text.ml : text.en;
}

export function getDirectoryErrorMessage(
  mode: LanguageMode,
  reason: DirectoryPickerErrorReason
): string {
  const messages: Record<DirectoryPickerErrorReason, BilingualText> = {
    cancelled: {
      en: 'Folder selection was cancelled. No folder was added.',
      ml: 'ഫോൾഡർ തിരഞ്ഞെടുക്കൽ റദ്ദാക്കി. ഫോൾഡറൊന്നും ചേർത്തില്ല.',
    },
    blocked_iframe: {
      en: 'Directory picker is blocked by browser SecurityError inside an embedded preview iframe. Open this app in a full browser tab to grant real local folder access.',
      ml: 'എംബഡഡ് പ്രിവ്യൂ ഫ്രെയിമിനുള്ളിൽ ബ്രൗസർ SecurityError കാരണം ഫോൾഡർ പിക്കർ തടഞ്ഞിരിക്കുന്നു. യഥാർത്ഥ ലോക്കൽ ഫോൾഡർ തിരഞ്ഞെടുക്കാൻ ആപ്പ് ഒരു പൂർണ്ണ ബ്രൗസർ ടാബിൽ തുറക്കുക.',
    },
    permission_denied: {
      en: 'Read/write permission was denied for the chosen directory. No folder was added.',
      ml: 'തിരഞ്ഞെടുത്ത ഫോൾഡറിന് അനുമതി ലഭിച്ചില്ല. ഫോൾഡറൊന്നും ചേർത്തില്ല.',
    },
    unsupported: {
      en: 'This browser does not support showDirectoryPicker(). Please use a Chromium-based desktop browser (Chrome or Edge) in a top-level tab.',
      ml: 'ഈ ബ്രൗസർ showDirectoryPicker() പിന്തുണയ്ക്കുന്നില്ല. Chrome അല്ലെങ്കിൽ Edge ഉപയോഗിച്ച് ഒരു പൂർണ്ണ ടാബിൽ തുറക്കുക.',
    },
  };
  return t(mode, messages[reason]);
}

export const UI_COPY = {
  brandTitle: {
    en: 'AI Folder & Link Transfer',
    ml: 'AI ഫോൾഡർ & ലിങ്ക് കൈമാറ്റം',
  },
  nav: {
    studio: { en: 'Transfer Studio', ml: 'ട്രാൻസ്ഫർ സ്റ്റുഡിയോ' },
    relay: { en: 'AI Relay', ml: 'AI റിലേ' },
    log: { en: 'Transfer Log', ml: 'കൈമാറ്റ രേഖകൾ' },
    finalContent: { en: 'Final Original Content', ml: 'അന്തിമ യഥാർത്ഥ ഉള്ളടക്കം' },
  },
  languageToggle: {
    switchToMl: 'മലയാളം',
    switchToEn: 'English',
    ariaLabel: {
      en: 'Switch language to Malayalam',
      ml: 'ഭാഷ ഇംഗ്ലീഷിലേക്ക് മാറ്റുക',
    },
  },
  resetWorkspace: {
    en: 'Reset Workspace',
    ml: 'വർക്ക്‌സ്‌പേസ് പുനഃസജ്ജമാക്കുക',
  },
  heroTitle: {
    en: 'Zero-Friction Office Folder & Link Handoff',
    ml: 'ഓഫീസുകളിലെ തടസ്സരഹിത ഫോൾഡർ & ലിങ്ക് കൈമാറ്റം',
  },
  heroSubtitle: {
    en: 'Pair two live browser/device instances using their unique Device IDs, select a real local folder via showDirectoryPicker(), and auto-sync or route folders and links through AI Cloud Relay without altering their original form.',
    ml: 'രണ്ട് ഉപകരണങ്ങൾ തനതായ Device ID ഉപയോഗിച്ച് പെയർ ചെയ്യുക, showDirectoryPicker() വഴി യഥാർത്ഥ ലോക്കൽ ഫോൾഡർ തിരഞ്ഞെടുക്കുക, മാറ്റമില്ലാതെ ഫോൾഡറുകളും ലിങ്കുകളും AI ക്ലൗഡ് വഴി കൈമാറുക.',
  },
  localDevice: {
    title: { en: 'This Device', ml: 'ഈ ഉപകരണം' },
    yourIdLabel: { en: 'Your ID', ml: 'നിങ്ങളുടെ ID' },
    subtitle: {
      en: 'Local device · Real folders & AI commands',
      ml: 'ലോക്കൽ ഉപകരണം · യഥാർത്ഥ ഫോൾഡറുകളും AI നിർദ്ദേശങ്ങളും',
    },
    selectedCount: { en: 'selected', ml: 'തിരഞ്ഞെടുത്തത്' },
    commandLabel: { en: 'Natural-Language AI Command', ml: 'സ്വാഭാവിക ഭാഷയിലുള്ള AI നിർദ്ദേശം' },
    commandPlaceholder: {
      en: 'e.g., Move selected folder and https://figma.com/... to Connected Peer...',
      ml: 'ഉദാ: തിരഞ്ഞെടുത്ത ഫോൾഡറും ലിങ്കും Connected Peer-ലേക്ക് അയക്കുക...',
    },
    interpretBtn: { en: 'Interpret & Route via AI', ml: 'AI വഴി കൈമാറുക' },
    clearText: { en: 'Clear text', ml: 'മായ്ക്കുക' },
    quickPrompts: { en: 'Quick command presets', ml: 'മാതൃകാ നിർദ്ദേശങ്ങൾ' },
    foldersHeading: { en: 'Selected Real Folders', ml: 'തിരഞ്ഞെടുത്ത യഥാർത്ഥ ഫോൾഡറുകൾ' },
    selectRealFolderBtn: { en: 'Select Folder', ml: 'ഫോൾഡർ തിരഞ്ഞെടുക്കുക' },
    emptyFoldersMessage: {
      en: 'No real folder selected in this session yet. Click "Select Folder" to choose a directory on this device, or add a shared link below.',
      ml: 'ഈ സെഷനിൽ യഥാർത്ഥ ഫോൾഡറുകളൊന്നും തിരഞ്ഞെടുത്തിട്ടില്ല. ഫോൾഡർ തിരഞ്ഞെടുക്കാൻ "ഫോൾഡർ തിരഞ്ഞെടുക്കുക" ക്ലിക്ക് ചെയ്യുക.',
    },
    linkLabel: { en: 'Or enter an original shared link / network path', ml: 'അല്ലെങ്കിൽ യഥാർത്ഥ ഷെയർഡ് ലിങ്ക് / നെറ്റ്‌വർക്ക് പാത്ത് നൽകുക' },
    linkPlaceholder: {
      en: 'https://figma.com/file/... or //nas-office/shared/...',
      ml: 'https://figma.com/file/... അല്ലെങ്കിൽ //nas-office/shared/...',
    },
    sendSelectedBtn: {
      en: 'Send Original Folders & Links to Connected Peer',
      ml: 'യഥാർത്ഥ ഫോൾഡറുകളും ലിങ്കുകളും Connected Peer-ലേക്ക് അയക്കുക',
    },
    defaultCommand: {
      en: 'Move selected folder to Connected Peer',
      ml: 'തിരഞ്ഞെടുത്ത ഫോൾഡർ Connected Peer-ലേക്ക് മാറ്റുക',
    },
  },
  relay: {
    title: { en: 'AI Cloud Relay', ml: 'AI ക്ലൗഡ് റിലേ' },
    subtitle: { en: 'Live intent parsing & peer routing', ml: 'തത്സമയ AI വിശകലനവും പെയർ കൈമാറ്റവും' },
    liveRouting: { en: 'Live Cloud Routing', ml: 'തത്സമയ ക്ലൗഡ് റൂട്ടിംഗ്' },
    lastDelivered: { en: 'Last Transfer Delivered', ml: 'അവസാന കൈമാറ്റം പൂർത്തിയായി' },
    relayReady: { en: 'Relay Ready', ml: 'കൈമാറ്റത്തിന് സജ്ജം' },
    aiCloudShort: { en: 'AI Cloud', ml: 'AI ക്ലൗഡ്' },
    peerShortUnpaired: { en: 'Peer', ml: 'പെയർ' },
    stageDone: { en: 'Done', ml: 'പൂർത്തിയായി' },
    stageActive: { en: 'Active', ml: 'സജീവം' },
    stageWait: { en: 'Wait', ml: 'കാത്തിരിപ്പ്' },
    queuedStatus: {
      en: 'queued in background · Workflow uninterrupted',
      ml: 'പശ്ചാത്തലത്തിൽ ക്യൂവിലുണ്ട് · ജോലിക്ക് തടസ്സമില്ല',
    },
    understoodHeading: { en: 'AI Assistant Interpretation', ml: 'AI അസിസ്റ്റന്റ് മനസ്സിലാക്കിയത്' },
    itemDetected: { en: 'Detected Folders & Links', ml: 'തിരിച്ചറിഞ്ഞ ഫോൾഡറുകളും ലിങ്കുകളും' },
    targetDevice: { en: 'Target Device', ml: 'ലക്ഷ്യ ഉപകരണം' },
    priority: { en: 'Priority', ml: 'മുൻഗണന' },
    routingMode: { en: 'Routing Mode', ml: 'കൈമാറ്റ രീതി' },
    estSaved: { en: 'Est. saved', ml: 'ലാഭിക്കുന്ന സമയം' },
    idleHint: {
      en: 'Select a real folder via showDirectoryPicker() or enter a shared link on This Device to route it through the AI Cloud Relay.',
      ml: 'AI ക്ലൗഡ് റിലേ വഴി കൈമാറാൻ ഈ ഉപകരണത്തിൽ ഒരു യഥാർത്ഥ ഫോൾഡർ തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ ലിങ്ക് നൽകുക.',
    },
    routeOriginalBtn: { en: 'Route Selected Folders & Links', ml: 'തിരഞ്ഞെടുത്തവ കൈമാറുക' },
    priorities: {
      high: { en: 'High Priority', ml: 'അടിയന്തര മുൻഗണന' },
      normal: { en: 'Normal', ml: 'സാധാരണ' },
      background: { en: 'Background', ml: 'പശ്ചാത്തല കൈമാറ്റം' },
    },
    kinds: {
      folder: { en: 'Folder', ml: 'ഫോൾഡർ' },
      link: { en: 'Link', ml: 'ലിങ്ക്' },
    },
  },
  connectedPeer: {
    titleConnected: { en: 'Connected Peer', ml: 'ബന്ധിപ്പിച്ച പെയർ' },
    titleDisconnected: { en: 'Connected Peer', ml: 'പെയർ ഉപകരണം' },
    peerIdLabel: { en: 'Peer ID', ml: 'പെയർ ID' },
    notConnectedLabel: { en: 'Not Connected', ml: 'ബന്ധിപ്പിച്ചിട്ടില്ല' },
    subtitleConnected: {
      en: 'Live peer paired · Unaltered folders & links',
      ml: 'തത്സമയ പെയർ ബന്ധിപ്പിച്ചു · മാറ്റമില്ലാത്ത ഫോൾഡറുകളും ലിങ്കുകളും',
    },
    subtitleDisconnected: {
      en: 'Pair a peer code to exchange synced folders & links',
      ml: 'ഫോൾഡറുകളും ലിങ്കുകളും കൈമാറാൻ ഒരു പെയർ കോഡ് ബന്ധിപ്പിക്കുക',
    },
    peerFolderLabel: { en: 'Peer Active Folder', ml: 'പെയർ ഫോൾഡർ' },
    peerNoFolderLabel: { en: 'No folder selected on peer yet', ml: 'പെയറിൽ ഫോൾഡർ തിരഞ്ഞെടുത്തിട്ടില്ല' },
    itemsLabel: { en: 'items', ml: 'ഇനങ്ങൾ' },
    filters: {
      all: { en: 'All', ml: 'എല്ലാം' },
      folder: { en: 'Folders', ml: 'ഫോൾഡറുകൾ' },
      link: { en: 'Links', ml: 'ലിങ്കുകൾ' },
    },
    stats: {
      totalTimeSaved: { en: 'Total Time Saved', ml: 'ആകെ ലാഭിച്ച സമയം' },
      transferHistoryLog: { en: 'Transfer History Log', ml: 'കൈമാറ്റ ചരിത്ര രേഖ' },
      bandwidthOptimization: { en: 'Bandwidth Optimization', ml: 'ബാൻഡ്‌വിഡ്ത്ത് ലാഭം' },
      entriesLabel: { en: 'verified runs', ml: 'കൈമാറ്റങ്ങൾ' },
      deltaNote: { en: 'AI delta & link routing', ml: 'AI ഡെൽറ്റ & ലിങ്ക് റൂട്ടിംഗ്' },
      viewFullLog: { en: 'View log', ml: 'രേഖകൾ കാണുക' },
    },
    incomingPrefix: { en: 'Incoming', ml: 'വന്നുകൊണ്ടിരിക്കുന്നു' },
    incomingSub: {
      en: 'Receiving unaltered original payload silently in background',
      ml: 'മാറ്റമില്ലാത്ത യഥാർത്ഥ ഉള്ളടക്കം പശ്ചാത്തലത്തിൽ സ്വീകരിക്കുന്നു',
    },
    emptyTitle: { en: 'No folders or links received from peer yet', ml: 'പെയറിൽ നിന്ന് ഫോൾഡറുകളോ ലിങ്കുകളോ ഇതുവരെ ലഭിച്ചിട്ടില്ല' },
    emptySub: {
      en: 'Open this app on a second browser/device, copy its Peer ID, pair it on This Device, and select real folders to auto-sync.',
      ml: 'മറ്റൊരു ബ്രൗസറിലോ ഉപകരണത്തിലോ ആപ്പ് തുറന്ന് അതിന്റെ ID ഇവിടെ പെയർ ചെയ്യുക.',
    },
    justArrived: { en: 'Arrived intact', ml: 'മാറ്റമില്ലാതെ എത്തി' },
    savedPrefix: { en: 'Saved', ml: 'ലാഭിച്ചത്' },
    inspectOriginalBtn: { en: 'Inspect Original', ml: 'യഥാർത്ഥം കാണുക' },
    downloadBtn: { en: 'Save Unmodified', ml: 'മാറ്റമില്ലാതെ സേവ്' },
    shareBtn: { en: 'Share', ml: 'പങ്കിടുക' },
  },
  finalOriginal: {
    title: { en: 'Final Original Content & Share', ml: 'അന്തിമ യഥാർത്ഥ ഉള്ളടക്കവും പങ്കിടലും' },
    subtitle: {
      en: 'Displays and shares exact folders and links exchanged with the Connected Peer in their unaltered original form.',
      ml: 'പെയർ ചെയ്ത ഉപകരണവുമായി കൈമാറിയ കൃത്യമായ ഫോൾഡറുകളും ലിങ്കുകളും അവയുടെ മാറ്റമില്ലാത്ത യഥാർത്ഥ രൂപത്തിൽ കാണാനും പങ്കിടാനും.',
    },
    selectorHeading: { en: 'Delivered Original Items', ml: 'ലഭിച്ച യഥാർത്ഥ ഇനങ്ങൾ' },
    exactNameLabel: { en: 'Exact Original Name', ml: 'കൃത്യമായ യഥാർത്ഥ പേര്' },
    sourceRefLabel: { en: 'Original Source Reference / Link', ml: 'യഥാർത്ഥ ഉറവിട പാത്ത് / ലിങ്ക്' },
    formatIndicatorLabel: { en: 'Unmodified Format & Summary', ml: 'മാറ്റമില്ലാത്ത ഫോർമാറ്റും സംഗ്രഹവും' },
    integrityLabel: { en: 'Integrity & Original-Form Status', ml: 'സമഗ്രതയും യഥാർത്ഥ രൂപ സ്ഥിതിയും' },
    integrityVerified: {
      en: 'Original Form Verified · Unaltered Match',
      ml: 'യഥാർത്ഥ രൂപം പരിശോധിച്ചുറപ്പിച്ചു · മാറ്റമില്ലാത്ത പകർപ്പ്',
    },
    originalContentsLabel: { en: 'Original Folder / Link Details', ml: 'യഥാർത്ഥ ഫോൾഡർ / ലിങ്ക് വിവരങ്ങൾ' },
    copyOriginalBtn: { en: 'Copy Original Link', ml: 'യഥാർത്ഥ ലിങ്ക് പകർത്തുക' },
    shareOriginalBtn: { en: 'Share Original Item', ml: 'യഥാർത്ഥ ഇനം പങ്കിടുക' },
    downloadUnmodifiedBtn: { en: 'Download Unmodified', ml: 'മാറ്റമില്ലാതെ ഡൗൺലോഡ്' },
    copiedLabel: { en: 'Copied', ml: 'പകർത്തി' },
    sharedLabel: { en: 'Ready to Share', ml: 'പങ്കിടാൻ സജ്ജം' },
    emptyMessage: {
      en: 'Pair with another device and auto-sync or route a genuinely selected folder or link to inspect and share its unaltered final form here.',
      ml: 'യഥാർത്ഥ രൂപം പരിശോധിക്കാനും പങ്കിടാനും മറ്റൊരു ഉപകരണവുമായി പെയർ ചെയ്ത് ഒരു ഫോൾഡറോ ലിങ്കോ കൈമാറുക.',
    },
  },
  modal: {
    openedHeader: { en: 'Final Original Item on Connected Peer', ml: 'ബന്ധിപ്പിച്ച പെയറിലെ അന്തിമ യഥാർത്ഥ ഇനം' },
    previewHeader: { en: 'Original Content Inspector', ml: 'യഥാർത്ഥ ഉള്ളടക്ക പരിശോധന' },
    receivedPrefix: { en: 'Received', ml: 'ലഭിച്ചത്' },
    syncedStatus: { en: 'Original Form Intact', ml: 'യഥാർത്ഥ രൂപം മാറ്റമില്ല' },
    resolvedUrl: { en: 'Original Exact URL', ml: 'യഥാർത്ഥ കൃത്യമായ URL' },
    targetPath: { en: 'Original Folder Reference', ml: 'യഥാർത്ഥ ഫോൾഡർ റഫറൻസ്' },
    copy: { en: 'Copy Original Link', ml: 'യഥാർത്ഥ ലിങ്ക് പകർത്തുക' },
    copied: { en: 'Copied', ml: 'പകർത്തി' },
    folderSummaryTitle: { en: 'Unmodified Directory Preserved', ml: 'മാറ്റമില്ലാത്ത ഫോൾഡർ സംരക്ഷിച്ചു' },
    linkIntactTitle: { en: 'Exact Original Link Preserved', ml: 'കൃത്യമായ യഥാർത്ഥ ലിങ്ക് സംരക്ഷിച്ചു' },
    folderHelpText: {
      en: 'The original folder structure and directory name were preserved without modification.',
      ml: 'യഥാർത്ഥ ഫോൾഡറിന്റെ പേരും ഘടനയും മാറ്റമില്ലാതെ സംരക്ഷിച്ചു.',
    },
    linkHelpText: {
      en: 'Original URL, workspace target, and access context arrived unaltered.',
      ml: 'യഥാർത്ഥ URL-ഉം വർക്ക്‌സ്‌പേസ് ലക്ഷ്യവും മാറ്റമില്ലാതെ എത്തി.',
    },
    viaPrefix: { en: 'Via', ml: 'നിർദ്ദേശം' },
    directRelay: { en: 'Direct Relay', ml: 'നേരിട്ടുള്ള കൈമാറ്റം' },
    shareItem: { en: 'Share Original Item', ml: 'യഥാർത്ഥ ഇനം പങ്കിടുക' },
    downloadPackage: { en: 'Download Unmodified', ml: 'മാറ്റമില്ലാതെ ഡൗൺലോഡ്' },
    done: { en: 'Done', ml: 'അടയ്ക്കുക' },
  },
  logSection: {
    title: { en: 'Transfer Log & Office Time Saved', ml: 'കൈമാറ്റ രേഖകളും ലാഭിച്ച സമയവും' },
    subtitle: {
      en: 'Every folder and link transfer bypasses USB drives, email attachment caps, and chat thread hunting.',
      ml: 'USB ഡ്രൈവുകളും ഇമെയിൽ പരിധികളും ഒഴിവാക്കി ഓഫീസ് സമയം ലാഭിക്കുന്നു.',
    },
    completedTransfers: { en: 'Completed Transfers', ml: 'പൂർത്തിയായ കൈമാറ്റങ്ങൾ' },
    totalTimeSaved: { en: 'Total Office Time Saved', ml: 'ആകെ ലാഭിച്ച ഓഫീസ് സമയം' },
    avgHandoff: { en: 'Avg. Cloud Handoff', ml: 'ശരാശരി കൈമാറ്റ വേഗത' },
    colTime: { en: 'Time', ml: 'സമയം' },
    colItems: { en: 'Transferred Folders & Links', ml: 'കൈമാറിയ ഫോൾഡറുകളും ലിങ്കുകളും' },
    colRoute: { en: 'Device Route', ml: 'ഉപകരണ റൂട്ട്' },
    colPriority: { en: 'Priority', ml: 'മുൻഗണന' },
    colTimeSaved: { en: 'Time Saved', ml: 'ലാഭിച്ച സമയം' },
    colOperation: { en: 'Operation', ml: 'പ്രവർത്തന സ്ഥിതി' },
    smoothOp: { en: 'Smooth · Original intact', ml: 'തടസ്സമില്ല · യഥാർത്ഥ രൂപം' },
    emptyLog: {
      en: 'No transfers logged in this session yet.',
      ml: 'ഈ സെഷനിൽ കൈമാറ്റങ്ങളൊന്നും ഇതുവരെ രേഖപ്പെടുത്തിയിട്ടില്ല.',
    },
  },
  footer: {
    title: { en: 'AI Folder & Link Transfer', ml: 'AI ഫോൾഡർ & ലിങ്ക് കൈമാറ്റം' },
    tagline: {
      en: 'Dynamic Two-Device Folder Sync & Link Relay',
      ml: 'രണ്ട് ഉപകരണങ്ങൾ തമ്മിലുള്ള ഫോൾഡർ സിങ്കും ലിങ്ക് റിലേയും',
    },
    flow: { en: 'This Device → AI Cloud Relay → Connected Peer', ml: 'ഈ ഉപകരണം → AI ക്ലൗഡ് റിലേ → ബന്ധിപ്പിച്ച പെയർ' },
  },
  toasts: {
    deliveredPrefix: { en: 'Original item routed · Saved', ml: 'യഥാർത്ഥ ഇനം കൈമാറി · ലാഭിച്ച സമയം' },
    downloadedPrefix: { en: 'Saved unmodified:', ml: 'മാറ്റമില്ലാതെ സേവ് ചെയ്തു:' },
    sharedPrefix: { en: 'Original item shared & link copied:', ml: 'യഥാർത്ഥ ഇനം പങ്കിട്ടു · ലിങ്ക് പകർത്തി:' },
    resetDone: {
      en: 'Workspace reset to initial state',
      ml: 'വർക്ക്‌സ്‌പേസ് പ്രാരംഭ നിലയിലേക്ക് പുനഃസജ്ജമാക്കി',
    },
    copiedUrl: {
      en: 'Original link/path copied to clipboard',
      ml: 'യഥാർത്ഥ ലിങ്ക്/പാത്ത് ക്ലിപ്പ്ബോർഡിലേക്ക് പകർത്തി',
    },
    appUrlCopied: {
      en: 'App URL copied. Open it in a new Chrome or Edge browser tab.',
      ml: 'ആപ്പ് URL പകർത്തി. Chrome അല്ലെങ്കിൽ Edge-ൽ പുതിയ ടാബിൽ തുറക്കുക.',
    },
    folderSelected: {
      en: 'Real local folder connected:',
      ml: 'യഥാർത്ഥ ലോക്കൽ ഫോൾഡർ ബന്ധിപ്പിച്ചു:',
    },
    folderReconnected: {
      en: 'Saved folder permission restored:',
      ml: 'സേവ് ചെയ്ത ഫോൾഡറിന്റെ അനുമതി പുനഃസ്ഥാപിച്ചു:',
    },
    codeCopied: {
      en: 'Device ID copied to clipboard',
      ml: 'ഉപകരണ ID ക്ലിപ്പ്ബോർഡിലേക്ക് പകർത്തി',
    },
    codeRegenerated: {
      en: 'New unique Device ID generated',
      ml: 'പുതിയ തനതായ ഉപകരണ ID നിർമ്മിച്ചു',
    },
    pairedSuccess: {
      en: 'Peer connected & folder auto-sync active',
      ml: 'പെയർ ബന്ധിപ്പിച്ചു · ഫോൾഡർ ഓട്ടോ-സിങ്ക് സജീവം',
    },
    unpairedSuccess: {
      en: 'Peer connection disconnected',
      ml: 'പെയർ ബന്ധം വേർപെടുത്തി',
    },
    autoSyncedFolder: {
      en: 'Folder synced with peer:',
      ml: 'പെയറുമായി ഫോൾഡർ സിങ്ക് ചെയ്തു:',
    },
    nothingToRoute: {
      en: 'Select a real folder or enter a shared link first.',
      ml: 'ആദ്യം ഒരു യഥാർത്ഥ ഫോൾഡർ തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ ലിങ്ക് നൽകുക.',
    },
    pairRequiredNotice: {
      en: 'Pair a Peer ID first to deliver over the relay.',
      ml: 'കൈമാറ്റം നടത്താൻ ആദ്യം ഒരു പെയർ ID ബന്ധിപ്പിക്കുക.',
    },
  },
  pairing: {
    sectionTitle: {
      en: 'Device Identity & Peer Pairing',
      ml: 'ഉപകരണ ID-യും പെയർ ബന്ധവും',
    },
    deviceCodeLabel: { en: 'This Device (Your ID)', ml: 'ഈ ഉപകരണം (നിങ്ങളുടെ ID)' },
    copyCode: { en: 'Copy ID', ml: 'ID പകർത്തുക' },
    copiedCode: { en: 'Copied', ml: 'പകർത്തി' },
    regenerateCode: { en: 'Regenerate ID', ml: 'പുതിയ ID' },
    pairInputLabel: { en: 'Enter Peer Device ID', ml: 'മറ്റേ ഉപകരണത്തിന്റെ ID നൽകുക' },
    pairInputPlaceholder: {
      en: 'e.g., DEV-8F2K-9A1D-X4C7',
      ml: 'ഉദാ: DEV-8F2K-9A1D-X4C7',
    },
    connectPairBtn: { en: 'Connect / Pair Code', ml: 'കോഡ് ബന്ധിപ്പിക്കുക' },
    disconnectBtn: { en: 'Disconnect', ml: 'വേർപെടുത്തുക' },
    connectedStatus: { en: 'Connected', ml: 'ബന്ധിപ്പിച്ചു' },
    disconnectedStatus: { en: 'Not Paired', ml: 'ബന്ധിപ്പിച്ചിട്ടില്ല' },
    pairedPeerLabel: { en: 'Connected Peer', ml: 'ബന്ധിപ്പിച്ച പെയർ' },
    peerIdPrefix: { en: 'Peer ID', ml: 'പെയർ ID' },
    selfPairError: {
      en: 'Cannot pair a device with its own ID. Open this app in another browser tab/device and enter that Peer ID.',
      ml: 'സ്വന്തം ID-യുമായി പെയർ ചെയ്യാൻ കഴിയില്ല. മറ്റൊരു ടാബിൽ തുറന്ന് ആ ഉപകരണത്തിന്റെ ID നൽകുക.',
    },
    peerNotFoundError: {
      en: 'Peer ID not found or offline. Ensure the second browser tab or device is open.',
      ml: 'പെയർ ID കണ്ടെത്തിയില്ല. രണ്ടാമത്തെ ഉപകരണമോ ടാബോ തുറന്നിട്ടുണ്ടെന്ന് ഉറപ്പാക്കുക.',
    },
    openPeerTabHint: {
      en: 'Open another browser tab or second device with this URL to get its unique Peer ID.',
      ml: 'രണ്ടാമത്തെ പെയർ ID ലഭിക്കാൻ ഈ URL മറ്റൊരു ടാബിലോ ഉപകരണത്തിലോ തുറക്കുക.',
    },
    openFullTabBtn: {
      en: 'Open in Full Browser Tab',
      ml: 'പൂർണ്ണ ബ്രൗസർ ടാബിൽ തുറക്കുക',
    },
    copyAppUrlBtn: {
      en: 'Copy App URL',
      ml: 'ആപ്പ് URL പകർത്തുക',
    },
    folderSelectionLabel: { en: 'Local Sync Folder (showDirectoryPicker)', ml: 'ലോക്കൽ സിങ്ക് ഫോൾഡർ' },
    chooseLocalFolderBtn: { en: 'Select Folder', ml: 'ഫോൾഡർ തിരഞ്ഞെടുക്കുക' },
    reconnectFolderBtn: { en: 'Reconnect Saved Folder', ml: 'സേവ് ചെയ്ത ഫോൾഡർ പുനഃബന്ധിപ്പിക്കുക' },
    reconnectPromptHint: {
      en: 'Browser needs permission confirmation to resume access to your saved folder:',
      ml: 'സേവ് ചെയ്ത ഫോൾഡറിലേക്ക് പ്രവേശനം പുനരാരംഭിക്കാൻ അനുമതി നൽകുക:',
    },
    noFolderSelected: {
      en: 'No real folder selected yet.',
      ml: 'യഥാർത്ഥ ഫോൾഡറൊന്നും ഇതുവരെ തിരഞ്ഞെടുത്തിട്ടില്ല.',
    },
    localHandleBadge: { en: 'Live Local Folder', ml: 'തത്സമയ ലോക്കൽ ഫോൾഡർ' },
    itemsCountLabel: { en: 'items', ml: 'ഇനങ്ങൾ' },
    autoSyncLabel: { en: 'Auto-Sync', ml: 'ഓട്ടോ-സിങ്ക്' },
    autoSyncActive: { en: 'Active · Watching folder', ml: 'സജീവം · ഫോൾഡർ നിരീക്ഷിക്കുന്നു' },
    autoSyncWaiting: { en: 'Waiting for peer & folder', ml: 'പെയറും ഫോൾഡറും കാത്തിരിക്കുന്നു' },
    syncNowBtn: { en: 'Sync Folder Now', ml: 'ഫോൾഡർ ഇപ്പോൾ സിങ്ക് ചെയ്യുക' },
    lastSyncedLabel: { en: 'Last Synced', ml: 'അവസാന സിങ്ക്' },
    neverSynced: { en: 'Not synced yet', ml: 'ഇതുവരെ സിങ്ക് ചെയ്തിട്ടില്ല' },
  },
  syncActivity: {
    title: { en: 'Paired Folder Auto-Sync Activity', ml: 'പെയർ ചെയ്ത ഫോൾഡർ ഓട്ടോ-സിങ്ക് രേഖകൾ' },
    subtitle: {
      en: 'Real-time status of this device, Connected Peer ID, genuinely selected folders, and folder-level auto-sync events.',
      ml: 'ഈ ഉപകരണവും ബന്ധിപ്പിച്ച പെയറും തമ്മിലുള്ള യഥാർത്ഥ ഫോൾഡർ ഓട്ടോ-സിങ്ക് വിവരങ്ങൾ.',
    },
    pairingStatusLabel: { en: 'Pairing Status', ml: 'പെയറിംഗ് സ്ഥിതി' },
    selectedFoldersLabel: { en: 'Device ⇄ Peer Folders', ml: 'ഈ ഉപകരണം ⇄ പെയർ ഫോൾഡറുകൾ' },
    lastSyncedLabel: { en: 'Last Synced Time', ml: 'അവസാന സിങ്ക് സമയം' },
    autoSyncedCountLabel: { en: 'Folder Sync Events', ml: 'ഫോൾഡർ സിങ്കുകൾ' },
    noneSelected: { en: 'None selected', ml: 'തിരഞ്ഞെടുത്തിട്ടില്ല' },
    colTime: { en: 'Synced Time', ml: 'സമയം' },
    colFolder: { en: 'Synced Folder', ml: 'സിങ്ക് ചെയ്ത ഫോൾഡർ' },
    colAction: { en: 'Change', ml: 'മാറ്റം' },
    colRoute: { en: 'Device Route', ml: 'ഉപകരണ റൂട്ട്' },
    colStatus: { en: 'Status', ml: 'സ്ഥിതി' },
    actionSynced: { en: 'Initial Sync', ml: 'പ്രാരംഭ സിങ്ക്' },
    actionUpdated: { en: 'Folder Updated', ml: 'ഫോൾഡർ അപ്ഡേറ്റ്' },
    statusAutoSynced: { en: 'Folder Auto-Synced', ml: 'ഫോൾഡർ ഓട്ടോ-സിങ്ക് ചെയ്തു' },
    emptyLog: {
      en: 'Pair two device IDs and select real folders using showDirectoryPicker() to view live folder auto-sync activity.',
      ml: 'തത്സമയ ഫോൾഡർ ഓട്ടോ-സിങ്ക് കാണാൻ രണ്ട് ഉപകരണ ID-കൾ പെയർ ചെയ്ത് യഥാർത്ഥ ഫോൾഡറുകൾ തിരഞ്ഞെടുക്കുക.',
    },
  },
} as const;

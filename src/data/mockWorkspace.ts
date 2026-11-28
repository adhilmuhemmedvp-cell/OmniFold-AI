import { ReceivedItem, SourceItem, TransferLogEntry } from '../types/transfer';

export const INITIAL_SOURCE_ITEMS: SourceItem[] = [];

export const QUICK_LINK_PRESETS = [
  {
    label: 'Figma Design Link',
    mlLabel: 'ഫിഗ്മ ഡിസൈൻ ലിങ്ക്',
    url: 'https://www.figma.com/file/office-ui-v3/Design-System',
  },
  {
    label: 'Notion Sprint Brief',
    mlLabel: 'നോഷൻ സ്പ്രിന്റ് ലിങ്ക്',
    url: 'https://www.notion.so/office/Q4-Launch-Checklist',
  },
  {
    label: 'Office NAS Folder Path',
    mlLabel: 'ഓഫീസ് NAS ഫോൾഡർ പാത്ത്',
    url: '//nas-office.local/shared/Q4-Finals',
  },
];

export const COMMAND_PRESETS = [
  {
    id: 'cmd-1',
    label: 'Route selected folder & Figma link to Connected Peer',
    mlLabel: 'തിരഞ്ഞെടുത്ത ഫോൾഡറും ലിങ്കും Connected Peer-ലേക്ക് അയക്കുക',
    command:
      'Move selected folder and https://www.figma.com/file/office-ui-v3/Design-System to Connected Peer with high priority',
  },
  {
    id: 'cmd-2',
    label: 'Send NAS shared folder path urgently',
    mlLabel: 'NAS ഷെയർഡ് ഫോൾഡർ പാത്ത് ഉടൻ കൈമാറുക',
    command: 'Send //nas-office.local/shared/Q4-Finals to Connected Peer urgently',
  },
];

export const INITIAL_RECEIVED_ITEMS: ReceivedItem[] = [];

export const INITIAL_TRANSFER_LOGS: TransferLogEntry[] = [];

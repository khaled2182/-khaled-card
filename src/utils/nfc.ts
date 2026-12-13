import { buildVCardPayload } from '../data/profile';

export type NfcPayloadType = 'url' | 'vcard' | 'both';

export interface NfcRecordPreview {
  recordType: string;
  mediaType?: string;
  data: string;
}

export interface NfcReadResult {
  serialNumber: string;
  records: NfcRecordPreview[];
}

export interface NfcEnvironmentStatus {
  supported: boolean;
  secureContext: boolean;
  inIframe: boolean;
}

interface NdefRecordInit {
  recordType: string;
  mediaType?: string;
  data?: string | BufferSource;
}

interface NdefMessageInit {
  records: NdefRecordInit[];
}

interface NdefReadingEvent extends Event {
  serialNumber: string;
  message: {
    records: Array<{
      recordType: string;
      mediaType?: string;
      encoding?: string;
      data?: DataView;
    }>;
  };
}

interface WebNdefReader {
  scan: (options?: { signal?: AbortSignal }) => Promise<void>;
  write: (
    message: string | NdefMessageInit,
    options?: { overwrite?: boolean; signal?: AbortSignal }
  ) => Promise<void>;
  onreading: ((event: NdefReadingEvent) => void) | null;
  onreadingerror: ((event: Event) => void) | null;
}

type NdefReaderConstructor = new () => WebNdefReader;

function getNdefConstructor(): NdefReaderConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as { NDEFReader?: NdefReaderConstructor };
  return typeof win.NDEFReader === 'function' ? win.NDEFReader : null;
}

export function getNfcEnvironmentStatus(): NfcEnvironmentStatus {
  if (typeof window === 'undefined') {
    return { supported: false, secureContext: false, inIframe: false };
  }
  const supported = getNdefConstructor() !== null;
  const secureContext = window.isSecureContext === true;
  let inIframe = false;
  try {
    inIframe = window.self !== window.top;
  } catch {
    inIframe = true;
  }
  return { supported, secureContext, inIframe };
}

export function getCardShareUrl(): string {
  if (typeof window === 'undefined') return 'https://khaledhani.card';
  return window.location.href;
}

export function buildNfcRecords(payloadType: NfcPayloadType): NdefRecordInit[] {
  const url = getCardShareUrl();
  const encoder = new TextEncoder();

  if (payloadType === 'url') {
    return [{ recordType: 'url', data: url }];
  }

  if (payloadType === 'vcard') {
    return [
      {
        recordType: 'mime',
        mediaType: 'text/vcard',
        data: encoder.encode(buildVCardPayload()),
      },
    ];
  }

  return [
    { recordType: 'url', data: url },
    {
      recordType: 'mime',
      mediaType: 'text/vcard',
      data: encoder.encode(buildVCardPayload()),
    },
  ];
}

export async function writeCardToNfcTag(
  payloadType: NfcPayloadType,
  signal: AbortSignal
): Promise<void> {
  const NdefCtor = getNdefConstructor();
  if (!NdefCtor) {
    throw new Error('NFC_UNSUPPORTED');
  }
  const reader = new NdefCtor();
  const records = buildNfcRecords(payloadType);
  await reader.write({ records }, { overwrite: true, signal });
}

export async function scanNfcTag(
  signal: AbortSignal,
  onRead: (result: NfcReadResult) => void,
  onReadError: () => void
): Promise<void> {
  const NdefCtor = getNdefConstructor();
  if (!NdefCtor) {
    throw new Error('NFC_UNSUPPORTED');
  }
  const reader = new NdefCtor();

  reader.onreading = (event: NdefReadingEvent) => {
    const decodedRecords: NfcRecordPreview[] = event.message.records.map((rec) => {
      let textValue = '';
      if (rec.data) {
        try {
          const decoder = new TextDecoder(rec.encoding || 'utf-8');
          textValue = decoder.decode(rec.data);
        } catch {
          textValue = `[${rec.data.byteLength} bytes]`;
        }
      }
      return {
        recordType: rec.recordType,
        mediaType: rec.mediaType,
        data: textValue,
      };
    });

    onRead({
      serialNumber: event.serialNumber || '—',
      records: decodedRecords,
    });
  };

  reader.onreadingerror = () => {
    onReadError();
  };

  await reader.scan({ signal });
}

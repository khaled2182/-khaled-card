import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Nfc,
  Radio,
  Share2,
  X,
} from 'lucide-react';
import { buildVCardPayload, CARD_PROFILE, Language } from '../data/profile';
import {
  getCardShareUrl,
  getNfcEnvironmentStatus,
  NfcPayloadType,
  NfcReadResult,
  scanNfcTag,
  writeCardToNfcTag,
} from '../utils/nfc';

type NfcTab = 'write' | 'read';
type NfcOpStatus = 'idle' | 'active' | 'success' | 'error';

interface NfcShareModalProps {
  lang: Language;
  onNotify: (message: string) => void;
  onClose: () => void;
}

export function NfcShareModal({ lang, onNotify, onClose }: NfcShareModalProps) {
  const [tab, setTab] = useState<NfcTab>('write');
  const [payloadType, setPayloadType] = useState<NfcPayloadType>('url');
  const [status, setStatus] = useState<NfcOpStatus>('idle');
  const [statusDetail, setStatusDetail] = useState<string>('');
  const [readResult, setReadResult] = useState<NfcReadResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<'url' | 'vcard' | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const env = getNfcEnvironmentStatus();
  const cardUrl = getCardShareUrl();

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  function stopOperation() {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus('idle');
    setStatusDetail('');
  }

  function handleTabChange(nextTab: NfcTab) {
    stopOperation();
    setReadResult(null);
    setTab(nextTab);
  }

  function mapNfcError(err: unknown): string {
    const name = err instanceof Error ? err.name : '';
    const msg = err instanceof Error ? err.message : '';

    if (msg === 'NFC_UNSUPPORTED' || name === 'NotSupportedError') {
      return lang === 'ar'
        ? 'متصفحك الحالي لا يدعم Web NFC المباشر (متاح على Chrome في أندرويد). يمكنك نسخ الرابط أدناه لبرمجة البطاقة عبر أي تطبيق NFC.'
        : 'Web NFC is not supported on this browser (requires Chrome on Android). Copy the card link below to write with any NFC app.';
    }
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      return lang === 'ar'
        ? 'تم رفض إذن NFC أو الصفحة تعمل داخل إطار مدمج. افتح البطاقة في نافذة مستقلة أو امنح إذن NFC.'
        : 'NFC permission denied or blocked inside an embedded frame. Open in a standalone tab and allow NFC.';
    }
    if (name === 'NetworkError') {
      return lang === 'ar'
        ? 'تعذر الاتصال بشريحة NFC. تأكد من تفعيل NFC في إعدادات الهاتف وثبّت البطاقة خلف الهاتف.'
        : 'Failed to communicate with the NFC tag. Ensure NFC is enabled in phone settings and hold the tag steady.';
    }
    return lang === 'ar'
      ? 'حدث خطأ أثناء الاتصال بشريحة NFC. حاول مجدداً.'
      : 'An error occurred while communicating with the NFC tag.';
  }

  async function handleStartWrite() {
    stopOperation();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('active');
    setStatusDetail(
      lang === 'ar'
        ? 'قرّب بطاقة أو ملصق NFC من ظهر الهاتف الآن...'
        : 'Hold your NFC card or sticker to the back of your phone...'
    );

    try {
      await writeCardToNfcTag(payloadType, controller.signal);
      if (controller.signal.aborted) return;
      setStatus('success');
      setStatusDetail(
        lang === 'ar'
          ? 'تمت كتابة بيانات البطاقة على شريحة NFC بنجاح!'
          : 'Card data successfully written to the NFC tag!'
      );
      onNotify(
        lang === 'ar' ? 'تمت برمجة شريحة NFC بنجاح' : 'NFC tag programmed successfully'
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setStatus('error');
      setStatusDetail(mapNfcError(err));
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }

  async function handleStartRead() {
    stopOperation();
    setReadResult(null);
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('active');
    setStatusDetail(
      lang === 'ar'
        ? 'في انتظار قراءة شريحة NFC... قرّب البطاقة من الهاتف'
        : 'Waiting for NFC tag... hold it near the back of your device'
    );

    try {
      await scanNfcTag(
        controller.signal,
        (result) => {
          setReadResult(result);
          setStatus('success');
          setStatusDetail(
            lang === 'ar'
              ? 'تمت قراءة محتوى شريحة NFC بنجاح'
              : 'NFC tag read successfully'
          );
          controller.abort();
        },
        () => {
          setStatus('error');
          setStatusDetail(
            lang === 'ar'
              ? 'تعذرت قراءة هذه الشريحة. جرّب تقريبها مجدداً.'
              : 'Could not read this NFC tag. Please try again.'
          );
        }
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setStatus('error');
      setStatusDetail(mapNfcError(err));
    }
  }

  async function handleCopy(key: 'url' | 'vcard') {
    const value = key === 'url' ? cardUrl : buildVCardPayload();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify(
        key === 'url'
          ? lang === 'ar'
            ? 'تم نسخ رابط البطاقة لبرمجة NFC'
            : 'Card URL copied for NFC'
          : lang === 'ar'
            ? 'تم نسخ بيانات vCard لبرمجة NFC'
            : 'vCard payload copied for NFC'
      );
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      onNotify(lang === 'ar' ? 'تعذر النسخ التلقائي' : 'Copy unavailable');
    }
  }

  async function handleNativeShare() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: CARD_PROFILE.fullName,
          url: cardUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy('url');
  }

  const t = {
    title: lang === 'ar' ? 'مشاركة وبرمجة NFC' : 'NFC Tap & Program',
    subtitle:
      lang === 'ar'
        ? 'اكتب بطاقتك على شريحة NFC أو شارك الرابط مع أي هاتف بلمسة واحدة'
        : 'Write your digital card to an NFC tag or prepare payload for tap sharing',
    tabWrite: lang === 'ar' ? 'كتابة على شريحة' : 'Write to Tag',
    tabRead: lang === 'ar' ? 'قراءة شريحة' : 'Read Tag',
    payloadLabel: lang === 'ar' ? 'محتوى الشريحة:' : 'Tag Payload:',
    optUrl: lang === 'ar' ? 'رابط البطاقة' : 'Card URL',
    optVcard: lang === 'ar' ? 'جهة اتصال (vCard)' : 'vCard Contact',
    optBoth: lang === 'ar' ? 'الرابط + جهة الاتصال' : 'URL + vCard',
    writeBtn: lang === 'ar' ? 'ابدأ الكتابة على NFC' : 'Start NFC Write',
    readBtn: lang === 'ar' ? 'ابدأ فحص NFC' : 'Start NFC Scan',
    cancelBtn: lang === 'ar' ? 'إلغاء' : 'Cancel',
    readyWebNfc: lang === 'ar' ? 'جاهز للكتابة والقراءة المباشرة (Web NFC)' : 'Web NFC Ready',
    fallbackHint:
      lang === 'ar'
        ? 'متصفحك أو الجهاز الحالي لا يتيح الكتابة المباشرة لـ Web NFC (تعمل على Chrome لأجهزة أندرويد في تبويب مستقل). يمكنك نسخ الرابط لبرمجة الشريحة عبر تطبيق NFC Tools.'
        : 'Direct Web NFC requires Chrome on Android in a standalone tab. Copy the link below to program your tag using any NFC writer app (e.g., NFC Tools).',
    openStandalone: lang === 'ar' ? 'فتح في نافذة مستقلة لـ NFC' : 'Open Standalone Tab for NFC',
    copyUrl: lang === 'ar' ? 'نسخ الرابط للشريحة' : 'Copy NFC URL',
    copyVcard: lang === 'ar' ? 'نسخ بيانات vCard' : 'Copy vCard',
    copied: lang === 'ar' ? 'تم النسخ' : 'Copied',
    shareLink: lang === 'ar' ? 'مشاركة' : 'Share',
    serialLabel: lang === 'ar' ? 'الرقم التسلسلي' : 'Serial',
    recordsLabel: lang === 'ar' ? 'السجلات المقروءة' : 'Decoded Records',
    close: lang === 'ar' ? 'إغلاق' : 'Close',
  };

  const canDirectNfc = env.supported && env.secureContext && !env.inIframe;

  return (
    <section className="bg-white dark:bg-[#161920] rounded-2xl border border-stone-200/90 dark:border-zinc-800 p-6 sm:p-7 shadow-xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Nfc className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {t.title}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
              {t.subtitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Tabs */}
      <div
        role="tablist"
        aria-label={t.title}
        className="grid grid-cols-2 gap-1 p-1 bg-stone-100 dark:bg-zinc-800/80 rounded-xl mb-5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'write'}
          onClick={() => handleTabChange('write')}
          className={`min-h-[42px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'write'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
          }`}
        >
          {t.tabWrite}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'read'}
          onClick={() => handleTabChange('read')}
          className={`min-h-[42px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'read'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
          }`}
        >
          {t.tabRead}
        </button>
      </div>

      {/* Payload Selection (Write Tab) */}
      {tab === 'write' && (
        <div className="mb-4">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">
            {t.payloadLabel}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {([
              { id: 'url', label: t.optUrl },
              { id: 'vcard', label: t.optVcard },
              { id: 'both', label: t.optBoth },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPayloadType(item.id)}
                className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer truncate ${
                  payloadType === item.id
                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                    : 'border-stone-200 dark:border-zinc-700/80 text-zinc-600 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800/60'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* NFC Action Stage */}
      <div className="rounded-xl border border-stone-200/80 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-zinc-900/60 p-5 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-white dark:bg-zinc-800 border border-stone-200/80 dark:border-zinc-700 flex items-center justify-center mb-3">
          {status === 'active' ? (
            <Radio className="w-7 h-7 text-sky-600 dark:text-sky-400 animate-pulse" />
          ) : status === 'success' ? (
            <Check className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
          ) : status === 'error' ? (
            <AlertCircle className="w-7 h-7 text-amber-600 dark:text-amber-400" />
          ) : (
            <Nfc className="w-7 h-7 text-zinc-700 dark:text-zinc-200" />
          )}
        </div>

        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          {statusDetail ||
            (canDirectNfc ? t.readyWebNfc : t.fallbackHint)}
        </p>

        {/* Read Results Display */}
        {tab === 'read' && readResult && (
          <div className="mt-4 text-start rounded-xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>{t.serialLabel}</span>
              <span className="font-mono-tabular text-zinc-800 dark:text-zinc-200" dir="ltr">
                {readResult.serialNumber}
              </span>
            </div>
            <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300 pt-1 border-t border-stone-200/70 dark:border-zinc-800">
              {t.recordsLabel} ({readResult.records.length})
            </div>
            {readResult.records.map((rec, idx) => (
              <div
                key={idx}
                className="text-xs bg-stone-50 dark:bg-zinc-800/70 rounded-lg p-2 break-all"
                dir="ltr"
              >
                <span className="font-semibold text-sky-700 dark:text-sky-400">
                  {rec.mediaType || rec.recordType}:
                </span>{' '}
                <span className="text-zinc-700 dark:text-zinc-200">{rec.data}</span>
              </div>
            ))}
          </div>
        )}

        {/* Direct NFC Action Button */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {status === 'active' ? (
            <button
              type="button"
              onClick={stopOperation}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-sm font-medium transition-colors cursor-pointer"
            >
              {t.cancelBtn}
            </button>
          ) : (
            <button
              type="button"
              onClick={tab === 'write' ? handleStartWrite : handleStartRead}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Nfc className="w-4 h-4 shrink-0" />
              <span>{tab === 'write' ? t.writeBtn : t.readBtn}</span>
            </button>
          )}

          {env.inIframe && env.supported && (
            <a
              href={cardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:bg-stone-50 dark:hover:bg-zinc-700 text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span>{t.openStandalone}</span>
            </a>
          )}
        </div>
      </div>

      {/* Universal Copy / Share Actions for External NFC Apps (iOS/Desktop/NFC Tools) */}
      <div className="grid grid-cols-3 gap-2 mt-4">
        <button
          type="button"
          onClick={() => handleCopy('url')}
          className="min-h-[44px] px-2.5 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/70 hover:bg-stone-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          {copiedKey === 'url' ? (
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          ) : (
            <Copy className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="truncate">{copiedKey === 'url' ? t.copied : t.copyUrl}</span>
        </button>

        <button
          type="button"
          onClick={() => handleCopy('vcard')}
          className="min-h-[44px] px-2.5 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/70 hover:bg-stone-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          {copiedKey === 'vcard' ? (
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          ) : (
            <Copy className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="truncate">{copiedKey === 'vcard' ? t.copied : t.copyVcard}</span>
        </button>

        <button
          type="button"
          onClick={handleNativeShare}
          className="min-h-[44px] px-2.5 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/70 hover:bg-stone-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Share2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t.shareLink}</span>
        </button>
      </div>
    </section>
  );
}

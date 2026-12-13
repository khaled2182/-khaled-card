import React, { useEffect, useState } from 'react';
import {
  Check,
  Moon,
  Nfc,
  PhoneCall,
  Sun,
  UserPlus,
} from 'lucide-react';
import {
  CARD_PROFILE,
  downloadVCard,
  Language,
  SOCIAL_CHANNELS,
} from './data/profile';
import { SocialBrandIcon } from './components/SocialIcons';
import { NfcShareModal } from './components/NfcShareModal';
import {
  decodeImageFast,
  loadSpeedPrefs,
  registerSpeedServiceWorker,
  saveInstantSnapshot,
  warmAssetCache,
} from './utils/performance';

const THEME_STORAGE_KEY = 'khaled_card_theme_v1';

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [nfcModalOpen, setNfcModalOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  // Background Loading Speed Optimization Engine (Preload + Cache API + SW)
  useEffect(() => {
    const prefs = loadSpeedPrefs();
    if (prefs.instantCacheEnabled) {
      registerSpeedServiceWorker().catch(() => undefined);
      saveInstantSnapshot(CARD_PROFILE.defaultPortrait);
      warmAssetCache(CARD_PROFILE.defaultPortrait).catch(() => undefined);
    }
    if (prefs.preloadAssetsEnabled) {
      decodeImageFast(CARD_PROFILE.defaultPortrait).catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    if (!nfcModalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setNfcModalOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nfcModalOpen]);

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2600);
  }

  function handleSaveContact() {
    downloadVCard();
    showToast(
      lang === 'ar'
        ? 'تم تحميل ملف جهة الاتصال (vCard)'
        : 'Contact card (.vcf) downloaded'
    );
  }

  const t = {
    saveContact: lang === 'ar' ? 'حفظ جهة الاتصال' : 'Save Contact',
    nfcShare: lang === 'ar' ? 'مشاركة NFC' : 'NFC Share',
    quickDockTitle: lang === 'ar' ? 'التواصل السريع عبر التطبيقات' : 'Quick App Connect',
    callNow: lang === 'ar' ? 'اتصال هاتفي' : 'Call Phone',
    themeToggle: darkMode
      ? lang === 'ar'
        ? 'الوضع الفاتح'
        : 'Light mode'
      : lang === 'ar'
        ? 'الوضع الداكن'
        : 'Dark mode',
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F4F3EF] dark:bg-[#0D0F12] text-[#141518] dark:text-[#F3F4F6] p-4 sm:p-8 transition-colors">
      <main className="w-full max-w-4xl">
        {/* Centered Single Personal Card */}
        <section
          id="profile-card"
          className="bg-white dark:bg-[#161920] rounded-3xl border border-stone-200/90 dark:border-zinc-800 shadow-sm overflow-hidden"
        >
          {/* Subtle Top Strip Inside Card */}
          <div className="px-6 sm:px-10 pt-5 pb-0 flex items-center justify-between gap-4">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
              {lang === 'ar' ? CARD_PROFILE.subtitleAr : CARD_PROFILE.subtitleEn}
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label={t.themeToggle}
                title={t.themeToggle}
                className="min-h-[34px] min-w-[34px] px-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
                className="min-h-[34px] px-2.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                {lang === 'ar' ? 'EN' : 'العربية'}
              </button>
            </div>
          </div>

          {/* Core Card Body */}
          <div className="p-6 sm:p-10 pt-6 flex flex-col sm:flex-row items-center sm:items-start gap-7 sm:gap-9">
            {/* Personal Portrait Container */}
            <div className="relative shrink-0">
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden bg-stone-200 dark:bg-zinc-800 border border-stone-200/80 dark:border-zinc-700 relative">
                {!imgFailed ? (
                  <img
                    src={CARD_PROFILE.defaultPortrait}
                    alt={CARD_PROFILE.fullName}
                    width={352}
                    height={352}
                    decoding="async"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    onLoad={() => setImgLoaded(true)}
                    onError={() => setImgFailed(true)}
                    className={`w-full h-full object-cover object-top transition-opacity duration-200 ${
                      imgLoaded ? 'opacity-100' : 'opacity-90'
                    }`}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-stone-200 to-stone-300 dark:from-zinc-800 dark:to-zinc-900 flex flex-col items-center justify-center text-zinc-700 dark:text-zinc-200 p-3 text-center">
                    <span className="font-display text-3xl font-bold tracking-tight">
                      KH
                    </span>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                      {CARD_PROFILE.fullName}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Name, Contact Info, Bio & Interactive App Icons */}
            <div className="flex-1 text-center sm:text-start min-w-0">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
                {CARD_PROFILE.fullName}
              </h1>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                <span className="font-mono-tabular" dir="ltr">
                  {CARD_PROFILE.phoneRaw}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate" dir="ltr">
                  {CARD_PROFILE.email}
                </span>
              </div>

              {/* Interactive Social App Icon Bar */}
              <div
                id="quick-connect"
                className="mt-5 pt-5 border-t border-stone-200/80 dark:border-zinc-800"
              >
                <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-3">
                  {t.quickDockTitle}
                </div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  {SOCIAL_CHANNELS.map((channel) => {
                    const label = lang === 'ar' ? channel.labelAr : channel.labelEn;
                    return (
                      <a
                        key={channel.id}
                        href={channel.href}
                        target={channel.id === 'gmail' ? undefined : '_blank'}
                        rel={channel.id === 'gmail' ? undefined : 'noopener noreferrer'}
                        aria-label={label}
                        title={label}
                        className="group min-h-[46px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-zinc-700/90 bg-[#FAF9F6] dark:bg-zinc-900/70 hover:bg-white dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-600 flex items-center gap-2.5 transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
                      >
                        <SocialBrandIcon
                          id={channel.id}
                          className="w-6 h-6 shrink-0 transition-transform duration-150 group-hover:scale-105"
                        />
                        <span className="text-sm font-medium text-zinc-800 dark:text-zinc-100 whitespace-nowrap">
                          {label}
                        </span>
                      </a>
                    );
                  })}

                  <a
                    href={`tel:${CARD_PROFILE.phoneInternational}`}
                    aria-label={t.callNow}
                    title={t.callNow}
                    className="group min-h-[46px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-zinc-700/90 bg-[#FAF9F6] dark:bg-zinc-900/70 hover:bg-white dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-600 flex items-center gap-2 transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <span className="w-6 h-6 rounded-md bg-zinc-900 dark:bg-zinc-700 text-white flex items-center justify-center shrink-0">
                      <PhoneCall className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm font-medium text-zinc-800 dark:text-zinc-100 whitespace-nowrap">
                      {t.callNow}
                    </span>
                  </a>
                </div>

                {/* Primary Card Actions: Save Contact + NFC */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mt-4">
                  <button
                    type="button"
                    onClick={handleSaveContact}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span>{t.saveContact}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNfcModalOpen(true)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-800/80 hover:bg-stone-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Nfc className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>{t.nfcShare}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* NFC Tap & Program Modal */}
      {nfcModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.nfcShare}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setNfcModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <NfcShareModal
              lang={lang}
              onNotify={showToast}
              onClose={() => setNfcModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 inset-x-4 sm:inset-x-auto sm:bottom-6 sm:start-6 z-50 max-w-sm bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2.5"
        >
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Check, Download, Mail, MessageSquare, Share2, X } from 'lucide-react';

// Contact details for Feedback / Report Error modal
const FEEDBACK_EMAIL = 'riyasmnew1990@gmail.com';
const FEEDBACK_WHATSAPP_URL = 'https://wa.me/919633649918';

const INSTALL_DISMISSED_KEY = 'qvc_pwa_install_dismissed_v1';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean(nav.standalone)
  );
}

function isIosSafariBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && isSafari;
}

export function PWAInstallBanner({ isLight }: { isLight: boolean }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(INSTALL_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isRunningStandalone()) return;

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setShowIosHint(false);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setShowIosHint(false);
      setDismissed(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    if (isIosSafariBrowser()) {
      setShowIosHint(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } catch {
      setDeferredPrompt(null);
    }
  };

  if (dismissed || isRunningStandalone() || (!deferredPrompt && !showIosHint)) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md">
      <div
        className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 shadow-xl backdrop-blur-md ${
          isLight
            ? 'bg-white/95 border-slate-200 text-slate-800'
            : 'bg-slate-900/95 border-cyan-500/30 text-slate-100'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center text-slate-950 shrink-0">
            <Download className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">
              Install App
            </p>
            <p
              className={`text-[11px] leading-snug ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              {deferredPrompt
                ? 'Quick access right from your home screen.'
                : 'Tap Share, then "Add to Home Screen".'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstall}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 text-xs font-bold transition cursor-pointer active:scale-95"
            >
              Install
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss install banner"
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              isLight
                ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppFooter({ isLight }: { isLight: boolean }) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const copyLinkFallback = async (url: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        setToastMessage('Link copied!');
        return;
      }
    } catch {
      // Fall through to execCommand fallback
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', '');
      textarea.className = 'fixed -left-[9999px] opacity-0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setToastMessage('Link copied!');
    } catch {
      setToastMessage('Copy the URL from your browser bar.');
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: 'Quranic Verb Conjugator',
      text: 'Learn Quranic Arabic verbs with Malayalam meanings, conjugation tables, flashcards, and Daily 5 Ayahs with Qira\'at audio.',
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    await copyLinkFallback(shareUrl);
  };

  const mailtoHref = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(
    'Quranic Verb Conjugator — Feedback / Error Report'
  )}&body=${encodeURIComponent(
    'Assalamu Alaikum,\n\nPlease describe the feedback or issue below (verb/ayah reference if applicable):\n\n'
  )}`;

  const borderClass = isLight ? 'border-slate-200' : 'border-slate-800/80';
  const mutedText = isLight ? 'text-slate-600' : 'text-slate-400';
  const buttonClass = isLight
    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
    : 'bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-slate-700/70';

  return (
    <>
      <footer
        className={`mt-8 border-t ${borderClass} px-4 py-6 text-center transition-colors`}
      >
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition cursor-pointer active:scale-95 ${buttonClass}`}
            >
              <Share2 className="w-3.5 h-3.5 text-cyan-500" />
              Share App
            </button>
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition cursor-pointer active:scale-95 ${buttonClass}`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
              Feedback / Report Error
            </button>
          </div>

          <p className={`text-[11px] leading-relaxed ${mutedText}`}>
            Quran text, Malayalam translation, and audio recitations are provided via{' '}
            <a
              href="https://alquran.cloud/api"
              target="_blank"
              rel="noopener noreferrer"
              className={`underline underline-offset-2 transition ${
                isLight
                  ? 'text-slate-700 hover:text-cyan-700'
                  : 'text-slate-300 hover:text-cyan-400'
              }`}
            >
              AlQuran Cloud API
            </a>
            .
          </p>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-1.5 rounded-full bg-slate-900 border border-cyan-500/40 px-4 py-2 text-xs font-medium text-slate-100 shadow-xl"
        >
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      {feedbackOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setFeedbackOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-modal-title"
        >
          <div
            className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl space-y-4 ${
              isLight
                ? 'bg-white border-slate-200 text-slate-800'
                : 'bg-slate-900 border-slate-700 text-slate-100'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="feedback-modal-title"
                  className="text-base font-bold leading-snug"
                >
                  Feedback / Report Error
                </h2>
                <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
                  Found a typo in a verb, meaning, or ayah? Let us know so we can fix it.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackOpen(false)}
                aria-label="Close feedback modal"
                className={`p-1 rounded-lg transition cursor-pointer ${
                  isLight
                    ? 'text-slate-500 hover:bg-slate-100'
                    : 'text-slate-400 hover:bg-slate-800'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div
                className={`rounded-xl border px-3 py-2 text-center text-xs ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700'
                    : 'bg-slate-800/70 border-slate-700 text-slate-200'
                }`}
              >
                <span className={`block text-[10px] uppercase tracking-wider font-semibold ${mutedText}`}>
                  Email
                </span>
                <span className="font-mono text-xs select-all">{FEEDBACK_EMAIL}</span>
              </div>

              <a
                href={mailtoHref}
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition"
              >
                <Mail className="w-4 h-4 shrink-0" />
                Send Email
              </a>

              <a
                href={FEEDBACK_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-2 w-full rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${buttonClass}`}
              >
                <MessageSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                Message on WhatsApp
              </a>
            </div>

            <div className={`pt-2 border-t ${borderClass} flex justify-end`}>
              <button
                type="button"
                onClick={() => setFeedbackOpen(false)}
                className={`px-4 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${buttonClass}`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

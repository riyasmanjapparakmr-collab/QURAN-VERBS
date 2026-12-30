import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, KeyRound, Lock, MessageCircle, Smartphone, Sparkles, X } from 'lucide-react';

// =====================================================================
// Freemium Configuration — edit these values anytime before publishing
// =====================================================================
export const PREMIUM_STORAGE_KEY = 'isPremium';
export const PREMIUM_PRICE = '₹49';

// Real WhatsApp number & pre-filled payment screenshot request link
export const PREMIUM_WHATSAPP_NUMBER = '919633649918';
export const PREMIUM_WHATSAPP_URL =
  'https://wa.me/919633649918?text=Hi,%20I%20want%20to%20unlock%20the%20Quranic%20Verb%20App%20for%20Rs%2049';

// Direct UPI ID & mobile payment intent link for GPay / PhonePe / Paytm
export const PREMIUM_UPI_ID = 'riyasmanjappara.kmr@okhdfcbank';
export const PREMIUM_UPI_PAY_URL =
  `upi://pay?pa=${encodeURIComponent(PREMIUM_UPI_ID)}&pn=Quranic%20Verbs&am=49&cu=INR`;

// Valid client-side unlock codes (case-insensitive)
export const VALID_UNLOCK_CODES: string[] = [
  'QVML-8492',
  'ARAB-7351',
  'ILM-2609',
];

export function isFreeGroup(groupCode: string): boolean {
  return groupCode === 'A1' || groupCode === 'A2';
}

// Surah Al-Fatiha = global ayahs 1 to 7
export function isFreeDailyAyah(globalAyahNum: number): boolean {
  return globalAyahNum >= 1 && globalAyahNum <= 7;
}

export function loadIsPremium(): boolean {
  try {
    return window.localStorage.getItem(PREMIUM_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveIsPremium(): void {
  try {
    window.localStorage.setItem(PREMIUM_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
}

export function validateUnlockCode(input: string): boolean {
  const normalized = input.trim().toUpperCase();
  if (!normalized) return false;
  return VALID_UNLOCK_CODES.some((code) => code.toUpperCase() === normalized);
}

interface PremiumUnlockModalProps {
  open: boolean;
  isLight: boolean;
  featureLabel?: string;
  onClose: () => void;
  onUnlocked: () => void;
}

export function PremiumUnlockModal({
  open,
  isLight,
  featureLabel,
  onClose,
  onUnlocked,
}: PremiumUnlockModalProps) {
  const [codeInput, setCodeInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [upiCopied, setUpiCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setCodeInput('');
      setErrorMsg('');
      setJustUnlocked(false);
      setUpiCopied(false);
    }
  }, [open]);

  useEffect(() => {
    if (!upiCopied) return;
    const timer = window.setTimeout(() => setUpiCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [upiCopied]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const whatsappUrl = PREMIUM_WHATSAPP_URL;

  const handleCopyUpi = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(PREMIUM_UPI_ID);
        setUpiCopied(true);
        return;
      }
    } catch {
      // Fallback for restricted WebViews / iframes
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = PREMIUM_UPI_ID;
      textarea.setAttribute('readonly', '');
      textarea.className = 'fixed -left-[9999px] opacity-0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setUpiCopied(true);
    } catch {
      setUpiCopied(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateUnlockCode(codeInput)) {
      saveIsPremium();
      setErrorMsg('');
      setJustUnlocked(true);
      window.setTimeout(() => {
        onUnlocked();
        onClose();
      }, 900);
    } else {
      setErrorMsg('തെറ്റായ കോഡ് ആണ്. ദയവായി ശരിയായ Unlock Code നൽകുക.');
    }
  };

  const borderClass = isLight ? 'border-slate-200' : 'border-slate-700';
  const mutedText = isLight ? 'text-slate-600' : 'text-slate-300';
  const subtleBg = isLight
    ? 'bg-slate-50 border-slate-200'
    : 'bg-slate-800/70 border-slate-700/80';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="premium-modal-title"
    >
      <div
        className={`w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border ${borderClass} shadow-2xl p-5 sm:p-6 space-y-4 ${
          isLight ? 'bg-white text-slate-900' : 'bg-slate-900 text-slate-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 shadow-md shrink-0">
              {justUnlocked ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <Lock className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2
                id="premium-modal-title"
                className="text-lg font-extrabold leading-tight"
              >
                {justUnlocked ? 'Premium അൺലോക്ക് ചെയ്തു!' : 'Unlock Premium'}
              </h2>
              {!justUnlocked && featureLabel && (
                <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                  {featureLabel} — പ്രീമിയം ഫീച്ചർ
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              isLight
                ? 'text-slate-500 hover:bg-slate-100'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {justUnlocked ? (
          <div className="py-5 text-center space-y-2">
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              അൽഹംദുലില്ലാഹ്! എല്ലാ ക്രിയകളും ഫീച്ചറുകളും ഇപ്പോൾ തുറന്നു.
            </p>
            <p className={`text-xs ${mutedText}`}>
              Full access is now permanently unlocked on this device.
            </p>
          </div>
        ) : (
          <>
            {/* Malayalam invitation message */}
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              വെറും{' '}
              <span className="font-extrabold text-amber-600 dark:text-amber-400">
                {PREMIUM_PRICE}
              </span>{' '}
              (ഒറ്റത്തവണ മാത്രം) നൽകി{' '}
              <span className="font-semibold">A3–A9, B1–B9</span> ക്രിയകൾ, ടെൻസ് ഗെയിം,
              114 സൂറത്തുകളിലെ പ്രതിദിന 5 ആയത്തുകൾ എന്നിവ സ്ഥിരമായി അൺലോക്ക് ചെയ്യൂ.
            </p>

            {/* Quick benefits */}
            <ul
              className={`rounded-xl border ${subtleBg} p-3 space-y-1.5 text-xs ${mutedText}`}
            >
              <li className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>എല്ലാ ക്രിയാ ഗ്രൂപ്പുകളും (A1–A9 &amp; B1–B9)</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                <span>ടെൻസ് ഗെയിം (Game Mode) &amp; പൂർണ്ണ ക്വിസ്</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>മുഴുവൻ ഖുർആനിലും Daily 5 Ayahs &amp; ഖിറാഅത്ത്</span>
              </li>
            </ul>

            {/* Step 1: Pay ₹49 via UPI */}
            <div className={`rounded-xl border ${subtleBg} p-3 space-y-2.5`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 text-[11px] font-black flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="text-xs font-extrabold">
                    Step 1: Pay {PREMIUM_PRICE} via UPI
                  </span>
                </div>
                <span className="text-[11px] font-extrabold text-amber-600 dark:text-amber-400 shrink-0">
                  One-time
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div
                  className={`flex-1 min-w-0 px-2.5 py-2 rounded-lg border font-mono text-xs select-all truncate ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-900'
                      : 'bg-slate-900/90 border-slate-600 text-slate-100'
                  }`}
                  title={PREMIUM_UPI_ID}
                >
                  {PREMIUM_UPI_ID}
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition active:scale-95 ${
                    upiCopied
                      ? 'bg-emerald-500 text-slate-950'
                      : isLight
                      ? 'bg-slate-900 hover:bg-slate-800 text-white'
                      : 'bg-slate-700 hover:bg-slate-600 text-white'
                  }`}
                >
                  {upiCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>Copy UPI ID</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={PREMIUM_UPI_PAY_URL}
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-sm transition active:scale-[0.98]"
              >
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>Pay {PREMIUM_PRICE} via GPay / PhonePe</span>
              </a>
            </div>

            {/* Step 2: Send Screenshot on WhatsApp */}
            <div className={`rounded-xl border ${subtleBg} p-3 space-y-2`}>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-black flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="text-xs font-extrabold">
                  Step 2: Send Screenshot on WhatsApp
                </span>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-sm transition active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp-ൽ സ്ക്രീൻഷോട്ട് അയക്കൂ</span>
              </a>
            </div>

            {/* Step 3: Enter Unlock Code */}
            <form onSubmit={handleSubmit} className={`rounded-xl border ${subtleBg} p-3 space-y-2`}>
              <label
                htmlFor="premium-unlock-code"
                className="flex items-center gap-2 text-xs font-extrabold"
              >
                <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black flex items-center justify-center shrink-0">
                  3
                </span>
                <span>Step 3: Enter Unlock Code</span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1 min-w-0">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="premium-unlock-code"
                    type="text"
                    value={codeInput}
                    onChange={(e) => {
                      setCodeInput(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Enter your unlock code"
                    autoComplete="off"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm font-mono uppercase tracking-wider placeholder:font-sans placeholder:normal-case placeholder:tracking-normal outline-none focus:ring-2 focus:ring-amber-400 ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                        : 'bg-slate-900 border-slate-600 text-white placeholder:text-slate-500'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm cursor-pointer transition active:scale-95 shrink-0"
                >
                  Unlock
                </button>
              </div>
              {errorMsg && (
                <p className="text-xs font-semibold text-rose-500 dark:text-rose-400">
                  {errorMsg}
                </p>
              )}
            </form>

            <p className={`text-[11px] text-center ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              A1–A2 ഗ്രൂപ്പുകളും സൂറത്തുൽ ഫാതിഹയും എല്ലാവർക്കും സൗജന്യമാണ്.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

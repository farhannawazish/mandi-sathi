import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  MessageCircle,
  Square,
  Volume2,
} from 'lucide-react';

const VERDICT_ACCENTS = {
  'SELL NOW': {
    badge: 'bg-[#14532D] text-white',
    topBorder: 'border-t-4 border-t-[#14532D]',
  },
  'DRY & HOLD': {
    badge: 'bg-[#B45309] text-white',
    topBorder: 'border-t-4 border-t-[#B45309]',
  },
  'COLD STORAGE': {
    badge: 'bg-[#0F766E] text-white',
    topBorder: 'border-t-4 border-t-[#0F766E]',
  },
};

export default function DecisionDashboard({
  advice,
  offeredPrice,
  isAnalyzing,
  lowDataMode,
}) {
  const [copied, setCopied] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);

    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [advice, speechSupported]);

  if (isAnalyzing && !advice) {
    return (
      <section
        aria-label="Loading Recommendation"
        className={`bg-white border border-stone-200 rounded-2xl p-6 space-y-6 ${
          lowDataMode ? '' : 'animate-pulse'
        }`}
      >
        <div className="h-12 w-2/3 rounded-xl bg-stone-200/70" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-16 rounded-xl bg-stone-200/60" />
          <div className="h-16 rounded-xl bg-stone-200/60" />
          <div className="h-16 rounded-xl bg-stone-200/60" />
        </div>
        <div className="h-24 rounded-xl bg-stone-200/50" />
        <div className="h-12 rounded-xl bg-stone-200/60" />
      </section>
    );
  }

  if (!advice) return null;

  const accent =
    VERDICT_ACCENTS[advice.verdict] || VERDICT_ACCENTS['DRY & HOLD'];
  const bidNumeric = Math.max(0, Number(offeredPrice) || 0);
  const fairTarget =
    advice.fairTarget ||
    Math.round((advice.fairPriceMin + advice.fairPriceMax) / 2);

  const handleListenToggle = () => {
    if (!speechSupported) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const firstStep = advice.actionSteps?.[0] || '';
    const spokenText = [
      `Advice: ${advice.verdict}.`,
      `Fair price range is ${advice.fairPriceMin} to ${advice.fairPriceMax} rupees per quintal.`,
      firstStep ? `First step: ${firstStep}` : '',
    ]
      .filter(Boolean)
      .join(' ');

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'en-IN';
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyPitch = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(advice.buyerPitch);
      } else {
        const helper = document.createElement('textarea');
        helper.value = advice.buyerPitch;
        helper.setAttribute('readonly', '');
        helper.style.position = 'absolute';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(advice.buyerPitch)}`;

  return (
    <section
      aria-label="Decision Summary"
      aria-live="polite"
      className={`bg-white border border-stone-200 ${accent.topBorder} rounded-2xl p-6 shadow-sm divide-y divide-stone-100 transition-all duration-200 ease-out ${
        isAnalyzing && !lowDataMode ? 'opacity-70' : 'opacity-100'
      }`}
    >
      {/* 1. Clear Verdict Header + 1-Tap Listen */}
      <div className="pb-5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`inline-flex items-center px-3.5 py-1.5 rounded-xl text-sm font-extrabold tracking-wide ${accent.badge}`}
            >
              {advice.verdict}
            </span>
            <span className="text-xs font-medium text-[#57534E]">
              {advice.recommendedChannel}
            </span>
          </div>

          {speechSupported && (
            <button
              type="button"
              onClick={handleListenToggle}
              aria-pressed={isSpeaking}
              aria-label={isSpeaking ? 'Stop reading advice' : 'Listen to advice'}
              className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 ${
                isSpeaking
                  ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                  : 'bg-[#FAF8F5] text-[#1C1917] border-stone-200 hover:border-[#14532D]'
              }`}
            >
              {!lowDataMode &&
                (isSpeaking ? (
                  <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
                ))}
              <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
            </button>
          )}
        </div>

        <p className="text-sm sm:text-base font-medium text-[#1C1917] mt-3 leading-snug">
          {advice.summary}
        </p>
      </div>

      {/* 2. 3 Big Numbers Side-by-Side */}
      <div className="py-5 grid grid-cols-3 gap-4">
        <div>
          <div className="text-xs font-semibold text-[#57534E]">Your Offer</div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#1C1917] tabular-nums mt-1">
            ₹{bidNumeric.toLocaleString('en-IN')}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-[#57534E]">Fair Target</div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#1C1917] tabular-nums mt-1">
            ₹{fairTarget.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#57534E] tabular-nums mt-0.5">
            ₹{advice.fairPriceMin.toLocaleString('en-IN')}–₹
            {advice.fairPriceMax.toLocaleString('en-IN')}/qtl
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-[#57534E]">
            Extra Earnings
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#14532D] tabular-nums mt-1">
            +₹{advice.estimatedNetGain.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* 3. 3 Short Bullet Steps */}
      <div className="py-5">
        <ul className="space-y-2.5">
          {advice.actionSteps.map((step, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 text-sm text-[#1C1917]"
            >
              <span
                className="h-5 w-5 rounded-full bg-[#14532D]/10 text-[#14532D] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <span className="leading-snug">{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 4. Side-by-Side Copy Pitch + Send on WhatsApp */}
      <div className="pt-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleCopyPitch}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#14532D]/90 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2"
          >
            {!lowDataMode &&
              (copied ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              ))}
            <span>{copied ? 'Copied ✓' : 'Copy Pitch'}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F5] hover:border-[#14532D] text-[#1C1917] font-bold text-sm inline-flex items-center justify-center gap-2 transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2"
          >
            {!lowDataMode && (
              <MessageCircle
                className="h-4 w-4 text-[#15803D]"
                aria-hidden="true"
              />
            )}
            <span>Send on WhatsApp</span>
          </a>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowMessage((prev) => !prev)}
            aria-expanded={showMessage}
            className="min-h-[36px] inline-flex items-center gap-1 text-xs font-semibold text-[#57534E] hover:text-[#1C1917] py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded"
          >
            <span>{showMessage ? 'Hide message' : 'View message'}</span>
            {!lowDataMode &&
              (showMessage ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              ))}
          </button>

          {showMessage && (
            <p className="mt-2 text-xs text-[#57534E] bg-[#FAF8F5] border border-stone-200 rounded-xl p-3.5 leading-relaxed">
              {advice.buyerPitch}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

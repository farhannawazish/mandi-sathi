import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ShieldAlert,
  Store,
} from 'lucide-react';

const VERDICT_THEMES = {
  'SELL NOW': {
    headerBg: 'bg-[#14532D] text-white',
    pillBg: 'bg-white/15 text-white border-white/25',
  },
  'DRY & HOLD': {
    headerBg: 'bg-[#B45309] text-white',
    pillBg: 'bg-white/15 text-white border-white/25',
  },
  'COLD STORAGE': {
    headerBg: 'bg-[#0F766E] text-white',
    pillBg: 'bg-white/15 text-white border-white/25',
  },
};

const RISK_STYLES = {
  Low: {
    text: 'text-[#15803D]',
    bar: 'bg-[#15803D]',
  },
  Medium: {
    text: 'text-[#B45309]',
    bar: 'bg-[#B45309]',
  },
  High: {
    text: 'text-[#B91C1C]',
    bar: 'bg-[#B91C1C]',
  },
};

export default function DecisionDashboard({
  advice,
  offeredPrice,
  isAnalyzing,
  lowDataMode,
}) {
  const [copied, setCopied] = useState(false);

  if (isAnalyzing && !advice) {
    return (
      <section
        aria-label="Calculating Decision"
        className={`bg-white border border-[#E7E5E4] rounded-2xl p-6 space-y-5 ${
          lowDataMode ? '' : 'animate-pulse'
        }`}
      >
        <div className="h-14 rounded-xl bg-[#E7E5E4]/70" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-16 rounded-xl bg-[#E7E5E4]/60" />
          <div className="h-16 rounded-xl bg-[#E7E5E4]/60" />
          <div className="h-16 rounded-xl bg-[#E7E5E4]/60" />
        </div>
        <div className="h-24 rounded-xl bg-[#E7E5E4]/50" />
        <div className="h-28 rounded-xl bg-[#E7E5E4]/50" />
      </section>
    );
  }

  if (!advice) {
    return null;
  }

  const theme = VERDICT_THEMES[advice.verdict] || VERDICT_THEMES['DRY & HOLD'];
  const riskStyle =
    RISK_STYLES[advice.spoilageRisk?.level] || RISK_STYLES.Medium;
  const bidNumeric = Number(offeredPrice) || 0;

  const handleCopyPitch = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(advice.buyerPitch);
      } else {
        const helper = document.createElement('textarea');
        helper.value = advice.buyerPitch;
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Live Decision Canvas"
      className={`bg-white border border-[#E7E5E4] rounded-2xl overflow-hidden shadow-sm transition-all duration-200 ease-out ${
        isAnalyzing && !lowDataMode ? 'animate-pulse' : ''
      }`}
    >
      <div className={`px-5 py-4 ${theme.headerBg} transition-colors duration-200`}>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider opacity-85">
              Recommended Verdict:
            </span>
            <span className="text-lg font-extrabold tracking-wide">
              {advice.verdict}
            </span>
          </div>

          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full border ${theme.pillBg}`}
          >
            {advice.engineSource === 'gemini'
              ? 'Live AI (Gemini 2.5 Flash)'
              : 'Smart Offline Engine'}
          </span>
        </div>

        <p className="text-sm text-white/90 mt-1.5 leading-snug">
          {advice.summary}
        </p>
      </div>

      <div className="px-5 py-4 border-b border-stone-100 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F5]/60">
        <div>
          <div className="text-xs font-semibold text-[#57534E]">Trader Bid</div>
          <div className="text-xl font-extrabold text-[#1C1917] tabular-nums mt-0.5">
            ₹{bidNumeric.toLocaleString('en-IN')}
            <span className="text-xs font-medium text-[#57534E]"> /qtl</span>
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-[#57534E]">
            Fair Mandi / MSP
          </div>
          <div className="text-xl font-extrabold text-[#1C1917] tabular-nums mt-0.5">
            ₹{advice.fairPriceMin.toLocaleString('en-IN')}–₹
            {advice.fairPriceMax.toLocaleString('en-IN')}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-[#57534E]">
            Net Profit Gain
          </div>
          <div className="text-2xl font-extrabold text-[#14532D] tabular-nums mt-0.5">
            +₹{advice.estimatedNetGain.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      <div className="px-5 divide-y divide-stone-100">
        <div className="py-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#57534E]">
              {!lowDataMode && (
                <Store className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
              )}
              <span>Best Selling Channel</span>
            </div>
            <div className="text-sm font-extrabold text-[#1C1917] mt-1">
              {advice.recommendedChannel}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-[#57534E]">
                {!lowDataMode && (
                  <ShieldAlert
                    className="h-3.5 w-3.5 text-[#B45309]"
                    aria-hidden="true"
                  />
                )}
                Spoilage Risk
              </span>
              <span className={riskStyle.text}>
                {advice.spoilageRisk.level} ({advice.spoilageRisk.score}%)
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${riskStyle.bar}`}
                style={{ width: `${advice.spoilageRisk.score}%` }}
              />
            </div>

            <p className="text-xs text-[#57534E] leading-snug">
              {advice.spoilageRisk.reason}
            </p>
          </div>
        </div>

        <div className="py-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2.5">
            Next 3 Action Steps
          </h3>
          <ol className="space-y-2">
            {advice.actionSteps.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 text-sm text-[#1C1917]"
              >
                {!lowDataMode ? (
                  <CheckCircle2
                    className="h-4 w-4 text-[#14532D] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <span className="text-xs font-bold text-[#14532D] shrink-0 mt-0.5">
                    {index + 1}.
                  </span>
                )}
                <span className="leading-snug">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="py-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
              Buyer Negotiation Pitch
            </h3>
            <span className="text-xs font-semibold text-[#B45309]">
              Ready for WhatsApp / SMS
            </span>
          </div>

          <p className="text-sm text-[#1C1917] bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3.5 leading-relaxed">
            {advice.buyerPitch}
          </p>

          <button
            type="button"
            onClick={handleCopyPitch}
            className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 ease-out ${
              copied
                ? 'bg-[#14532D] text-white'
                : 'bg-[#D97706] text-white hover:bg-[#B45309]'
            }`}
          >
            {!lowDataMode &&
              (copied ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              ))}
            <span>{copied ? 'Copied to Clipboard ✓' : '1-Tap Copy Buyer Pitch'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

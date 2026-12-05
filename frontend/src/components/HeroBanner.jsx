import { Sparkles } from 'lucide-react';

export default function HeroBanner({
  presets,
  activePresetId,
  lowDataMode,
  onSelectPreset,
}) {
  return (
    <section
      aria-label="Bihar Quick Demo Scenarios"
      className="w-full bg-[#14532D] text-white py-6 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug">
            Check Fair Mandi &amp; MSP Value Before You Sell
          </h2>
          <p className="text-xs sm:text-sm text-white/80 mt-1">
            Instant Bihar post-harvest verdict, 17% PACS moisture check &amp; buyer
            negotiation pitch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FDE68A] mr-1">
            {!lowDataMode && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>Quick Demo:</span>
          </span>

          {presets.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all duration-200 ease-out hover:-translate-y-0.5 ${
                  isSelected
                    ? 'bg-[#D97706] text-white border-[#D97706]'
                    : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                }`}
              >
                {preset.title}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

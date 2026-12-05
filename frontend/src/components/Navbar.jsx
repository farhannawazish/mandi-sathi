import { History, Zap } from 'lucide-react';

export default function Navbar({
  presets,
  activePresetId,
  onSelectPreset,
  isOnline,
  backendConnected,
  aiConfigured,
  lowDataMode,
  onToggleLowData,
  historyCount,
  onOpenHistory,
  historyButtonRef,
}) {
  const isLiveAi = isOnline && backendConnected && aiConfigured;
  const statusText = isLiveAi ? 'Live AI' : 'Offline Ready';

  return (
    <header className="sticky top-0 z-30 w-full bg-white border-b border-stone-200 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg font-extrabold tracking-tight text-[#1C1917]">
            Mandi-Sathi
          </span>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#14532D]/10 text-[#14532D]">
            Bihar
          </span>
        </div>

        <nav
          aria-label="Quick Demo Scenarios"
          className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
        >
          {presets.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPreset(preset)}
                className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 ${
                  active
                    ? 'bg-[#14532D] text-white'
                    : 'bg-stone-100 text-[#57534E] hover:bg-stone-200 hover:text-[#1C1917]'
                }`}
              >
                {preset.title}
              </button>
            );
          })}
        </nav>

        <div className="order-2 lg:order-3 flex items-center gap-2">
          <button
            ref={historyButtonRef}
            type="button"
            onClick={onOpenHistory}
            aria-label={`Open saved checks (${historyCount})`}
            className="min-h-[44px] px-3 rounded-lg border border-stone-200 bg-white hover:border-[#14532D] text-xs font-semibold text-[#1C1917] inline-flex items-center gap-1.5 cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2"
          >
            {!lowDataMode && (
              <History className="h-3.5 w-3.5 text-[#57534E]" aria-hidden="true" />
            )}
            <span>Saved Checks ({historyCount})</span>
          </button>

          <button
            type="button"
            onClick={onToggleLowData}
            aria-pressed={lowDataMode}
            className={`min-h-[44px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 ${
              lowDataMode
                ? 'bg-[#14532D] text-white border-[#14532D]'
                : 'bg-white text-[#57534E] border-stone-200 hover:text-[#1C1917]'
            }`}
          >
            {!lowDataMode && (
              <Zap className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {lowDataMode ? 'Low-Data On' : 'Low-Data'}
            </span>
          </button>

          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] pl-1"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isLiveAi ? 'bg-[#15803D]' : 'bg-[#D97706]'
              }`}
              aria-hidden="true"
            />
            <span>{statusText}</span>
          </span>
        </div>
      </div>
    </header>
  );
}

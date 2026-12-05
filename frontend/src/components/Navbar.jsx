import { CheckCircle2, Sprout, Wifi, Zap } from 'lucide-react';

export default function Navbar({
  isOnline,
  backendConnected,
  aiConfigured,
  lowDataMode,
  onToggleLowData,
}) {
  let statusLabel = 'Smart Offline Mode Ready';
  let statusTone = 'bg-white/10 text-[#FDE68A] border-white/25';

  if (isOnline && backendConnected && aiConfigured) {
    statusLabel = 'Online: Live AI';
    statusTone = 'bg-[#15803D] text-white border-white/25';
  } else if (isOnline && backendConnected) {
    statusLabel = 'Online: Bihar API';
    statusTone = 'bg-white/15 text-white border-white/25';
  }

  return (
    <header className="sticky top-0 z-30 w-full bg-[#14532D] text-white border-b border-white/15">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {!lowDataMode && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A] border border-white/15">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-white leading-none">
                Mandi-Sathi
              </h1>
              <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/15 text-white/90">
                Bihar Agri Portal
              </span>
            </div>
            <p className="text-[11px] text-white/75 mt-0.5 truncate">
              Stage 03 · Storage, Fair Pricing &amp; Buyer Advisory
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-all duration-200 ${statusTone}`}
          >
            {!lowDataMode &&
              (isOnline && backendConnected ? (
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ))}
            <span>{statusLabel}</span>
          </span>

          <button
            type="button"
            onClick={onToggleLowData}
            aria-pressed={lowDataMode}
            className={`min-h-[48px] px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all duration-200 ease-out ${
              lowDataMode
                ? 'bg-white text-[#14532D] border-white'
                : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
            }`}
          >
            {!lowDataMode && (
              <Zap className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
            )}
            <span>{lowDataMode ? 'Low-Data: ON' : 'Low-Data Mode'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

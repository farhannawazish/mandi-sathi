import { History, Trash2 } from 'lucide-react';

const BADGE_BG = {
  'SELL NOW': 'bg-[#14532D]/15 text-[#14532D]',
  'DRY & HOLD': 'bg-[#B45309]/15 text-[#B45309]',
  'COLD STORAGE': 'bg-[#0F766E]/15 text-[#0F766E]',
};

export default function HistoryPanel({
  history,
  lowDataMode,
  onLoadEntry,
  onClearHistory,
}) {
  return (
    <section
      id="history"
      aria-label="Saved Offline Price Checks"
      className="bg-white border border-[#E7E5E4] rounded-2xl p-5 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          {!lowDataMode && (
            <History className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
          )}
          <h2 className="text-base font-extrabold text-[#1C1917]">
            Field Offline History ({history.length})
          </h2>
          <span className="text-xs text-[#57534E] hidden sm:inline">
            · Stored in localStorage for dead-zone recall
          </span>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="min-h-[48px] px-3.5 rounded-xl border border-[#E7E5E4] text-xs font-bold text-[#B91C1C] hover:bg-[#B91C1C]/5 flex items-center gap-1.5 cursor-pointer"
          >
            {!lowDataMode && <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>Clear History</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="text-sm text-[#57534E] bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-4">
          No saved price checks yet. Run an evaluation above to store your mandi
          decisions locally for offline field access.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {history.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onLoadEntry(entry)}
              className="min-h-[48px] text-left rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] hover:border-[#14532D] p-3.5 flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#1C1917] truncate">
                  {entry.cropName} · {entry.districtName}
                </div>
                <div className="text-xs text-[#57534E] tabular-nums mt-0.5">
                  {entry.input.quantityQtl} qtl · ₹
                  {Number(entry.input.offeredPrice).toLocaleString('en-IN')}/qtl ·{' '}
                  {entry.savedAtLabel}
                </div>
              </div>

              <span
                className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-bold ${
                  BADGE_BG[entry.advice.verdict] || 'bg-[#E7E5E4] text-[#1C1917]'
                }`}
              >
                {entry.advice.verdict}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

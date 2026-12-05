import { useEffect, useRef } from 'react';
import { Trash2, X } from 'lucide-react';

const BADGE_BG = {
  'SELL NOW': 'bg-[#14532D]/10 text-[#14532D]',
  'DRY & HOLD': 'bg-[#B45309]/10 text-[#B45309]',
  'COLD STORAGE': 'bg-[#0F766E]/10 text-[#0F766E]',
};

export default function HistoryPanel({
  isOpen,
  onClose,
  returnFocusRef,
  history,
  lowDataMode,
  onLoadEntry,
  onClearHistory,
}) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    closeButtonRef.current?.focus();

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
        returnFocusRef?.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen) return null;

  const handleClose = () => {
    onClose();
    requestAnimationFrame(() => {
      returnFocusRef?.current?.focus();
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Checks History"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white h-full border-l border-stone-200 flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#1C1917]">
              Saved Checks ({history.length})
            </h2>
            <p className="text-xs text-[#57534E]">
              Stored locally for offline access
            </p>
          </div>

          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="min-h-[44px] px-3 rounded-lg border border-stone-200 text-xs font-semibold text-[#B91C1C] hover:bg-red-50 inline-flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
              >
                {!lowDataMode && <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>Clear</span>
              </button>
            )}

            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              aria-label="Close Saved Checks"
              className="min-h-[44px] min-w-[44px] rounded-lg border border-stone-200 flex items-center justify-center text-[#57534E] hover:text-[#1C1917] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {history.length === 0 ? (
            <p className="text-sm text-[#57534E] py-8 text-center">
              No saved checks yet. Select a scenario or adjust the calculator to save
              checks offline.
            </p>
          ) : (
            history.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  onLoadEntry(entry);
                  handleClose();
                }}
                className="w-full min-h-[48px] text-left rounded-xl border border-stone-200 bg-[#FAF8F5] hover:border-[#14532D] p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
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
                    BADGE_BG[entry.advice.verdict] || 'bg-stone-100 text-[#1C1917]'
                  }`}
                >
                  {entry.advice.verdict}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

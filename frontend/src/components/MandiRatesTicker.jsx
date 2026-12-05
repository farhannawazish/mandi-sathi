export default function MandiRatesTicker({
  crops,
  season,
  selectedCropId,
  onSelectCrop,
}) {
  return (
    <section
      id="rates"
      aria-label="2026-27 Bihar MSP and Benchmark Ticker"
      className="w-full bg-[#F3EFEA] border-b border-[#E7E5E4] py-2.5"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
        <span className="text-xs font-bold uppercase tracking-wider text-[#57534E] shrink-0 mr-1">
          {season} Benchmarks:
        </span>

        {crops.map((crop, index) => {
          const isSelected = crop.id === selectedCropId;
          const shortName = crop.name.replace(' (Common)', '');

          return (
            <div key={crop.id} className="inline-flex items-center shrink-0">
              {index > 0 && (
                <span className="text-[#57534E]/60 mx-1.5 select-none" aria-hidden="true">
                  •
                </span>
              )}
              <button
                type="button"
                onClick={() => onSelectCrop(crop.id)}
                className={`min-h-[48px] px-3 py-2 rounded-lg text-xs font-bold tabular-nums cursor-pointer transition-all duration-200 ease-out ${
                  isSelected
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1C1917] hover:bg-white'
                }`}
              >
                {shortName} ₹{crop.msp2026.toLocaleString('en-IN')}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

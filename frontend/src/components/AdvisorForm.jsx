import { BookmarkPlus, IndianRupee } from 'lucide-react';

export default function AdvisorForm({
  crops,
  districts,
  moistureConditions,
  formData,
  onChange,
  onSaveSnapshot,
  isAnalyzing,
  lowDataMode,
}) {
  const selectedCrop =
    crops.find((crop) => crop.id === formData.cropId) || crops[0];

  const handleFieldChange = (field, value) => {
    onChange({
      ...formData,
      [field]: value,
    });
  };

  const adjustNumber = (field, delta, minValue) => {
    const current = Number(formData[field]) || 0;
    handleFieldChange(field, Math.max(minValue, current + delta));
  };

  return (
    <form
      onSubmit={onSaveSnapshot}
      className="bg-white border border-[#E7E5E4] rounded-2xl p-5 shadow-sm space-y-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-[#1C1917]">
            1. Crop &amp; Offer Details
          </h2>
          <p className="text-xs text-[#57534E] mt-0.5">
            Tap pills or adjust numbers — verdict updates live.
          </p>
        </div>
      </div>

      <div>
        <span className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2">
          Select Crop
        </span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Crop">
          {crops.map((crop) => {
            const active = crop.id === formData.cropId;
            const shortName = crop.name.replace(' (Common)', '');
            return (
              <button
                key={crop.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleFieldChange('cropId', crop.id)}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all duration-200 ease-out ${
                  active
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-[#FAF8F5] text-[#1C1917] border-[#E7E5E4] hover:border-[#14532D]'
                }`}
              >
                {shortName}
              </button>
            );
          })}
        </div>

        {selectedCrop && (
          <div className="mt-2.5 rounded-xl bg-[#D97706]/10 border border-[#D97706]/25 px-3 py-2 text-xs font-semibold text-[#B45309]">
            {selectedCrop.badgeLabel}
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor="district-select"
          className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2"
        >
          Bihar District / Mandi
        </label>
        <select
          id="district-select"
          value={formData.districtId}
          onChange={(e) => handleFieldChange('districtId', e.target.value)}
          className="w-full min-h-[48px] px-3 rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] text-sm font-semibold text-[#1C1917] focus:outline-none focus:border-[#14532D] transition-all duration-200 ease-out"
        >
          {districts.map((district) => (
            <option key={district.id} value={district.id}>
              {district.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2">
          Moisture Grade / Condition
        </span>
        <div
          className="grid grid-cols-2 gap-2"
          role="radiogroup"
          aria-label="Moisture Grade"
        >
          {moistureConditions.map((item) => {
            const active = item.id === formData.moistureId;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleFieldChange('moistureId', item.id)}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs font-bold text-center cursor-pointer transition-all duration-200 ease-out ${
                  active
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-[#FAF8F5] text-[#1C1917] border-[#E7E5E4] hover:border-[#14532D]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="quantity-input"
            className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5"
          >
            Quantity (qtl)
          </label>
          <div className="flex items-stretch gap-1.5">
            <input
              id="quantity-input"
              type="number"
              min="1"
              max="5000"
              step="1"
              required
              value={formData.quantityQtl}
              onChange={(e) => handleFieldChange('quantityQtl', e.target.value)}
              className="w-full min-h-[48px] px-3 rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] text-base font-extrabold text-[#1C1917] tabular-nums focus:outline-none focus:border-[#14532D] transition-all duration-200 ease-out"
            />
            <button
              type="button"
              onClick={() => adjustNumber('quantityQtl', 10, 1)}
              className="min-h-[48px] px-2.5 rounded-xl border border-[#E7E5E4] bg-white hover:border-[#14532D] text-xs font-bold text-[#14532D] shrink-0 cursor-pointer transition-all duration-200 ease-out"
            >
              +10 qtl
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="price-input"
            className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5"
          >
            Trader Bid (₹/qtl)
          </label>
          <div className="flex items-stretch gap-1.5">
            <div className="relative flex items-center flex-1 min-w-0">
              {!lowDataMode && (
                <IndianRupee
                  className="h-4 w-4 text-[#57534E] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
              )}
              <input
                id="price-input"
                type="number"
                min="100"
                max="50000"
                step="10"
                required
                value={formData.offeredPrice}
                onChange={(e) => handleFieldChange('offeredPrice', e.target.value)}
                className={`w-full min-h-[48px] pr-2 rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] text-base font-extrabold text-[#1C1917] tabular-nums focus:outline-none focus:border-[#14532D] transition-all duration-200 ease-out ${
                  lowDataMode ? 'pl-3' : 'pl-8'
                }`}
              />
            </div>
            <button
              type="button"
              onClick={() => adjustNumber('offeredPrice', 50, 100)}
              className="min-h-[48px] px-2.5 rounded-xl border border-[#E7E5E4] bg-white hover:border-[#14532D] text-xs font-bold text-[#14532D] shrink-0 cursor-pointer transition-all duration-200 ease-out"
            >
              +₹50
            </button>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isAnalyzing}
        className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#14532D] text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#14532D]/90 disabled:opacity-60 cursor-pointer transition-all duration-200 ease-out"
      >
        {!lowDataMode && <BookmarkPlus className="h-4 w-4" aria-hidden="true" />}
        <span>
          {isAnalyzing ? 'Refreshing Verdict...' : 'Save Check to Field History'}
        </span>
      </button>
    </form>
  );
}

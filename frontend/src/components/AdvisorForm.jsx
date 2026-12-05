const MOISTURE_OPTIONS = [
  { id: 'dry', title: 'Dry', subtitle: 'Ready to store' },
  { id: 'medium', title: 'Medium', subtitle: '14–17%' },
  { id: 'high', title: 'Wet', subtitle: '>17% needs drying' },
  { id: 'perishable', title: 'Fresh', subtitle: 'Perishable' },
];

export default function AdvisorForm({
  crops,
  districts,
  formData,
  onChange,
}) {
  const selectedCrop =
    crops.find((crop) => crop.id === formData.cropId) || crops[0];

  const handleFieldChange = (field, value) => {
    onChange({
      ...formData,
      [field]: value,
    });
  };

  const adjustNumber = (field, delta, minValue, maxValue) => {
    const current = Number(formData[field]) || 0;
    const next = Math.min(maxValue, Math.max(minValue, current + delta));
    handleFieldChange(field, next);
  };

  const ratePrefix =
    selectedCrop?.id === 'makhana' || selectedCrop?.id === 'litchi'
      ? 'Benchmark'
      : 'MSP';

  return (
    <section
      aria-label="What are you selling?"
      className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-sm"
    >
      <h2 className="text-base font-extrabold text-[#1C1917]">
        What are you selling?
      </h2>

      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span id="crop-group-label" className="text-sm font-bold text-[#1C1917]">
            Crop
          </span>
          {selectedCrop && (
            <span className="text-xs font-semibold text-[#14532D] tabular-nums">
              {ratePrefix}: ₹{selectedCrop.msp2026.toLocaleString('en-IN')}/qtl
            </span>
          )}
        </div>

        <div
          className="grid grid-cols-3 sm:grid-cols-5 gap-2"
          role="radiogroup"
          aria-labelledby="crop-group-label"
        >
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
                className={`min-h-[48px] px-2 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 ${
                  active
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-[#FAF8F5] text-[#1C1917] border-stone-200 hover:border-[#14532D]'
                }`}
              >
                {shortName}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor="district-select"
          className="block text-sm font-bold text-[#1C1917] mb-2"
        >
          District / Mandi
        </label>
        <select
          id="district-select"
          value={formData.districtId}
          onChange={(e) => handleFieldChange('districtId', e.target.value)}
          className="w-full min-h-[48px] px-3.5 rounded-xl border border-stone-200 bg-[#FAF8F5] text-sm font-semibold text-[#1C1917] focus:outline-none focus:border-[#14532D] focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 transition-all duration-200 ease-out"
        >
          {districts.map((district) => (
            <option key={district.id} value={district.id}>
              {district.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span
          id="moisture-group-label"
          className="block text-sm font-bold text-[#1C1917] mb-2"
        >
          How dry is your crop?
        </span>
        <div
          className="grid grid-cols-2 gap-2.5"
          role="radiogroup"
          aria-labelledby="moisture-group-label"
        >
          {MOISTURE_OPTIONS.map((option) => {
            const active = formData.moistureId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleFieldChange('moistureId', option.id)}
                className={`min-h-[52px] px-3 py-2 rounded-xl border text-left cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 ${
                  active
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-[#FAF8F5] text-[#1C1917] border-stone-200 hover:border-[#14532D]'
                }`}
              >
                <div className="text-xs font-bold leading-tight">
                  {option.title}
                </div>
                <div
                  className={`text-[11px] mt-0.5 leading-tight ${
                    active ? 'text-white/85' : 'text-[#57534E]'
                  }`}
                >
                  {option.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="quantity-input"
            className="block text-sm font-bold text-[#1C1917] mb-2"
          >
            Quantity (Quintals)
          </label>
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => adjustNumber('quantityQtl', -10, 1, 5000)}
              aria-label="Decrease quantity by 10 quintals"
              className="min-h-[48px] min-w-[56px] px-3 rounded-xl border border-stone-200 bg-[#FAF8F5] hover:border-[#14532D] text-sm font-bold text-[#1C1917] cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              -10
            </button>
            <input
              id="quantity-input"
              type="number"
              inputMode="numeric"
              min="1"
              max="5000"
              step="1"
              value={formData.quantityQtl}
              onChange={(e) => handleFieldChange('quantityQtl', e.target.value)}
              className="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-xl border border-stone-200 bg-[#FAF8F5] text-center text-base font-extrabold text-[#1C1917] tabular-nums focus:outline-none focus:border-[#14532D] focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 transition-all duration-200 ease-out"
            />
            <button
              type="button"
              onClick={() => adjustNumber('quantityQtl', 10, 1, 5000)}
              aria-label="Increase quantity by 10 quintals"
              className="min-h-[48px] min-w-[56px] px-3 rounded-xl border border-stone-200 bg-[#FAF8F5] hover:border-[#14532D] text-sm font-bold text-[#14532D] cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              +10
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="price-input"
            className="block text-sm font-bold text-[#1C1917] mb-2"
          >
            Buyer&apos;s Offer (₹ per quintal)
          </label>
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => adjustNumber('offeredPrice', -50, 100, 100000)}
              aria-label="Decrease buyer offer by 50 rupees"
              className="min-h-[48px] min-w-[60px] px-3 rounded-xl border border-stone-200 bg-[#FAF8F5] hover:border-[#14532D] text-sm font-bold text-[#1C1917] cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              -₹50
            </button>
            <input
              id="price-input"
              type="number"
              inputMode="numeric"
              min="100"
              max="100000"
              step="10"
              value={formData.offeredPrice}
              onChange={(e) => handleFieldChange('offeredPrice', e.target.value)}
              className="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-xl border border-stone-200 bg-[#FAF8F5] text-center text-base font-extrabold text-[#1C1917] tabular-nums focus:outline-none focus:border-[#14532D] focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 transition-all duration-200 ease-out"
            />
            <button
              type="button"
              onClick={() => adjustNumber('offeredPrice', 50, 100, 100000)}
              aria-label="Increase buyer offer by 50 rupees"
              className="min-h-[48px] min-w-[60px] px-3 rounded-xl border border-stone-200 bg-[#FAF8F5] hover:border-[#14532D] text-sm font-bold text-[#14532D] cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              +₹50
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

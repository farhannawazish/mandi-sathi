const MOISTURE_OPTIONS = [
  { id: 'dry', label: 'Dry <14%' },
  { id: 'medium', label: 'Medium 14–17%' },
  { id: 'wet', label: 'Wet / Fresh' },
];

export default function AdvisorForm({
  crops,
  districts,
  formData,
  onChange,
}) {
  const selectedCrop =
    crops.find((crop) => crop.id === formData.cropId) || crops[0];

  const activeMoistureChoice =
    formData.moistureId === 'high' || formData.moistureId === 'perishable'
      ? 'wet'
      : formData.moistureId;

  const handleCropChange = (cropId) => {
    let nextMoisture = formData.moistureId;
    if (cropId === 'litchi' && nextMoisture === 'high') {
      nextMoisture = 'perishable';
    } else if (cropId !== 'litchi' && nextMoisture === 'perishable') {
      nextMoisture = 'high';
    }
    onChange({
      ...formData,
      cropId,
      moistureId: nextMoisture,
    });
  };

  const handleMoistureClick = (choiceId) => {
    const mapped =
      choiceId === 'wet'
        ? formData.cropId === 'litchi'
          ? 'perishable'
          : 'high'
        : choiceId;

    onChange({
      ...formData,
      moistureId: mapped,
    });
  };

  const handleFieldChange = (field, value) => {
    onChange({
      ...formData,
      [field]: value,
    });
  };

  const ratePrefix =
    selectedCrop?.id === 'makhana' || selectedCrop?.id === 'litchi'
      ? 'Benchmark'
      : 'MSP';

  return (
    <section
      aria-label="Offer Details"
      className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-sm"
    >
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
                onClick={() => handleCropChange(crop.id)}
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
          District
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
        <span id="moisture-group-label" className="block text-sm font-bold text-[#1C1917] mb-2">
          Moisture
        </span>
        <div
          className="grid grid-cols-3 gap-2"
          role="radiogroup"
          aria-labelledby="moisture-group-label"
        >
          {MOISTURE_OPTIONS.map((option) => {
            const active = activeMoistureChoice === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleMoistureClick(option.id)}
                className={`min-h-[48px] px-2 py-2 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 ${
                  active
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-[#FAF8F5] text-[#1C1917] border-stone-200 hover:border-[#14532D]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="quantity-input"
            className="block text-sm font-bold text-[#1C1917] mb-2"
          >
            Quantity (Qtl)
          </label>
          <input
            id="quantity-input"
            type="number"
            inputMode="numeric"
            min="1"
            max="5000"
            step="1"
            value={formData.quantityQtl}
            onChange={(e) => handleFieldChange('quantityQtl', e.target.value)}
            className="w-full min-h-[48px] px-3.5 rounded-xl border border-stone-200 bg-[#FAF8F5] text-base font-bold text-[#1C1917] tabular-nums focus:outline-none focus:border-[#14532D] focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 transition-all duration-200 ease-out"
          />
        </div>

        <div>
          <label
            htmlFor="price-input"
            className="block text-sm font-bold text-[#1C1917] mb-2"
          >
            Buyer Offer (₹/qtl)
          </label>
          <input
            id="price-input"
            type="number"
            inputMode="numeric"
            min="100"
            max="50000"
            step="10"
            value={formData.offeredPrice}
            onChange={(e) => handleFieldChange('offeredPrice', e.target.value)}
            className="w-full min-h-[48px] px-3.5 rounded-xl border border-stone-200 bg-[#FAF8F5] text-base font-bold text-[#1C1917] tabular-nums focus:outline-none focus:border-[#14532D] focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 transition-all duration-200 ease-out"
          />
        </div>
      </div>
    </section>
  );
}

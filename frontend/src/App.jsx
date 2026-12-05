import { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import MandiRatesTicker from './components/MandiRatesTicker';
import AdvisorForm from './components/AdvisorForm';
import DecisionDashboard from './components/DecisionDashboard';
import HistoryPanel from './components/HistoryPanel';
import {
  BIHAR_CROPS,
  BIHAR_DISTRICTS,
  BIHAR_PRESETS,
  MOISTURE_CONDITIONS,
} from './data/biharMandiData';
import {
  analyzeOffer,
  clearRemoteHistory,
  fetchMandiRates,
  fetchRemoteHistory,
} from './services/api';

const HISTORY_STORAGE_KEY = 'mandi_sathi_history';
const LOW_DATA_STORAGE_KEY = 'mandi_sathi_low_data';

const DEFAULT_FORM = {
  ...BIHAR_PRESETS[0].values,
};

function readStoredHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredLowData() {
  try {
    return localStorage.getItem(LOW_DATA_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function isSameInput(a, b) {
  if (!a || !b) return false;
  return (
    a.cropId === b.cropId &&
    a.districtId === b.districtId &&
    Number(a.quantityQtl) === Number(b.quantityQtl) &&
    a.moistureId === b.moistureId &&
    Number(a.offeredPrice) === Number(b.offeredPrice)
  );
}

export default function App() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [backendConnected, setBackendConnected] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [season, setSeason] = useState('2026–27');
  const [crops, setCrops] = useState(BIHAR_CROPS);
  const [districts, setDistricts] = useState(BIHAR_DISTRICTS);
  const [moistureConditions, setMoistureConditions] =
    useState(MOISTURE_CONDITIONS);
  const [presets, setPresets] = useState(BIHAR_PRESETS);

  const [lowDataMode, setLowDataMode] = useState(readStoredLowData);
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [activePresetId, setActivePresetId] = useState(BIHAR_PRESETS[0].id);
  const [advice, setAdvice] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [history, setHistory] = useState(readStoredHistory);
  const decisionRef = useRef(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => {
      setIsOnline(false);
      setBackendConnected(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrateFromBackend() {
      const rates = await fetchMandiRates();
      if (!active) return;

      setBackendConnected(Boolean(rates.backendConnected));
      setAiConfigured(Boolean(rates.aiConfigured));
      if (rates.season) setSeason(rates.season);
      if (Array.isArray(rates.crops)) setCrops(rates.crops);
      if (Array.isArray(rates.districts)) setDistricts(rates.districts);
      if (Array.isArray(rates.moistureConditions)) {
        setMoistureConditions(rates.moistureConditions);
      }
      if (Array.isArray(rates.presets)) setPresets(rates.presets);

      if (rates.backendConnected) {
        const remote = await fetchRemoteHistory();
        if (active && Array.isArray(remote) && remote.length > 0) {
          setHistory((prev) => {
            const seen = new Set(prev.map((item) => item.id));
            const merged = [
              ...prev,
              ...remote.filter((item) => !seen.has(item.id)),
            ].slice(0, 20);
            try {
              localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(merged));
            } catch {
              // Ignore storage quota errors.
            }
            return merged;
          });
        }
      }
    }

    hydrateFromBackend();
    return () => {
      active = false;
    };
  }, [isOnline]);

  const persistHistory = useCallback((nextHistory) => {
    setHistory(nextHistory);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
    } catch {
      // Ignore storage quota errors.
    }
  }, []);

  const runAnalysis = useCallback(
    async (inputValues, { saveToHistory = false } = {}) => {
      const seq = ++requestSeqRef.current;
      setIsAnalyzing(true);
      try {
        const {
          advice: result,
          entry,
          backendConnected: ok,
        } = await analyzeOffer(inputValues, {
          crops,
          districts,
          moistureConditions,
        });

        if (seq !== requestSeqRef.current) return;

        setBackendConnected(ok);
        setAdvice(result);

        if (saveToHistory && entry) {
          setHistory((prev) => {
            if (prev.length > 0 && isSameInput(prev[0].input, entry.input)) {
              const updated = [entry, ...prev.slice(1)];
              try {
                localStorage.setItem(
                  HISTORY_STORAGE_KEY,
                  JSON.stringify(updated)
                );
              } catch {
                // Ignore storage errors.
              }
              return updated;
            }
            const nextHistory = [entry, ...prev].slice(0, 20);
            try {
              localStorage.setItem(
                HISTORY_STORAGE_KEY,
                JSON.stringify(nextHistory)
              );
            } catch {
              // Ignore storage errors.
            }
            return nextHistory;
          });
        }
      } finally {
        if (seq === requestSeqRef.current) {
          setIsAnalyzing(false);
        }
      }
    },
    [crops, districts, moistureConditions]
  );

  // Auto-calculate on load and whenever form inputs settle
  useEffect(() => {
    const timer = setTimeout(() => {
      runAnalysis(formData, { saveToHistory: false });
    }, 220);
    return () => clearTimeout(timer);
  }, [formData, runAnalysis]);

  const toggleLowDataMode = () => {
    setLowDataMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LOW_DATA_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors.
      }
      return next;
    });
  };

  const handleSelectPreset = (preset) => {
    setActivePresetId(preset.id);
    setFormData(preset.values);
    runAnalysis(preset.values, { saveToHistory: true });
  };

  const handleSelectCropFromTicker = (cropId) => {
    setActivePresetId('');
    setFormData((prev) => ({ ...prev, cropId }));
  };

  const handleFormChange = (nextForm) => {
    setActivePresetId('');
    setFormData(nextForm);
  };

  const handleSaveSnapshot = (event) => {
    event.preventDefault();
    runAnalysis(formData, { saveToHistory: true });
  };

  const handleLoadHistoryEntry = (entry) => {
    setActivePresetId('');
    setFormData(entry.input);
    setAdvice(entry.advice);
    requestAnimationFrame(() => {
      decisionRef.current?.scrollIntoView({
        behavior: lowDataMode ? 'auto' : 'smooth',
        block: 'nearest',
      });
    });
  };

  const handleClearHistory = () => {
    persistHistory([]);
    clearRemoteHistory();
  };

  return (
    <div
      className={`min-h-screen w-full bg-[#FAF8F5] text-[#1C1917] flex flex-col ${
        lowDataMode ? 'low-data' : ''
      }`}
    >
      <Navbar
        isOnline={isOnline}
        backendConnected={backendConnected}
        aiConfigured={aiConfigured}
        lowDataMode={lowDataMode}
        onToggleLowData={toggleLowDataMode}
      />

      <HeroBanner
        presets={presets}
        activePresetId={activePresetId}
        lowDataMode={lowDataMode}
        onSelectPreset={handleSelectPreset}
      />

      <MandiRatesTicker
        crops={crops}
        season={season}
        selectedCropId={formData.cropId}
        onSelectCrop={handleSelectCropFromTicker}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 mt-6 pb-8 space-y-6">
        <div
          id="analyzer"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-5">
            <AdvisorForm
              crops={crops}
              districts={districts}
              moistureConditions={moistureConditions}
              formData={formData}
              onChange={handleFormChange}
              onSaveSnapshot={handleSaveSnapshot}
              isAnalyzing={isAnalyzing}
              lowDataMode={lowDataMode}
            />
          </div>

          <div ref={decisionRef} className="lg:col-span-7">
            <DecisionDashboard
              advice={advice}
              offeredPrice={formData.offeredPrice}
              isAnalyzing={isAnalyzing}
              lowDataMode={lowDataMode}
            />
          </div>
        </div>

        <HistoryPanel
          history={history}
          lowDataMode={lowDataMode}
          onLoadEntry={handleLoadHistoryEntry}
          onClearHistory={handleClearHistory}
        />
      </main>

      <footer className="w-full border-t border-[#E7E5E4] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#57534E]">
          <span>
            Mandi-Sathi · Bihar {season} MSP &amp; Post-Harvest Advisory Portal
          </span>
          <span>Offline-Resilient Full-Stack Architecture</span>
        </div>
      </footer>
    </div>
  );
}

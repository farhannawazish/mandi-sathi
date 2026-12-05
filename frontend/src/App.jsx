import { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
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
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const requestSeqRef = useRef(0);
  const latestEntryRef = useRef(null);
  const historyButtonRef = useRef(null);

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

  const recordEntry = useCallback((entry) => {
    if (!entry) return;
    setHistory((prev) => {
      if (prev.length > 0 && isSameInput(prev[0].input, entry.input)) {
        return prev;
      }
      const nextHistory = [entry, ...prev].slice(0, 20);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
      } catch {
        // Ignore storage quota errors.
      }
      return nextHistory;
    });
  }, []);

  const runAnalysis = useCallback(
    async (inputValues, { saveImmediately = false } = {}) => {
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
        latestEntryRef.current = entry;

        if (saveImmediately) {
          recordEntry(entry);
        }
      } finally {
        if (seq === requestSeqRef.current) {
          setIsAnalyzing(false);
        }
      }
    },
    [crops, districts, moistureConditions, recordEntry]
  );

  // Single debounced analysis call per input change + settled history snapshot without duplicate API call
  useEffect(() => {
    const analyzeTimer = setTimeout(() => {
      runAnalysis(formData, { saveImmediately: false });
    }, 240);

    const historyTimer = setTimeout(() => {
      if (latestEntryRef.current && isSameInput(latestEntryRef.current.input, formData)) {
        recordEntry(latestEntryRef.current);
      }
    }, 1100);

    return () => {
      clearTimeout(analyzeTimer);
      clearTimeout(historyTimer);
    };
  }, [formData, runAnalysis, recordEntry]);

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
    runAnalysis(preset.values, { saveImmediately: true });
  };

  const handleFormChange = (nextForm) => {
    setActivePresetId('');
    setFormData(nextForm);
  };

  const handleLoadHistoryEntry = (entry) => {
    setActivePresetId('');
    setFormData(entry.input);
    setAdvice(entry.advice);
    latestEntryRef.current = entry;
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
        presets={presets}
        activePresetId={activePresetId}
        onSelectPreset={handleSelectPreset}
        isOnline={isOnline}
        backendConnected={backendConnected}
        aiConfigured={aiConfigured}
        lowDataMode={lowDataMode}
        onToggleLowData={toggleLowDataMode}
        historyCount={history.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyButtonRef={historyButtonRef}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <AdvisorForm
              crops={crops}
              districts={districts}
              formData={formData}
              onChange={handleFormChange}
            />
          </div>

          <div className="lg:col-span-7">
            <DecisionDashboard
              advice={advice}
              offeredPrice={formData.offeredPrice}
              isAnalyzing={isAnalyzing}
              lowDataMode={lowDataMode}
            />
          </div>
        </div>
      </main>

      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        returnFocusRef={historyButtonRef}
        history={history}
        lowDataMode={lowDataMode}
        onLoadEntry={handleLoadHistoryEntry}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}

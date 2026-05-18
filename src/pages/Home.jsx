import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MoonStar,
  TestTube2,
} from "lucide-react";
import Countdown from "../components/Countdown";
import MosqueScene from "../components/MosqueScene";
import MosqueSearch from "../components/MosqueSearch";
import PrayerCard from "../components/PrayerCard";
import VibeSwitcher from "../components/VibeSwitcher";
import {
  DEFAULT_MOSQUE_ID,
  demoMosque,
  getMosqueInfo,
  getTodayPrayerTimes,
  searchKosovoMosques,
  testMyMosqData,
} from "../api/myMosqService";
import {
  getCountdownToNextPrayer,
  getCurrentVibe,
  getDemoPrayerTimes,
  prayerOrder,
} from "../utils/prayerUtils";

const isDevelopment = import.meta.env.DEV;

const vibeStyles = {
  sabah: {
    background: "from-[#1f315c] via-[#b16884] to-[#f4c38b]",
    text: "text-slate-950",
    subtle: "text-slate-700",
    glass: "glass",
  },
  morning: {
    background: "from-[#c6e7ef] via-[#f5dfb8] to-[#f8f4e9]",
    text: "text-slate-950",
    subtle: "text-slate-700",
    glass: "glass",
  },
  midday: {
    background: "from-[#77c8e8] via-[#dff2f4] to-[#fff5ce]",
    text: "text-slate-950",
    subtle: "text-slate-700",
    glass: "glass",
  },
  afternoon: {
    background: "from-[#5369a7] via-[#e28c67] to-[#ffd29b]",
    text: "text-slate-950",
    subtle: "text-slate-700",
    glass: "glass",
  },
  aksham: {
    background: "from-[#141936] via-[#574173] to-[#c67861]",
    text: "text-white",
    subtle: "text-slate-200",
    glass: "glass-dark",
  },
  night: {
    background: "from-[#050816] via-[#102547] to-[#24434e]",
    text: "text-white",
    subtle: "text-slate-300",
    glass: "glass-dark",
  },
};

function getVibeStyle(vibe) {
  return vibeStyles[vibe] || vibeStyles.morning;
}

export default function Home() {
  const [mosques, setMosques] = useState([demoMosque]);
  const [selectedMosque, setSelectedMosque] = useState(demoMosque);
  const [prayerTimes, setPrayerTimes] = useState(getDemoPrayerTimes());
  const [loadingMosques, setLoadingMosques] = useState(false);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [hasTimesFromFallback, setHasTimesFromFallback] = useState(false);
  const [vibeMode, setVibeMode] = useState("auto");
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSearch = useCallback(async (term) => {
    setLoadingMosques(true);
    try {
      const results = await searchKosovoMosques(term);
      setMosques(results.length > 0 ? results : [demoMosque]);
    } catch (error) {
      console.warn("[MyMosq] Mosque search failed.", error);
      setMosques([demoMosque]);
    } finally {
      setLoadingMosques(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialMosque() {
      const mosque = await getMosqueInfo(DEFAULT_MOSQUE_ID);
      if (!cancelled) setSelectedMosque(mosque);
    }

    loadInitialMosque();
    handleSearch("");

    return () => {
      cancelled = true;
    };
  }, [handleSearch]);

  useEffect(() => {
    let cancelled = false;

    async function loadPrayerTimes() {
      const mosqueId = selectedMosque?.mosqueId || selectedMosque?.id || DEFAULT_MOSQUE_ID;
      setLoadingTimes(true);
      setHasTimesFromFallback(false);

      try {
        const times = await getTodayPrayerTimes(mosqueId, new Date());
        if (!cancelled) {
          setPrayerTimes(times || getDemoPrayerTimes());
          setHasTimesFromFallback(!times || Boolean(times.__fromFallback));
        }
      } catch (error) {
        console.warn("[MyMosq] Prayer times failed.", error);
        if (!cancelled) {
          setPrayerTimes(getDemoPrayerTimes());
          setHasTimesFromFallback(true);
        }
      } finally {
        if (!cancelled) setLoadingTimes(false);
      }
    }

    loadPrayerTimes();

    return () => {
      cancelled = true;
    };
  }, [selectedMosque]);

  const autoVibe = useMemo(() => getCurrentVibe(prayerTimes, now), [now, prayerTimes]);
  const activeVibe = vibeMode === "auto" ? autoVibe : vibeMode;
  const vibeStyle = getVibeStyle(activeVibe);
  const countdownInfo = useMemo(
    () => getCountdownToNextPrayer(prayerTimes, now),
    [now, prayerTimes]
  );

  return (
    <motion.main
      className={`min-h-screen overflow-hidden bg-gradient-to-br ${vibeStyle.background} ${vibeStyle.text}`}
      initial={{ opacity: 0.8 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <div className="pointer-events-none fixed inset-0 opacity-40 mix-blend-soft-light">
        <div className="absolute left-[-12rem] top-[-10rem] h-[26rem] w-[26rem] rounded-full bg-white/35 blur-3xl" />
        <div className="absolute bottom-[-12rem] right-[-8rem] h-[28rem] w-[28rem] rounded-full bg-teal-200/30 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`${vibeStyle.glass} grid h-11 w-11 place-items-center rounded-full`}>
              <MoonStar className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${vibeStyle.subtle}`}>
                MyMosq
              </p>
              <h1 className="text-xl font-bold sm:text-2xl">Kosova Prayer Times</h1>
            </div>
          </div>
        </header>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
          <MosqueSearch
            mosques={mosques}
            selectedMosque={selectedMosque}
            onSearch={handleSearch}
            onSelect={setSelectedMosque}
            glassClass={vibeStyle.glass}
          />

          {isDevelopment ? (
            <div className={`${vibeStyle.glass} rounded-2xl p-2`}>
              <button
                type="button"
                onClick={testMyMosqData}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-white/20"
              >
                <TestTube2 className="h-4 w-4" aria-hidden="true" />
                Test MyMosq Data
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-8 grid flex-1 gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <MosqueScene vibe={activeVibe} />

          <section className={`${vibeStyle.glass} rounded-3xl p-5 sm:p-6`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={`text-sm font-semibold uppercase tracking-[0.2em] ${vibeStyle.subtle}`}>
                  {selectedMosque?.city || "Kosovo"}
                </p>
                <h2 className="mt-2 text-3xl font-bold">
                  {selectedMosque?.name || "Xhamia"}
                </h2>
                <p className={`mt-2 text-sm ${vibeStyle.subtle}`}>
                  {[selectedMosque?.municipality, selectedMosque?.address]
                    .filter(Boolean)
                    .join(" - ") || "Orari ditor i namazit"}
                </p>
              </div>

              {loadingTimes ? (
                <Loader2 className="h-6 w-6 animate-spin opacity-75" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-6 w-6 opacity-75" aria-hidden="true" />
              )}
            </div>

            <Countdown countdownInfo={countdownInfo} />

            {hasTimesFromFallback ? (
              <div className="mt-4 flex items-start gap-3 rounded-2xl bg-amber-300/20 p-4">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <p className="text-sm">
                  Nuk u gjetën oraret për këtë xhami. Po shfaqen orare demo.
                </p>
              </div>
            ) : null}

            {loadingMosques ? (
              <p className="mt-4 text-sm opacity-75">Duke kërkuar xhami...</p>
            ) : null}
          </section>
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {prayerOrder.map((key) => (
            <PrayerCard
              key={key}
              prayerKey={key}
              time={prayerTimes?.[key]}
              active={countdownInfo.nextPrayer?.key === key}
              glassClass={vibeStyle.glass}
            />
          ))}
        </section>

        <div className="mt-5 pb-6">
          <VibeSwitcher
            mode={vibeMode}
            onChange={setVibeMode}
            glassClass={vibeStyle.glass}
          />
        </div>
      </div>
    </motion.main>
  );
}

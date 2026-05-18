import { motion } from "framer-motion";
import { Clock, Sunrise, Sunset } from "lucide-react";
import { prayerLabels } from "../utils/prayerUtils";

const iconMap = {
  fajr: Sunrise,
  sunrise: Sunrise,
  dhuhr: Clock,
  asr: Clock,
  maghrib: Sunset,
  isha: Sunset,
};

export default function PrayerCard({ prayerKey, time, active, glassClass }) {
  const Icon = iconMap[prayerKey] || Clock;

  return (
    <motion.article
      className={`${glassClass} min-h-28 rounded-2xl p-4 transition ${
        active ? "ring-2 ring-white/70" : ""
      }`}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-white/22">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        {active ? (
          <span className="rounded-full bg-white/25 px-3 py-1 text-xs font-semibold">
            Radhës
          </span>
        ) : null}
      </div>
      <p className="mt-5 text-sm font-medium opacity-75">{prayerLabels[prayerKey]}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{time || "--:--"}</p>
    </motion.article>
  );
}

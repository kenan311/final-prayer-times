const PRAYER_ORDER = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

const PRAYER_LABELS = {
  fajr: "Sabahu",
  sunrise: "Lindja",
  dhuhr: "Dreka",
  asr: "Ikindia",
  maghrib: "Akshami",
  isha: "Jacia",
};

const FIELD_ALIASES = {
  fajr: [
    "fajr",
    "Fajr",
    "Sabah",
    "sabah",
    "fajrStart",
    "FajrStart",
    "fajrAdhan",
    "FajrAdhan",
  ],
  sunrise: ["sunrise", "Sunrise", "Lindja", "lindja", "shuruq", "Shuruq"],
  dhuhr: ["dhuhr", "Dhuhr", "Zuhr", "Dreka", "dreka", "dhuhrTime", "DhuhrTime"],
  asr: ["asr", "Asr", "Ikindia", "ikindia", "asrTime", "AsrTime"],
  maghrib: [
    "maghrib",
    "Maghrib",
    "Aksham",
    "aksham",
    "maghribTime",
    "MaghribTime",
  ],
  isha: ["isha", "Isha", "Jacia", "jacia", "ishaTime", "IshaTime"],
};

const pad = (value) => String(value).padStart(2, "0");

export function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  return `${year}${month}${day}`;
}

export function parsePrayerTime(time, baseDate = new Date()) {
  if (!time || typeof time !== "string") return null;

  const match = time.trim().match(/(\d{1,2})[:.](\d{2})/);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;

  const parsed = new Date(baseDate);
  parsed.setHours(hours, minutes, 0, 0);
  return parsed;
}

export function normalizePrayerTimes(payload = {}) {
  const normalized = {};

  PRAYER_ORDER.forEach((key) => {
    const aliases = FIELD_ALIASES[key];
    const value = aliases.map((alias) => payload?.[alias]).find(Boolean);
    if (value) normalized[key] = normalizeTimeString(value);
  });

  const hasEnoughTimes = ["fajr", "dhuhr", "asr", "maghrib", "isha"].every(
    (key) => normalized[key]
  );

  return hasEnoughTimes ? normalized : null;
}

export function normalizeTimeString(value) {
  if (value instanceof Date) {
    return `${pad(value.getHours())}:${pad(value.getMinutes())}`;
  }

  const raw = String(value).trim();
  const match = raw.match(/(\d{1,2})[:.](\d{2})/);
  if (!match) return raw;

  return `${pad(Number(match[1]))}:${pad(Number(match[2]))}`;
}

export function getDemoPrayerTimes() {
  return {
    fajr: "04:10",
    sunrise: "05:45",
    dhuhr: "12:35",
    asr: "16:30",
    maghrib: "19:55",
    isha: "21:25",
  };
}

export function getNextPrayer(prayerTimes, currentTime = new Date()) {
  if (!prayerTimes) return null;

  const todaysPrayers = PRAYER_ORDER.filter((key) => key !== "sunrise")
    .map((key) => ({
      key,
      label: PRAYER_LABELS[key],
      time: prayerTimes[key],
      date: parsePrayerTime(prayerTimes[key], currentTime),
    }))
    .filter((item) => item.date);

  const nextToday = todaysPrayers.find((item) => item.date > currentTime);

  if (nextToday) return nextToday;

  const tomorrow = new Date(currentTime);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const fajrTomorrow = parsePrayerTime(prayerTimes.fajr, tomorrow);

  return {
    key: "fajr",
    label: PRAYER_LABELS.fajr,
    time: prayerTimes.fajr,
    date: fajrTomorrow,
  };
}

export function getCountdownToNextPrayer(prayerTimes, currentTime = new Date()) {
  const nextPrayer = getNextPrayer(prayerTimes, currentTime);
  if (!nextPrayer?.date) {
    return {
      nextPrayer: null,
      countdown: "00:00:00",
    };
  }

  const diff = Math.max(0, nextPrayer.date.getTime() - currentTime.getTime());
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    nextPrayer,
    countdown: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
  };
}

export function getCurrentVibe(prayerTimes, currentTime = new Date()) {
  if (!prayerTimes) return "morning";

  const fajr = parsePrayerTime(prayerTimes.fajr, currentTime);
  const sunrise = parsePrayerTime(prayerTimes.sunrise, currentTime);
  const dhuhr = parsePrayerTime(prayerTimes.dhuhr, currentTime);
  const asr = parsePrayerTime(prayerTimes.asr, currentTime);
  const maghrib = parsePrayerTime(prayerTimes.maghrib, currentTime);
  const isha = parsePrayerTime(prayerTimes.isha, currentTime);

  if (fajr && sunrise && currentTime >= fajr && currentTime < sunrise) {
    return "sabah";
  }

  if (sunrise && dhuhr && currentTime >= sunrise && currentTime < dhuhr) {
    return "morning";
  }

  if (dhuhr && asr && currentTime >= dhuhr && currentTime < asr) {
    return "midday";
  }

  if (asr && maghrib && currentTime >= asr && currentTime < maghrib) {
    return "afternoon";
  }

  if (maghrib && isha && currentTime >= maghrib && currentTime < isha) {
    return "aksham";
  }

  if ((isha && currentTime >= isha) || (fajr && currentTime < fajr)) {
    return "night";
  }

  return "night";
}

export const prayerLabels = PRAYER_LABELS;
export const prayerOrder = PRAYER_ORDER;

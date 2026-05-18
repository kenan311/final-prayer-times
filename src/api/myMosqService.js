import { collection, doc, getDoc, getDocs, limit, query } from "firebase/firestore";
import { db } from "./firebase";
import {
  formatDateKey,
  getDemoPrayerTimes,
  normalizePrayerTimes,
} from "../utils/prayerUtils";
import { fallbackPrayerTimes1840May2026 } from "../data/fallbackPrayerTimes1840May2026";

export const DEFAULT_MOSQUE_ID = "1840";
export const REAL_MAY_2026_FALLBACK_SOURCE = "my-mosq-1840-may-2026";

export const demoMosque = {
  id: DEFAULT_MOSQUE_ID,
  mosqueId: DEFAULT_MOSQUE_ID,
  name: "Xhamia",
  city: "Kosovo",
  municipality: "Kosovo",
  country: "xk",
  address: "",
};

const MOSQUE_SEARCH_LIMIT = 500;
let mosqueCache = null;

const markFallback = (value) => {
  Object.defineProperty(value, "__fromFallback", {
    value: true,
    enumerable: false,
  });
  return value;
};

const markFallbackSource = (value, source) => {
  Object.defineProperty(value, "__fallbackSource", {
    value: source,
    enumerable: false,
  });
  return value;
};

const warnWithContext = (message, error, context = {}) => {
  console.warn(`[MyMosq] ${message}`, {
    ...context,
    error: error?.message ?? error,
  });
};

const readValue = (data, aliases) =>
  aliases.map((alias) => data?.[alias]).find((value) => value !== undefined && value !== null);

const normalizeMosque = (id, data = {}) => {
  const mosqueId = String(id);
  const externalMosqueId = readValue(data, ["mosqueId", "id", "MosqueId"]);

  return {
    id: mosqueId,
    mosqueId,
    externalMosqueId,
    name:
      readValue(data, ["name", "Name", "mosqueName", "MosqueName", "title"]) ||
      "Xhamia",
    city: readValue(data, ["city", "City", "town", "Town"]) || "Kosovo",
    municipality:
      readValue(data, ["municipality", "Municipality", "komuna", "Komuna"]) || "",
    country: readValue(data, ["country", "Country", "countryCode", "CountryCode"]) || "",
    address: readValue(data, ["address", "Address", "street", "Street"]) || "",
    raw: data,
  };
};

const isKosovoMosque = (mosque) => {
  const raw = mosque.raw || {};
  const directCountry = String(
    mosque.country ||
      raw.country ||
      raw.Country ||
      raw.countryCode ||
      raw.CountryCode ||
      ""
  ).toLowerCase();

  const locationText = [
    mosque.city,
    mosque.municipality,
    mosque.address,
    raw.state,
    raw.State,
    raw.region,
    raw.Region,
    raw.municipality,
    raw.Municipality,
    raw.country,
    raw.Country,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return (
    directCountry === "xk" ||
    directCountry === "kosovo" ||
    directCountry === "kosova" ||
    locationText.includes("kosovo") ||
    locationText.includes("kosova")
  );
};

const matchesSearch = (mosque, term) => {
  const normalizedTerm = term.trim().toLowerCase();
  if (!normalizedTerm) return true;

  return [
    mosque.id,
    mosque.mosqueId,
    mosque.externalMosqueId,
    mosque.name,
    mosque.city,
    mosque.municipality,
    mosque.address,
  ]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(normalizedTerm));
};

const getDateCandidates = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return [
    `${year}${month}${day}`,
    `${year}-${month}-${day}`,
    `${day}.${month}.${year}`,
    `${day}/${month}/${year}`,
    `${month}-${day}`,
    `${month}${day}`,
    `${Number(day)}`,
  ];
};

const findRecordInArray = (items, date) => {
  const [dateKey, dashedDate] = getDateCandidates(date);
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return items.find((item) => {
    const itemDate =
      item?.date ||
      item?.Date ||
      item?.dateKey ||
      item?.DateKey ||
      item?.dayDate ||
      item?.DayDate;

    if (itemDate && [dateKey, dashedDate].includes(String(itemDate))) return true;

    const itemDay = Number(item?.day ?? item?.Day ?? item?.dateOfMonth);
    const itemMonth = Number(item?.month ?? item?.Month);

    return itemDay === day && itemMonth === month;
  });
};

const findTodayRecord = (calendar, date) => {
  if (!calendar) return null;

  const candidates = getDateCandidates(date);

  for (const key of candidates) {
    if (calendar[key]) return calendar[key];
  }

  const monthKey = String(date.getMonth() + 1).padStart(2, "0");
  const dayKey = String(date.getDate()).padStart(2, "0");
  const monthlyRecord =
    calendar?.months?.[monthKey]?.[dayKey] ||
    calendar?.Months?.[monthKey]?.[dayKey] ||
    calendar?.[monthKey]?.[dayKey];

  if (monthlyRecord) return monthlyRecord;

  const nestedCollections = [
    calendar.days,
    calendar.Days,
    calendar.calendar,
    calendar.Calendar,
    calendar.prayerTimes,
    calendar.PrayerTimes,
    calendar.times,
    calendar.Times,
    calendar.data,
    calendar.Data,
  ];

  for (const collectionValue of nestedCollections) {
    if (!collectionValue) continue;

    if (Array.isArray(collectionValue)) {
      const record = findRecordInArray(collectionValue, date);
      if (record) return record;
    }

    if (typeof collectionValue === "object") {
      const record = findTodayRecord(collectionValue, date);
      if (record) return record;
    }
  }

  if (Array.isArray(calendar)) {
    return findRecordInArray(calendar, date);
  }

  return calendar;
};

const getFallbackPrayerTimes = () => markFallback(getDemoPrayerTimes());

const getRealMay2026FallbackPrayerTimes = (mosqueId, date) => {
  if (String(mosqueId) !== DEFAULT_MOSQUE_ID) return null;

  const dateKey = new Intl.DateTimeFormat("sv-SE").format(date);
  const record = fallbackPrayerTimes1840May2026.find((item) => item.date === dateKey);
  const prayerTimes = normalizePrayerTimes(record);

  if (!prayerTimes) return null;

  const enriched = {
    ...prayerTimes,
    date: record.date,
    hijri: record.hijri,
    day: record.day,
  };

  return markFallbackSource(markFallback(enriched), REAL_MAY_2026_FALLBACK_SOURCE);
};

const getBestFallbackPrayerTimes = (mosqueId, date) =>
  getRealMay2026FallbackPrayerTimes(mosqueId, date) || getFallbackPrayerTimes();

export async function getMosqueInfo(mosqueId = DEFAULT_MOSQUE_ID) {
  try {
    const mosqueRef = doc(db, "mosques", String(mosqueId));
    const snapshot = await getDoc(mosqueRef);

    if (!snapshot.exists()) {
      console.warn(`[MyMosq] Mosque not found at mosques/${mosqueId}`);
      return String(mosqueId) === DEFAULT_MOSQUE_ID
        ? markFallback({ ...demoMosque })
        : markFallback({ ...demoMosque, id: String(mosqueId), mosqueId: String(mosqueId) });
    }

    return normalizeMosque(snapshot.id, snapshot.data());
  } catch (error) {
    warnWithContext("Failed to load mosque info.", error, {
      path: `mosques/${mosqueId}`,
    });
    return markFallback({ ...demoMosque, id: String(mosqueId), mosqueId: String(mosqueId) });
  }
}

export async function getYearlyPrayerCalendar(
  mosqueId = DEFAULT_MOSQUE_ID,
  year = new Date().getFullYear()
) {
  const path = `yearlyCalendars/${year}/mosques/${mosqueId}`;

  try {
    const calendarRef = doc(
      db,
      "yearlyCalendars",
      String(year),
      "mosques",
      String(mosqueId)
    );
    const snapshot = await getDoc(calendarRef);

    if (!snapshot.exists()) {
      console.warn(`[MyMosq] Yearly calendar not found at ${path}`);
      return null;
    }

    return {
      id: snapshot.id,
      path,
      data: snapshot.data(),
    };
  } catch (error) {
    warnWithContext("Failed to load yearly prayer calendar.", error, { path });
    return null;
  }
}

export async function getTodayPrayerTimes(mosqueId = DEFAULT_MOSQUE_ID, date = new Date()) {
  const year = date.getFullYear();
  const yearlyCalendar = await getYearlyPrayerCalendar(mosqueId, year);

  if (!yearlyCalendar?.data) {
    console.warn(
      `[MyMosq] Nuk u gjeten oraret per xhamine ${mosqueId}. Showing fallback times.`
    );
    return getBestFallbackPrayerTimes(mosqueId, date);
  }

  const todayRecord = findTodayRecord(yearlyCalendar.data, date);
  const prayerTimes = normalizePrayerTimes(todayRecord);

  if (!prayerTimes) {
    console.warn("[MyMosq] Calendar loaded, but today's prayer fields were not recognized.", {
      mosqueId,
      year,
      dateKey: formatDateKey(date),
      path: yearlyCalendar.path,
      sample: todayRecord,
    });
    return getBestFallbackPrayerTimes(mosqueId, date);
  }

  return prayerTimes;
}

export async function searchKosovoMosques(term = "") {
  const normalizedTerm = term.trim();
  const results = new Map();

  try {
    if (!mosqueCache) {
      const snapshot = await getDocs(
        query(collection(db, "mosques"), limit(MOSQUE_SEARCH_LIMIT))
      );

      mosqueCache = snapshot.docs
        .map((item) => normalizeMosque(item.id, item.data()))
        .filter(isKosovoMosque)
        .sort((a, b) => a.name.localeCompare(b.name));
    }

    mosqueCache
      .filter((mosque) => matchesSearch(mosque, normalizedTerm))
      .forEach((mosque) => results.set(mosque.id, mosque));

    if (/^\d+$/.test(normalizedTerm)) {
      const exactMosque = await getMosqueInfo(normalizedTerm);
      if (exactMosque && isKosovoMosque(exactMosque)) {
        results.set(exactMosque.id, exactMosque);
      }
    }
  } catch (error) {
    warnWithContext("Failed to search mosques collection.", error, {
      path: "mosques",
      limit: MOSQUE_SEARCH_LIMIT,
    });
  }

  if (matchesSearch(demoMosque, normalizedTerm)) {
    results.set(demoMosque.id, demoMosque);
  }

  return Array.from(results.values());
}

export async function testMyMosqData() {
  const year = "2026";
  const mosqueId = DEFAULT_MOSQUE_ID;
  const mosquePath = `mosques/${mosqueId}`;
  const calendarPath = `yearlyCalendars/${year}/mosques/${mosqueId}`;

  console.group("[MyMosq] Test MyMosq Data");

  try {
    const mosqueSnapshot = await getDoc(doc(db, "mosques", mosqueId));
    console.info(mosquePath, {
      exists: mosqueSnapshot.exists(),
      data: mosqueSnapshot.exists() ? mosqueSnapshot.data() : null,
    });
  } catch (error) {
    console.error(`[MyMosq] Failed ${mosquePath}`, error);
  }

  try {
    const calendarSnapshot = await getDoc(
      doc(db, "yearlyCalendars", year, "mosques", mosqueId)
    );
    console.info(calendarPath, {
      exists: calendarSnapshot.exists(),
      data: calendarSnapshot.exists() ? calendarSnapshot.data() : null,
    });
  } catch (error) {
    console.error(`[MyMosq] Failed ${calendarPath}`, error);
  }

  console.groupEnd();
}

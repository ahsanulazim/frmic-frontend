export type TrafficSource = "facebook" | "google" | "youtube" | "organic";

export interface TrafficAttribution {
  source: TrafficSource;
  utmCampaign: string;
  capturedAt: number;
}

const STORAGE_KEY = "frmic_attribution";
const ATTRIBUTION_WINDOW_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const detectTrafficSource = (): {
  source: TrafficSource;
  utmCampaign: string;
  hasExplicitSignal: boolean;
} => {
  if (typeof window === "undefined") {
    return { source: "organic", utmCampaign: "", hasExplicitSignal: false };
  }

  const params = new URLSearchParams(window.location.search);
  const utmSource = (params.get("utm_source") || "").toLowerCase().trim();
  const utmCampaign = (params.get("utm_campaign") || "").trim();
  const hasFbclid = params.has("fbclid");
  const hasGclid = params.has("gclid");
  const referrer = (document.referrer || "").toLowerCase();

  if (
    hasFbclid ||
    utmSource.includes("facebook") ||
    utmSource === "fb" ||
    utmSource.includes("instagram") ||
    utmSource === "ig" ||
    referrer.includes("facebook.com") ||
    referrer.includes("instagram.com")
  ) {
    return { source: "facebook", utmCampaign, hasExplicitSignal: true };
  }

  if (
    utmSource.includes("youtube") ||
    utmSource === "yt" ||
    referrer.includes("youtube.com") ||
    referrer.includes("youtu.be")
  ) {
    return { source: "youtube", utmCampaign, hasExplicitSignal: true };
  }

  if (
    hasGclid ||
    utmSource.includes("google") ||
    referrer.includes("google.")
  ) {
    return { source: "google", utmCampaign, hasExplicitSignal: true };
  }

  return { source: "organic", utmCampaign, hasExplicitSignal: false };
};

export const getStoredTrafficAttribution = (): TrafficAttribution | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TrafficAttribution;
    if (
      !parsed?.source ||
      typeof parsed.capturedAt !== "number" ||
      Date.now() - parsed.capturedAt > ATTRIBUTION_WINDOW_MS
    ) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const captureTrafficAttribution = (): TrafficAttribution => {
  const detected = detectTrafficSource();
  const existing = getStoredTrafficAttribution();

  // Overwrite if user arrived with an explicit campaign/referrer, or if nothing stored yet
  if (detected.hasExplicitSignal || !existing) {
    const next: TrafficAttribution = {
      source: detected.source,
      utmCampaign: detected.utmCampaign || existing?.utmCampaign || "",
      capturedAt: Date.now(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    return next;
  }

  return existing;
};

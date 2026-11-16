export interface TrackingData { [key: string]: string }

const TRACKING_KEY = "cfa_tracking";
const NEXT_STEP_KEY = "cfa_next_step";

function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

export function captureTracking(): TrackingData {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const data: TrackingData = {};
  params.forEach((value, key) => {
    if (key.startsWith("utm_") || key === "fbclid" || key === "gclid") {
      data[key] = value;
    }
  });
  if (document.referrer) data.referrer = document.referrer;
  data.landing_url = window.location.href;
  const fbp = getCookie("_fbp");
  if (fbp) data._fbp = fbp;
  const fbc = getCookie("_fbc");
  if (fbc) data._fbc = fbc;
  try {
    sessionStorage.setItem(TRACKING_KEY, JSON.stringify(data));
  } catch {
    // sessionStorage unavailable — tracking is best-effort
  }
  return data;
}

export function getStoredTracking(): TrackingData {
  try {
    return JSON.parse(sessionStorage.getItem(TRACKING_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function storeNextStep(step: string) {
  try {
    sessionStorage.setItem(NEXT_STEP_KEY, step);
  } catch {
    // ignore
  }
}

export function getNextStep(): string | null {
  try {
    return sessionStorage.getItem(NEXT_STEP_KEY);
  } catch {
    return null;
  }
}

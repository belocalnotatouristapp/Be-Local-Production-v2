// Lightweight client-side telemetry for the map screen.
// Buffers events in memory + localStorage so we can debug timeouts
// and Mapbox failures without a backend.

export type MapTelemetryEvent = {
  ts: number;          // epoch ms
  t: number;           // ms since session start
  type: string;        // e.g. "map:init", "map:load", "map:error", "user:zoom_in"
  data?: Record<string, unknown>;
};

const STORAGE_KEY = "belocal:map-telemetry";
const MAX_EVENTS = 200;

const sessionStart = Date.now();
const buffer: MapTelemetryEvent[] = [];

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(buffer.slice(-MAX_EVENTS)));
  } catch {
    // ignore quota / SSR
  }
}

export function logMapEvent(type: string, data?: Record<string, unknown>) {
  const evt: MapTelemetryEvent = {
    ts: Date.now(),
    t: Date.now() - sessionStart,
    type,
    ...(data ? { data } : {}),
  };
  buffer.push(evt);
  if (buffer.length > MAX_EVENTS) buffer.splice(0, buffer.length - MAX_EVENTS);
  // Tagged console output for live debugging
  // eslint-disable-next-line no-console
  console.info(`[map-telemetry] +${evt.t}ms ${type}`, data ?? "");
  persist();
}

export function getMapTelemetry(): MapTelemetryEvent[] {
  return [...buffer];
}

export function clearMapTelemetry() {
  buffer.length = 0;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

// Expose a tiny debug helper in the browser console
if (typeof window !== "undefined") {
  (window as unknown as { __belocalMapTelemetry?: unknown }).__belocalMapTelemetry = {
    get: getMapTelemetry,
    clear: clearMapTelemetry,
  };
}

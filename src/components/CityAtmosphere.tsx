import type { CityIdentity } from "@/lib/cityThemes";

/**
 * Lightweight atmospheric overlay tied to city identity.
 * Pure CSS gradients — no canvas, no JS animation loop.
 * Sits above the map but below HUD / particles, ignores pointer events.
 *
 * Adds:
 *  - Subtle skyline vignette at the bottom (city silhouette feel)
 *  - Ambient top glow that reflects the city's tint
 *  - Soft horizon haze (warmer by day, cooler/neon by night)
 */
export function CityAtmosphere({
  city,
  isNight,
}: {
  city: CityIdentity;
  isNight: boolean;
}) {
  const palette = isNight ? city.palette.night : city.palette.day;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[2] transition-opacity duration-[1200ms]"
      aria-hidden="true"
    >
      {/* Top ambient glow — city tint pours down from the sky */}
      <div
        className="absolute inset-x-0 top-0 h-[45%] transition-opacity duration-[1200ms]"
        style={{
          background: `linear-gradient(to bottom, ${palette.glow}, transparent)`,
          opacity: isNight ? 0.55 : 0.32,
          mixBlendMode: isNight ? "screen" : "soft-light",
        }}
      />
      {/* Horizon haze band */}
      <div
        className="absolute inset-x-0 top-[40%] h-[20%] transition-opacity duration-[1200ms]"
        style={{
          background: `linear-gradient(to bottom, transparent, ${palette.tint}22, transparent)`,
          opacity: isNight ? 0.6 : 0.4,
          mixBlendMode: isNight ? "screen" : "multiply",
        }}
      />
      {/* Bottom skyline vignette — gives the map a grounded city silhouette */}
      <div
        className="absolute inset-x-0 bottom-0 h-[35%] transition-opacity duration-[1200ms]"
        style={{
          background: `linear-gradient(to top, ${palette.background}cc 0%, ${palette.tint}33 35%, transparent 100%)`,
          opacity: isNight ? 0.7 : 0.45,
          mixBlendMode: isNight ? "multiply" : "soft-light",
        }}
      />
    </div>
  );
}

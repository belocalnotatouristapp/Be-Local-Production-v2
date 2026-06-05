import type { CityIdentity } from "@/lib/cityThemes";

/**
 * Lightweight atmospheric overlay tied to city identity.
 * Pure CSS gradients — no canvas, no JS animation loop.
 * Sits above the map but below HUD / particles, ignores pointer events.
 *
 * Tuned to ENHANCE the map, not hide it:
 *  - Very soft top tint (city color bleeds from sky)
 *  - Thin horizon haze band
 *  - Subtle bottom vignette to ground the view
 * All opacities are intentionally low so real Mapbox geography stays readable.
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
      {/* Top ambient glow — light city tint from the sky */}
      <div
        className="absolute inset-x-0 top-0 h-[32%] transition-opacity duration-[1200ms]"
        style={{
          background: `linear-gradient(to bottom, ${palette.glow}, transparent)`,
          opacity: isNight ? 0.28 : 0.14,
          mixBlendMode: isNight ? "screen" : "soft-light",
        }}
      />
      {/* Horizon haze band — very thin */}
      <div
        className="absolute inset-x-0 top-[44%] h-[14%] transition-opacity duration-[1200ms]"
        style={{
          background: `linear-gradient(to bottom, transparent, ${palette.tint}18, transparent)`,
          opacity: isNight ? 0.32 : 0.18,
          mixBlendMode: isNight ? "screen" : "soft-light",
        }}
      />
      {/* Bottom skyline vignette — keeps map readable, just grounds the frame */}
      <div
        className="absolute inset-x-0 bottom-0 h-[26%] transition-opacity duration-[1200ms]"
        style={{
          background: `linear-gradient(to top, ${palette.background}80 0%, ${palette.tint}18 40%, transparent 100%)`,
          opacity: isNight ? 0.42 : 0.22,
          mixBlendMode: isNight ? "multiply" : "soft-light",
        }}
      />
    </div>
  );
}

import { useMemo } from "react";
import type { CityIdentity } from "@/lib/cityThemes";

/**
 * Ambient particle layer for city identity.
 * GPU-accelerated CSS animations only (no canvas) — keeps it cheap on mobile.
 */
export function CityParticles({ city, isNight }: { city: CityIdentity; isNight: boolean }) {
  const palette = isNight ? city.palette.night : city.palette.day;

  const particles = useMemo(() => {
    const count = city.particles === "neon" ? 18 : city.particles === "wheat" ? 12 : 14;
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size:
        city.particles === "neon"
          ? 1.5 + Math.random() * 2.5
          : city.particles === "wheat"
            ? 3 + Math.random() * 3
            : 1.2 + Math.random() * 2,
      delay: Math.random() * 6,
      duration: 10 + Math.random() * 10,
      drift: (Math.random() - 0.5) * 60,
    }));
  }, [city.particles]);

  return (
    <div className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
      {/* Ambient radial glow tied to city identity — soft, never covers the map */}
      <div
        className="absolute inset-0 transition-opacity duration-[1200ms]"
        style={{
          background: `radial-gradient(ellipse at 50% 30%, ${palette.glow}, transparent 55%)`,
          opacity: isNight ? 0.28 : 0.16,
          mixBlendMode: isNight ? "screen" : "soft-light",
        }}
      />

      {/* Particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: palette.particle,
            boxShadow:
              city.particles === "neon"
                ? `0 0 ${p.size * 3}px ${palette.particle}`
                : `0 0 ${p.size * 1.5}px ${palette.particle}`,
            animation: `belocal-drift ${p.duration}s ease-in-out ${p.delay}s infinite`,
            ["--drift" as string]: `${p.drift}px`,
            opacity: 0,
            willChange: "transform, opacity",
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

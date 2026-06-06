import { useRouter } from "@tanstack/react-router";

interface ErrorFallbackProps {
  error: Error;
  reset?: () => void;
  title?: string;
  hint?: string;
}

/**
 * Mobile-safe error fallback used by route errorComponents.
 * Avoids white screens, offers retry + home.
 */
export function ErrorFallback({ error, reset, title, hint }: ErrorFallbackProps) {
  const router = useRouter();
  const isOffline = typeof navigator !== "undefined" && !navigator.onLine;

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6 py-10">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-destructive/15 flex items-center justify-center">
          <span className="text-2xl">⚠️</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          {title ?? (isOffline ? "Sin conexión" : "Algo salió mal")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {hint ?? (isOffline
            ? "Revisa tu conexión a internet e inténtalo de nuevo."
            : "Reintenta o vuelve al inicio.")}
        </p>
        {import.meta.env.DEV && error?.message && (
          <pre className="mt-4 max-h-32 overflow-auto rounded-md bg-muted p-2 text-left font-mono text-[11px] text-destructive">
            {error.message}
          </pre>
        )}
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset?.();
            }}
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground active:scale-95 transition-transform"
          >
            Reintentar
          </button>
          <a
            href="/"
            className="rounded-full border border-border bg-card px-5 py-2 text-sm font-medium"
          >
            Inicio
          </a>
        </div>
      </div>
    </div>
  );
}

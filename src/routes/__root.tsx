import { Outlet, Link, createRootRouteWithContext, HeadContent, Scripts, useLocation } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ErrorFallback } from "@/components/ErrorFallback";
import appCss from "../styles.css?url";

interface RouterContext {
  queryClient: QueryClient;
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Página no encontrada</h2>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}

function RootErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  return <ErrorFallback error={error} reset={reset} />;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Be Local not Tourist — Siéntete parte de la ciudad" },
      {
        name: "description",
        content:
          "Descubre tu ciudad como un local. Lugares seguros, recomendaciones reales y experiencias auténticas.",
      },
      { property: "og:title", content: "Be Local not Tourist — Siéntete parte de la ciudad" },
      { name: "twitter:title", content: "Be Local not Tourist — Siéntete parte de la ciudad" },
      { name: "description", content: "Vive Local es una app móvil que te ayuda a explorar ciudades como un local, priorizando seguridad y descubrimientos auténticos." },
      { property: "og:description", content: "Vive Local es una app móvil que te ayuda a explorar ciudades como un local, priorizando seguridad y descubrimientos auténticos." },
      { name: "twitter:description", content: "Vive Local es una app móvil que te ayuda a explorar ciudades como un local, priorizando seguridad y descubrimientos auténticos." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/5dc8224e-b345-4a0e-986b-a24efe3e1a38/id-preview-a747f5d9--14933904-75e7-46fa-b273-633f7c7730bc.lovable.app-1780731688279.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/5dc8224e-b345-4a0e-986b-a24efe3e1a38/id-preview-a747f5d9--14933904-75e7-46fa-b273-633f7c7730bc.lovable.app-1780731688279.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: AppLayout,
  notFoundComponent: NotFoundComponent,
  errorComponent: RootErrorComponent,
});

function AppLayout() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
    </QueryClientProvider>
  );
}

function AppShell() {
  const loc = useLocation();
  const qc = useQueryClient();
  const fullBleed = loc.pathname === "/map";

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      qc.invalidateQueries();
    });
    return () => sub.subscription.unsubscribe();
  }, [qc]);

  if (fullBleed) {
    return (
      <div className="fixed inset-0 w-screen h-[100dvh] overflow-hidden bg-background">
        <Outlet />
      </div>
    );
  }
  return (
    <div className="min-h-dvh bg-gradient-to-br from-[oklch(0.10_0.01_260)] to-[oklch(0.16_0.015_260)] flex items-center justify-center">
      <div className="phone-frame">
        <Outlet />
      </div>
    </div>
  );
}

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

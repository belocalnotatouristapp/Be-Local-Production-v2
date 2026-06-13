import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import heroImg from "@/assets/hero-juarez.jpg";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  component: Splash,
});

function Splash() {
  const navigate = useNavigate();
  useEffect(() => {
    const t = setTimeout(async () => {
      const { data } = await supabase.auth.getSession();
      
      if (!data.session) {
      navigate({ to: "/login" });
      return;
      }

      const { data: profile } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", data.session.user.id)
      .single();

    navigate({ to: profile?.name ? "/map" : "/profile-setup" });
    }, 1800);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <img src={heroImg} alt="Ciudad" className="absolute inset-0 w-full h-full object-cover scale-110" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-8 text-center">
        <div className="animate-float-up">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_60px_oklch(0.72_0.18_35/0.5)]">
            <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-primary-foreground">
              <path d="M12 2C7.6 2 4 5.6 4 10c0 6 8 12 8 12s8-6 8-12c0-4.4-3.6-8-8-8z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
              <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            Be <span className="text-gradient">Local</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1 tracking-wide">not Tourist</p>
        </div>
        <p className="absolute bottom-16 text-xs text-muted-foreground">
          Siéntete parte de la ciudad
        </p>
      </div>
    </div>
  );
}

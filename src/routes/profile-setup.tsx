import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Camera, ArrowRight } from "lucide-react";
import userPhoto from "@/assets/user-photo.jpg";
import { useApp } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";

const interestsList = [
  "Gastronomía", "Cultura", "Vida nocturna", "Naturaleza", "Arte",
  "Deportes", "Compras", "Música", "Café", "Fotografía",
];

export const Route = createFileRoute("/profile-setup")({
  component: ProfileSetup,
});

function ProfileSetup() {
  const navigate = useNavigate();
  const updateProfile = useApp((s) => s.updateProfile);
  const [name, setName] = useState("");
  const [city, setCity] = useState("Ciudad Juárez");
  const [interests, setInterests] = useState<string[]>(["Gastronomía", "Cultura"]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>(userPhoto);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) navigate({ to: "/login" });
      else setName((data.user.user_metadata?.name as string) || "");
    });
  }, [navigate]);

  const toggle = (i: string) =>
    setInterests((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhotoFile(f);
    setPhotoPreview(URL.createObjectURL(f));
  };

  const onSave = async () => {
    setError(null);
    setSaving(true);
    const { data: userRes } = await supabase.auth.getUser();
    const uid = userRes.user?.id;
    if (!uid) { setSaving(false); navigate({ to: "/login" }); return; }

    let photo_url: string | null = null;
    if (photoFile) {
      const path = `${uid}/avatar-${Date.now()}.${photoFile.name.split(".").pop() || "jpg"}`;
      const { error: upErr } = await supabase.storage.from("avatars").upload(path, photoFile, { upsert: true });
      if (!upErr) {
        photo_url = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      }
    }

    const { error: dbErr } = await supabase
      .from("profiles")
      .update({ name, city, interests, ...(photo_url ? { photo_url } : {}) })
      .eq("id", uid);

    setSaving(false);
    if (dbErr) { setError(dbErr.message); return; }
    updateProfile({ name, city, interests, photo: photo_url ?? photoPreview });
    navigate({ to: "/plans-select" });
  };

  return (
    <div className="relative h-full w-full flex flex-col px-7 pt-12 pb-8 overflow-y-auto no-scrollbar">
      <div className="animate-float-up">
        <h1 className="text-2xl font-bold">Crea tu perfil</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Personalizamos las recomendaciones para ti.
        </p>
      </div>

      <div className="flex justify-center my-6">
        <label className="relative group cursor-pointer">
          <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-primary/30">
            <img src={photoPreview} alt="Tu foto" className="w-full h-full object-cover" />
          </div>
          <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center border-2 border-background">
            <Camera className="w-4 h-4 text-primary-foreground" />
          </div>
          <input type="file" accept="image/*" className="hidden" onChange={onPhoto} />
        </label>
      </div>

      <div className="space-y-3">
        <Input label="Nombre" value={name} onChange={setName} />
        <Input label="Ubicación" value={city} onChange={setCity} />
      </div>

      <div className="mt-6">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Tus intereses</p>
        <div className="flex flex-wrap gap-2">
          {interestsList.map((i) => {
            const active = interests.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggle(i)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground"
                }`}
              >
                {i}
              </button>
            );
          })}
        </div>
      </div>

      {error && <p className="text-xs text-destructive text-center mt-4">{error}</p>}

      <button
        onClick={onSave}
        disabled={saving || !name.trim()}
        className="w-full mt-8 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-4 flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_oklch(0.72_0.18_35/0.6)] active:scale-[0.98] disabled:opacity-60"
      >
        {saving ? "Guardando..." : "Continuar"} <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="bg-card border border-border rounded-2xl px-4 py-2.5">
      <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent text-sm py-1 focus:outline-none"
      />
    </div>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Camera, ArrowRight } from "lucide-react";
import userPhoto from "@/assets/user-photo.jpg";
import { useApp } from "@/lib/store";

const interestsList = [
  "Gastronomía",
  "Cultura",
  "Vida nocturna",
  "Naturaleza",
  "Arte",
  "Deportes",
  "Compras",
  "Música",
  "Café",
  "Fotografía",
];

export const Route = createFileRoute("/profile-setup")({
  component: ProfileSetup,
});

function ProfileSetup() {
  const navigate = useNavigate();
  const updateProfile = useApp((s) => s.updateProfile);
  const [name, setName] = useState("Sofía Ramírez");
  const [age, setAge] = useState("28");
  const [city, setCity] = useState("Ciudad Juárez");
  const [interests, setInterests] = useState<string[]>(["Gastronomía", "Cultura"]);

  const toggle = (i: string) =>
    setInterests((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  return (
    <div className="relative h-full w-full flex flex-col px-7 pt-12 pb-8 overflow-y-auto no-scrollbar">
      <div className="animate-float-up">
        <h1 className="text-2xl font-bold">Crea tu perfil</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Personalizamos las recomendaciones para ti.
        </p>
      </div>

      {/* Photo */}
      <div className="flex justify-center my-6">
        <button className="relative group">
          <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-primary/30">
            <img src={userPhoto} alt="Tu foto" className="w-full h-full object-cover" />
          </div>
          <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center border-2 border-background">
            <Camera className="w-4 h-4 text-primary-foreground" />
          </div>
        </button>
      </div>

      <div className="space-y-3">
        <Input label="Nombre" value={name} onChange={setName} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Edad" value={age} onChange={setAge} />
          <Input label="Ubicación" value={city} onChange={setCity} />
        </div>
      </div>

      <div className="mt-6">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
          Tus intereses
        </p>
        <div className="flex flex-wrap gap-2">
          {interestsList.map((i) => {
            const active = interests.includes(i);
            return (
              <button
                key={i}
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

      <button
        onClick={() => {
          updateProfile({ name, age, city, interests, photo: userPhoto });
          navigate({ to: "/plans-select" });
        }}
        className="w-full mt-8 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-4 flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_oklch(0.72_0.18_35/0.6)] active:scale-[0.98]"
      >
        Continuar <ArrowRight className="w-4 h-4" />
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

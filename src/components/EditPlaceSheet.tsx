import { useEffect, useState } from "react";
import { Camera, Loader2, Locate } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  CREATE_CATEGORIES,
  BUDGET_OPTIONS,
  SAFETY_TAGS,
  useUpdatePlace,
  type CreateCategoryId,
  type BudgetId,
  type SafetyTag,
} from "@/lib/places";

export interface EditPlaceInitial {
  id: string;
  name: string;
  description: string;
  category: string;
  budget: string;
  safety: string[];
  city: string;
  lat: number | null;
  lng: number | null;
  photo_url: string | null;
  precio_visitante?: string | null;
  seguridad_dia?: string | null;
  seguridad_noche?: string | null;
  mejor_momento?: string | null;
  temporada_alta?: string | null;
  temporada_baja?: string | null;
  nota_local?: string | null;
  como_actuar?: string[] | null;
}

export function EditPlaceSheet({
  open,
  onOpenChange,
  initial,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: EditPlaceInitial;
  onSaved?: () => void;
}) {
  const update = useUpdatePlace();
  const initialCategory: CreateCategoryId =
    (CREATE_CATEGORIES.find((c) => c.id === initial.category)?.id as CreateCategoryId | undefined) ?? "comida";
  const initialBudget: BudgetId = initial.budget === "alto" ? "alto" : "bajo";
  const initialSafety: SafetyTag[] = (initial.safety ?? []).filter((s): s is SafetyTag =>
    SAFETY_TAGS.some((t) => t.id === s),
  );

  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [category, setCategory] = useState<CreateCategoryId>(initialCategory);
  const [budget, setBudget] = useState<BudgetId>(initialBudget);
  const [safety, setSafety] = useState<SafetyTag[]>(initialSafety);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [precioVisitante, setPrecioVisitante] = useState("");
  const [seguridadDia, setSeguridadDia] = useState("");
  const [seguridadNoche, setSeguridadNoche] = useState("");
  const [mejorMomento, setMejorMomento] = useState("");
  const [temporadaAlta, setTemporadaAlta] = useState("");
  const [temporadaBaja, setTemporadaBaja] = useState("");
  const [notaLocal, setNotaLocal] = useState("");
  const [comoActuar, setComoActuar] = useState("");

  useEffect(() => {
    if (open) {
      setName(initial.name);
      setDescription(initial.description);
      setCategory(initialCategory);
      setPrecioVisitante(initial.precio_visitante ?? "");
      setSeguridadDia(initial.seguridad_dia ?? "");
      setSeguridadNoche(initial.seguridad_noche ?? "");
      setMejorMomento(initial.mejor_momento ?? "");
      setTemporadaAlta(initial.temporada_alta ?? "");
      setTemporadaBaja(initial.temporada_baja ?? "");
      setNotaLocal(initial.nota_local ?? "");
      setComoActuar((initial.como_actuar ?? []).join("\n"));
      setBudget(initialBudget);
      setSafety(initialSafety);
      setFile(null);
      setGpsCoords(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial.id]);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const toggleSafety = (id: SafetyTag) =>
    setSafety((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const requestGps = () => {
    if (!("geolocation" in navigator)) return toast.error("GPS no disponible");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success("Ubicación GPS lista");
      },
      () => toast.error("No se pudo obtener tu ubicación"),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const previewSrc = preview ?? initial.photo_url ?? null;
  const coords =
    gpsCoords ??
    (initial.lat != null && initial.lng != null ? { lat: initial.lat, lng: initial.lng } : null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("El nombre no puede estar vacío");
    if (!coords) return toast.error("Falta la ubicación del lugar");
    try {
      await update.mutateAsync({
        id: initial.id,
        name,
        description,
        category,
        budget,
        safety,
        city: initial.city,
        lat: coords.lat,
        lng: coords.lng,
        precioVisitante,
        comoActuar: comoActuar
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),

        seguridadDia,
        seguridadNoche,
        mejorMomento,
        temporadaAlta,
        temporadaBaja,
        notaLocal,
        file,
        currentPhotoUrl: initial.photo_url,
      });
      toast.success("Cambios guardados");
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo guardar");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl border-t border-white/10 glass-strong p-0 max-h-[92vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-5 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
          <SheetHeader className="text-left mb-4">
            <SheetTitle className="text-lg">Editar lugar</SheetTitle>
            <p className="text-xs text-muted-foreground">Actualiza los datos del lugar que compartiste.</p>
          </SheetHeader>

          <label className="block mb-4">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Foto</span>
            <div className="mt-1.5 relative rounded-2xl overflow-hidden border border-white/10 aspect-[16/10] bg-card flex items-center justify-center cursor-pointer">
              {previewSrc ? (
                <img src={previewSrc} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1 text-muted-foreground text-xs">
                  <Camera className="w-5 h-5" />
                  Toca para elegir foto
                </div>
              )}
              <input type="file" accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>
            <span className="text-[10px] text-muted-foreground">
              {file ? "Reemplazará la foto actual" : "Deja vacío para conservar la foto actual"}
            </span>
          </label>

          <label className="block mb-3">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Nombre</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80}
              className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60" />
          </label>

          <label className="block mb-3">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Descripción</span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={280} rows={3}
              className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60 resize-none" />
            <span className="text-[10px] text-muted-foreground">{description.length}/280</span>
          </label>
          <label className="block mb-3">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
          Precio visitante
          </span>

          <input
          value={precioVisitante}
          onChange={(e) => setPrecioVisitante(e.target.value)}
          maxLength={80}
          placeholder="$200 - $300 MXN"
          className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60"
          />
          </label>

          <label className="block mb-3">
  <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
    Cómo actuar
  </span>

  <textarea
    value={comoActuar}
    onChange={(e) => setComoActuar(e.target.value)}
    rows={4}
    maxLength={300}
    placeholder={`Usa una línea por consejo

Llega temprano
Pregunta a los locales
Evita zonas vacías de noche`}
    className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60 resize-none"
  />

  <span className="text-[10px] text-muted-foreground">
    Un consejo por línea
  </span>
</label>

          <label className="block mb-3">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
          Seguridad de día
          </span>

          <input
          value={seguridadDia}
          onChange={(e) => setSeguridadDia(e.target.value)}
          maxLength={120}
          placeholder="Muy segura, tránsito constante"
          className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60"
          />
          </label>

          <label className="block mb-3">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
          Seguridad de noche
          </span>

          <input
          value={seguridadNoche}
          onChange={(e) => setSeguridadNoche(e.target.value)}
          maxLength={120}
          placeholder="Evitar calles poco iluminadas"
          className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60"
          />
          </label>

          <label className="block mb-3">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
          Mejor momento
          </span>

          <input
          value={mejorMomento}
          onChange={(e) => setMejorMomento(e.target.value)}
          maxLength={120}
          placeholder="Atardecer, fines de semana, mañanas"
          className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60"
          />
          </label>

          <label className="block mb-3">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
          Temporada alta
          </span>

          <input
          value={temporadaAlta}
          onChange={(e) => setTemporadaAlta(e.target.value)}
          maxLength={120}
          placeholder="Semana Santa, verano, diciembre"
          className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60"
          />
          </label>

          <label className="block mb-3">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
          Temporada baja
          </span>

          <input
          value={temporadaBaja}
          onChange={(e) => setTemporadaBaja(e.target.value)}
          maxLength={120}
          placeholder="Entre semana, temporada de lluvias"
          className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60"
          />
          </label>

          <label className="block mb-3">
  <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
    Nota local
  </span>

  <textarea
    value={notaLocal}
    onChange={(e) => setNotaLocal(e.target.value)}
    maxLength={220}
    rows={3}
    placeholder="Consejo breve que un local daría a un visitante"
    className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60 resize-none"
  />

  <span className="text-[10px] text-muted-foreground">
    {notaLocal.length}/220
  </span>
</label>

          <div className="mb-4">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Categoría</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {CREATE_CATEGORIES.map((c) => (
                <button key={c.id} type="button" onClick={() => setCategory(c.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${category === c.id ? "bg-primary text-primary-foreground" : "bg-card border border-white/10 text-muted-foreground"}`}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Presupuesto</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {BUDGET_OPTIONS.map((b) => (
                <button key={b.id} type="button" onClick={() => setBudget(b.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${budget === b.id ? "bg-primary text-primary-foreground" : "bg-card border border-white/10 text-muted-foreground"}`}>
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Seguridad</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {SAFETY_TAGS.map((s) => {
                const active = safety.includes(s.id);
                return (
                  <button key={s.id} type="button" onClick={() => toggleSafety(s.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${active ? "bg-accent text-accent-foreground" : "bg-card border border-white/10 text-muted-foreground"}`}>
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-5">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Ubicación</span>
            <button type="button" onClick={requestGps}
              className={`mt-1.5 w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${gpsCoords ? "bg-primary/15 text-primary border border-primary/30" : "bg-card border border-white/10 text-foreground/85"}`}>
              <span className="flex items-center gap-2">
                <Locate className="w-4 h-4" />
                {gpsCoords ? "Nueva ubicación GPS" : "Actualizar con mi ubicación GPS"}
              </span>
              <span className="text-[10px] text-muted-foreground">{gpsCoords ? "Activado" : "Opcional"}</span>
            </button>
            <p className="text-[10px] text-muted-foreground mt-1.5">
              {coords ? `Lat ${coords.lat.toFixed(4)}, Lng ${coords.lng.toFixed(4)}` : "Sin coordenadas"}
            </p>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => onOpenChange(false)}
              className="flex-1 py-3 rounded-full bg-card border border-white/10 text-sm font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={update.isPending}
              className="flex-1 btn-premium py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
              {update.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {update.isPending ? "Guardando…" : "Guardar cambios"}
            </button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

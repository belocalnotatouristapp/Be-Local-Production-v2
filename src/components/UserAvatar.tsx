import userPhoto from "@/assets/user-photo.jpg";
import { useApp } from "@/lib/store";

export function UserAvatar({ size = 40, ring = false }: { size?: number; ring?: boolean }) {
  const photo = useApp((s) => s.profile.photo) || userPhoto;
  return (
    <div
      className={`relative rounded-full overflow-hidden ${ring ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}
      style={{ width: size, height: size }}
    >
      <img src={photo} alt="Tú" className="w-full h-full object-cover" />
    </div>
  );
}

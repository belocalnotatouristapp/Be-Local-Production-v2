import { useState, type ImgHTMLAttributes } from "react";
import { ImageOff } from "lucide-react";

interface SafeImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackClassName?: string;
}

/**
 * Image with graceful fallback. If `src` is missing or fails to load,
 * renders a neutral placeholder using the design tokens (no white screens).
 */
export function SafeImage({
  src,
  alt = "",
  className,
  fallbackClassName,
  loading = "lazy",
  onError,
  ...rest
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={
          fallbackClassName ??
          `${className ?? ""} bg-muted/40 flex items-center justify-center`
        }
      >
        <ImageOff className="w-6 h-6 text-muted-foreground/60" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={className}
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
      {...rest}
    />
  );
}

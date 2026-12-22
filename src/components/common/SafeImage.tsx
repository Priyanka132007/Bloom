import React, { useMemo, useState } from "react";
import { Flower2 } from "lucide-react";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}

function resolveAssetUrl(src: string): string {
  if (!src) return "";
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const cleanSrc = src.startsWith("/") ? src.slice(1) : src;
  return `${normalizedBase}${cleanSrc}`;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = "",
  loading = "lazy",
}) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = useMemo(() => resolveAssetUrl(src), [src]);

  if (failed || !resolvedSrc) {
    return (
      <div className={`img-frame ${className}`} style={{ width: "100%", height: "100%" }}>
        <div className="img-fallback">
          <Flower2 size={28} strokeWidth={1.3} />
          <span>{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`img-frame ${className}`} style={{ width: "100%", height: "100%" }}>
      <img
        src={resolvedSrc}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  );
};

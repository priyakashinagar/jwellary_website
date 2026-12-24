import { useEffect, useState } from "react";
import { imgUrl } from "@/utils/format";
import { Emblem } from "./Emblem";

/** Image that never renders as broken — falls back to an emblem placeholder. */
export function SafeImg({ src, w = 800, alt = "", className = "", eager = false, ...rest }) {
  const [failed, setFailed] = useState(!src);
  useEffect(() => setFailed(!src), [src]);

  if (failed) {
    return (
      <div className={`img-placeholder ${className}`} role="img" aria-label={alt || "Image coming soon"}>
        <Emblem className="img-placeholder__emblem" />
        <span>Image coming soon</span>
      </div>
    );
  }
  return (
    <img
      src={imgUrl(src, w)}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}

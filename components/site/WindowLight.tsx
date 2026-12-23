import type { CSSProperties } from "react";

/** Jaluziden duvara düşen gün ışığı. Yalnızca dekor; saat ilerledikçe açısı değişir. */
export function WindowLight({
  style,
  className = "",
}: {
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <div aria-hidden className={`window-light ${className}`} style={style}>
      <i />
      <i />
    </div>
  );
}

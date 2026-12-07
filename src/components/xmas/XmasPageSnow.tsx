"use client";

/**
 * Snow falling over the whole site during the Christmas theme: one canvas
 * pinned to the window (not the whole page, so a long page costs nothing
 * extra). It sits above section backgrounds but under the content, which the
 * theme CSS lifts to z-index 2. Nothing is drawn unless <html> has "xmas".
 */

import { useEffect, useRef } from "react";
import { snow, xmasOn } from "@/lib/xmasDraw";

export default function XmasPageSnow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !xmasOn()) return;
    return snow(c, { fixed: true, density: 0.45, maxR: 3, speed: 0.75, wind: 0.22, seed: 99, shadow: true });
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="xm-page-snow" />;
}

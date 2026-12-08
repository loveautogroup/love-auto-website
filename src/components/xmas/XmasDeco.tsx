"use client";

/**
 * One Christmas decoration (lights, snowbank, snow cap, pines, roof snow or a
 * snow canvas), drawn in code after the page loads. Renders an empty,
 * aria-hidden box that CSS hides unless <html> has the "xmas" class, so after
 * Dec 26 nothing is drawn and nothing shows. See src/lib/xmasDraw.ts.
 */

import { useEffect, useRef } from "react";
import { cap, drift, eaves, pines, snow, strand } from "@/lib/xmasDraw";
import { useXmasOn } from "@/lib/useXmasOn";
import type { DriftOpts, PinesOpts, SnowOpts, StrandOpts } from "@/lib/xmasDraw";

type Props =
  | { kind: "strand"; opts?: StrandOpts; className?: string }
  | { kind: "drift"; opts?: DriftOpts; className?: string }
  | { kind: "cap"; opts?: { seed?: number; back?: string }; className?: string }
  | { kind: "pines"; opts?: PinesOpts; className?: string }
  | { kind: "eaves"; opts?: { height?: number }; className?: string }
  | { kind: "snow"; opts?: SnowOpts; className?: string };

export default function XmasDeco(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const opts = JSON.stringify(props.opts ?? {});
  const on = useXmasOn();

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    if (!on) {
      host.replaceChildren();
      return;
    }
    const o = JSON.parse(opts);
    host.replaceChildren();
    if (props.kind === "snow") {
      const c = document.createElement("canvas");
      host.appendChild(c);
      return snow(c, o);
    }
    const draw = () => {
      host.replaceChildren();
      if (props.kind === "strand") strand(host, o);
      else if (props.kind === "drift") drift(host, o);
      else if (props.kind === "cap") cap(host, o);
      else if (props.kind === "pines") pines(host, o);
      else if (props.kind === "eaves") eaves(host, o);
    };
    draw();
    if (props.kind !== "strand") return;
    // A string of lights is drawn to the pixel width, so redraw when it changes.
    let w = host.clientWidth;
    const ro = new ResizeObserver(() => {
      if (Math.abs(host.clientWidth - w) > 8) {
        w = host.clientWidth;
        draw();
      }
    });
    ro.observe(host);
    return () => ro.disconnect();
  }, [props.kind, opts, on]);

  return <div ref={ref} aria-hidden="true" className={`xm-deco xm-${props.kind} ${props.className ?? ""}`} />;
}

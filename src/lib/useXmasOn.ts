"use client";

import { useEffect, useState } from "react";
import { XMAS_EVENT, xmasOn } from "@/lib/xmasDraw";

/**
 * Is the Christmas theme on? False on the server and the first render, then
 * the <html> class, and again whenever SiteSettingsSync switches it after the
 * page loaded (the DMS setting arrived and differed). Decorations draw from
 * this so a late switch draws them, and a late switch off stops the snow.
 */
export function useXmasOn(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(xmasOn());
    read();
    window.addEventListener(XMAS_EVENT, read);
    return () => window.removeEventListener(XMAS_EVENT, read);
  }, []);
  return on;
}

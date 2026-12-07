/**
 * Turns the Christmas theme on before the page paints: adds the "xmas" class
 * to <html> until the end of Dec 26, Central time (Dec 27 06:00 UTC). After
 * that the class is never added and the site looks normal again with no
 * deploy needed. `?xmas=off` previews the normal look; `?xmas=on` previews
 * the theme after the date.
 */

import { XMAS_END_UTC } from "@/lib/xmasDraw";

export default function XmasSwitch() {
  const js = `try{var q=location.search;if((Date.now()<${XMAS_END_UTC}&&q.indexOf('xmas=off')<0)||q.indexOf('xmas=on')>=0)document.documentElement.classList.add('xmas')}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}

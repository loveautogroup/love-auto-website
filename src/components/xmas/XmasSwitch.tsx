/**
 * Turns the Christmas theme on before the page paints: adds the "xmas" class
 * to <html>.
 *
 * Since 2026-12-08 the owner controls it from the DMS (Website > Seasonal
 * theme): On, Off or Automatic between two dates. The DMS setting reaches the
 * site through /api/site-settings; SiteSettingsSync keeps a copy in
 * localStorage, and this script reads that copy so a return visit is right
 * before the first paint. With no copy (a first visit, or the DMS never
 * saved) the built-in rule stands: on until the end of Dec 26, Central.
 * `?xmas=off` previews the normal look; `?xmas=on` previews the theme.
 *
 * Keep the decision here in step with christmasOn() in src/lib/siteSettings.ts.
 */

import { XMAS_END_UTC } from "@/lib/xmasDraw";
import { SITE_SETTINGS_STORAGE_KEY } from "@/lib/siteSettings";

export default function XmasSwitch() {
  const js =
    `try{var q=location.search,n=Date.now(),on=n<${XMAS_END_UTC};` +
    `try{var s=JSON.parse(localStorage.getItem('${SITE_SETTINGS_STORAGE_KEY}')||'null'),t=s&&s.theme;` +
    `if(t&&t.name==='christmas'){on=t.mode==='on'?true:t.mode==='off'?false:((t.startAt==null||n>=t.startAt)&&(t.endAt==null||n<t.endAt))}}catch(e){}` +
    `if((on&&q.indexOf('xmas=off')<0)||q.indexOf('xmas=on')>=0)document.documentElement.classList.add('xmas')}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}

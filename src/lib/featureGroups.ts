/**
 * Sort a car's feature list into groups a shopper scans: Safety, Technology,
 * Comfort, Convenience, Outside, Performance, then Other (owner, 2026-12-18:
 * "grouped instead of one long list"). Used by the "Features of This Car" card
 * and the Features tab, so both group the same way.
 *
 * Matching only decides WHERE a line goes; it never adds or drops one. A line
 * that matches nothing lands in Other. Repeats (the same equipment under two
 * names) are removed upstream, once, in Railway vehicle_facts.public_features.
 *
 * Order matters: the first group whose pattern matches wins. Safety runs first
 * so "Automatic Emergency Braking" and "Adaptive Cruise Control" are safety
 * items; Technology runs before Comfort so "Steering wheel audio controls" is
 * tech; Comfort runs before Outside so "Heated steering wheel" is comfort.
 */

export type FeatureGroupKey =
  | "safety"
  | "tech"
  | "comfort"
  | "convenience"
  | "outside"
  | "performance";

export interface FeatureGroupDef {
  key: FeatureGroupKey;
  match: RegExp;
}

export const FEATURE_GROUPS: FeatureGroupDef[] = [
  {
    key: "safety",
    match:
      /\b(airbags?|safety|abs|brak(e|es|ing)|stability|traction|blind\s*spot|lane|lanewatch|collision|pre-?collision|emergency|adaptive cruise|radar cruise|backup|back-up|rear\s*view|rearview|camera|park(ing)?\s*(assist|sensors?|aid)|tire pressure|rollover|child|latch|eyesight|sensing|safety sense|cross[- ]traffic|night vision|driver attention|drowsiness)\b/i,
  },
  {
    key: "tech",
    match:
      /\b(navigation|nav|gps|bluetooth|sync|infotainment|touch\s*screen|touchscreen|sirius|xm|satellite|audio|harman|pioneer|bose|jbl|mark levinson|apple|android|carplay|usb|wireless|wi-?fi|onstar|hands[- ]?free|sound|stereo|speakers?|display|heads?[- ]up|hud|voice|charging pad|starlink|entune|uconnect|mylink)\b/i,
  },
  {
    key: "comfort",
    match:
      /\b(leather|heated|cooled|ventilated|seats?|seating|moonroof|sunroof|panoramic|climate|air conditioning|a\/c|auto-?dim(ming)?|memory|lumbar|massage|upholstery|sunshades?|third row|3rd row)\b/i,
  },
  {
    key: "convenience",
    match:
      /\b(keyless|push[- ]button|push start|remote start|remote engine start|cruise control|power liftgate|power lift|power tailgate|hands[- ]free liftgate|power (windows?|locks?|mirrors?|seats?)|homelink|garage|rain[- ]sensing|auto(matic)? headlights|smart key|proximity key)\b/i,
  },
  {
    key: "outside",
    match:
      /\b(fog|hid|led|xenon|headlamps?|headlights?|daytime|running lights?|wheels?|alloy|rims?|chrome|roof rack|roof rails?|rails|tow|towing|trailer|hitch|spoiler|running boards?|side steps?|tinted|privacy glass|bed liner|tonneau|mud flaps?|skid plate)\b/i,
  },
  {
    key: "performance",
    match:
      /\b(awd|all[- ]wheel|4wd|4x4|four[- ]wheel|sh-awd|symmetrical|rwd|fwd|turbo|turbocharged|supercharged|engine|transmission|paddle|shifters?|sport mode|drive modes?|exhaust|limited[- ]slip|x-mode|hybrid|v6|v8|horsepower|hp)\b/i,
  },
];

export interface FeatureGroup {
  key: FeatureGroupKey | "other";
  items: string[];
}

/** Groups in display order, empty ones left out, "other" last. */
export function groupFeatures(features: string[] | null | undefined): FeatureGroup[] {
  const buckets = new Map<FeatureGroupKey | "other", string[]>();
  for (const raw of features ?? []) {
    if (typeof raw !== "string" || !raw.trim()) continue;
    const item = raw.trim();
    const hit = FEATURE_GROUPS.find((g) => g.match.test(item));
    const key = hit ? hit.key : "other";
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(item);
  }
  const order: (FeatureGroupKey | "other")[] = [
    ...FEATURE_GROUPS.map((g) => g.key),
    "other",
  ];
  return order
    .filter((k) => buckets.get(k)?.length)
    .map((k) => ({ key: k, items: buckets.get(k)! }));
}

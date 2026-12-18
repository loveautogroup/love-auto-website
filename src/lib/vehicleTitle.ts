/**
 * The car's headline name: year, make, model AND trim, in one string.
 *
 * Owner, 2026-12-18: stock 11462 "needs to say '2021 Subaru Crosstrek Sport'
 * on the website" and "doesnt say Sport on the headline anywhere". Before
 * this, every card and the car page set the trim apart (a small grey line
 * under the name, or a faded span) and the homepage strip dropped it. Every
 * headline that names a car uses this so the trim is part of the name.
 */
export function vehicleTitle(v: {
  year: number | string;
  make: string;
  model: string;
  trim?: string | null;
}): string {
  return [v.year, v.make, v.model, v.trim]
    .map((part) => (part == null ? "" : String(part).trim()))
    .filter(Boolean)
    .join(" ");
}

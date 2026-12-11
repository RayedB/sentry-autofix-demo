export const GRINDS = [
  { id: "whole-bean", label: "Whole bean" },
  { id: "espresso", label: "Espresso · $0.50" },
  { id: "filter", label: "Filter · $0.50" },
  { id: "batch", label: "Batch brew · $0.50" },
  { id: "cold-brew", label: "Cold brew · $0.75" },
] as const;

export type GrindId = (typeof GRINDS)[number]["id"];

type Rate = {
  label: string;
  perBag: number;
};

const RATES: Record<string, Rate> = {
  "whole-bean": { label: "Whole bean", perBag: 0 },
  espresso: { label: "Espresso", perBag: 50 },
  filter: { label: "Filter", perBag: 50 },
  batch: { label: "Batch brew", perBag: 50 },
  coldbrew: { label: "Cold brew", perBag: 75 },
};

export function isGrind(value: unknown): value is GrindId {
  return GRINDS.some((grind) => grind.id === value);
}

export function parseGrind(
  value: unknown,
): { ok: true; id: GrindId } | { ok: false; message: string } {
  if (value === undefined || value === "") {
    return { ok: true, id: "whole-bean" };
  }

  if (!isGrind(value)) {
    return { ok: false, message: "Choose a grind." };
  }

  return { ok: true, id: value };
}

export function priceGrind(
  id: GrindId,
  bags: number,
): { label: string; amount: number } {
  const rate = RATES[id];
  const amount = rate.perBag * bags;
  return { label: rate.label, amount };
}

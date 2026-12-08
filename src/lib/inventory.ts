// Stock counting rules. Pure functions, safe to import from client components.
// A null count means "not tracked" (unlimited).
import { readStrengths, type StrengthOption } from "./product-options";

export type Stocked = { stock?: number | null; strengths?: unknown };

/** Units left for a product or one of its options. Undefined if that choice no longer exists. */
export function stockFor(item: Stocked, label?: string | null): number | null | undefined {
  const options = readStrengths(item.strengths);
  if (options.length === 0) return label ? undefined : (item.stock ?? null);
  const option = options.find((o) => o.label === label);
  return option ? (option.stock ?? null) : undefined;
}

/** True when nothing can be bought because every count is zero. */
export function isSoldOut(item: Stocked): boolean {
  const options = readStrengths(item.strengths);
  return options.length === 0 ? item.stock === 0 : options.every((o) => o.stock === 0);
}

export type Adjustment =
  | { result: "ok"; data: { stock: number | null; strengths: StrengthOption[] } }
  | { result: "untracked" | "missing" }
  | { result: "insufficient"; left: number };

/** Adds (positive delta) or removes (negative delta) units. */
export function adjustStock(item: Stocked, label: string | null, delta: number): Adjustment {
  const current = stockFor(item, label);
  if (current === undefined) return { result: "missing" };
  if (current === null) return { result: "untracked" };
  const next = current + delta;
  if (next < 0) return { result: "insufficient", left: current };
  const options = readStrengths(item.strengths);
  return {
    result: "ok",
    data: {
      stock: options.length === 0 ? next : (item.stock ?? null),
      strengths: options.map((o) => (o.label === label ? { ...o, stock: next } : o)),
    },
  };
}

export type StockSnapshot = { base: number | null; options: Record<string, number | null> };

export function snapshotStock(item: Stocked): StockSnapshot {
  return {
    base: item.stock ?? null,
    options: Object.fromEntries(readStrengths(item.strengths).map((o) => [o.label, o.stock ?? null])),
  };
}

/**
 * Orders can arrive while an admin has the edit form open. A count the admin did
 * not change keeps the current database value instead of the stale form value.
 */
export function mergeStock(
  current: Stocked,
  submitted: { stock: number | null; strengths: StrengthOption[] },
  seen: StockSnapshot,
) {
  const now = snapshotStock(current);
  return {
    stock: submitted.stock === seen.base ? now.base : submitted.stock,
    strengths: submitted.strengths.map((o) => {
      const untouched =
        Object.hasOwn(seen.options, o.label) &&
        Object.hasOwn(now.options, o.label) &&
        (o.stock ?? null) === seen.options[o.label];
      return untouched ? { ...o, stock: now.options[o.label] } : o;
    }),
  };
}

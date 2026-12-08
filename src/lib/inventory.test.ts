import assert from "node:assert/strict";
import { test } from "node:test";
import { adjustStock, isSoldOut, mergeStock, snapshotStock, stockFor } from "./inventory";

const item = { stock: null, strengths: [{ label: "5 mg", priceCents: 1, stock: 3 }, { label: "10 mg", priceCents: 2 }] };

test("counts are per option, and blank means untracked", () => {
  assert.equal(stockFor(item, "5 mg"), 3);
  assert.equal(stockFor(item, "10 mg"), null);
  assert.equal(stockFor(item, "20 mg"), undefined);
  assert.equal(adjustStock(item, "10 mg", -50).result, "untracked");
  assert.equal(adjustStock(item, "5 mg", -4).result, "insufficient");
});

test("removing every unit sells the product out", () => {
  const change = adjustStock({ stock: 2, strengths: [] }, null, -2);
  assert.ok(change.result === "ok");
  assert.equal(change.data.stock, 0);
  assert.equal(isSoldOut(change.data), true);
  assert.equal(isSoldOut({ stock: null, strengths: [] }), false);
  assert.equal(isSoldOut(item), false);
});

test("saving an old edit form does not undo stock taken by newer orders", () => {
  const seen = snapshotStock(item);
  const current = { stock: null, strengths: [{ ...item.strengths[0], stock: 1 }, item.strengths[1]] };
  const unchanged = mergeStock(current, { stock: null, strengths: item.strengths }, seen);
  assert.equal(unchanged.strengths[0].stock, 1);
  const edited = mergeStock(current, { stock: null, strengths: [{ ...item.strengths[0], stock: 20 }] }, seen);
  assert.equal(edited.strengths[0].stock, 20);
});

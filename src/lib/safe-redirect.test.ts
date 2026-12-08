import { test } from "node:test";
import assert from "node:assert/strict";
import { safeRedirectPath } from "./safe-redirect";

test("keeps paths on this site", () => {
  for (const path of ["/", "/compounds", "/item/abc", "/search?q=bpc%20157", "/orders"]) {
    assert.equal(safeRedirectPath(path), path);
  }
});

test("rejects anything that could leave the site", () => {
  const bad = [
    "https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example",
    "/.//evil.example", "javascript:alert(1)", "compounds", "", undefined, ["/a", "/b"],
  ];
  for (const value of bad) assert.equal(safeRedirectPath(value), "/", String(value));
});

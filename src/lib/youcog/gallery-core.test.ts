import { test } from "node:test";
import assert from "node:assert/strict";
import { parseGalleryTokenUri, shortAddress, traitBars, filterTokens, countFor, type GalleryToken } from "./gallery-core";

const tok = (id: number, hat: string, prop: string): GalleryToken => ({ id, name: `Youcognito Ghost #${id}`, owner: "0xa959...f628", traits: { Hat: hat, Prop: prop }, image: "data:image/svg+xml;base64,AA==" });
const toks = [tok(1, "Spy Fedora", "Rubber Duck"), tok(2, "Red Fedora", "Rubber Duck"), tok(3, "Spy Fedora", "None")];

test("shortAddress shortens valid addresses and hides junk", () => {
  assert.equal(shortAddress("0xA959d8eeded6fb440ca584d1e87e581168bbf628"), "0xa959...f628");
  assert.equal(shortAddress("nope"), "unknown");
});

test("parseGalleryTokenUri reads base64 JSON", () => {
  const j = { name: "Youcognito Ghost #1", image: "data:image/svg+xml;base64,AA==", attributes: [{ trait_type: "Hat", value: "Spy Fedora" }] };
  const uri = "data:application/json;base64," + Buffer.from(JSON.stringify(j)).toString("base64");
  const p = parseGalleryTokenUri(uri);
  assert.equal(p.name, "Youcognito Ghost #1");
  assert.deepEqual(p.traits, { Hat: "Spy Fedora" });
  assert.throws(() => parseGalleryTokenUri("https://x"));
  assert.throws(() => parseGalleryTokenUri("data:application/json;base64," + Buffer.from(JSON.stringify({ name: "x", image: "javascript:1" })).toString("base64")));
});

test("trait counts, bars and filters", () => {
  assert.equal(countFor(toks, "Hat", "Spy Fedora"), 2);
  assert.deepEqual(traitBars(toks, "Hat"), [{ label: "Spy Fedora", value: 2 }, { label: "Red Fedora", value: 1 }]);
  assert.equal(filterTokens(toks, "Prop", "Rubber Duck").length, 2);
  assert.equal(filterTokens(toks, "All", "Any").length, 3);
});

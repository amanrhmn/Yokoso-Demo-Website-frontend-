import { tables, floor } from "../../src/data/site.ts";
import { writeFileSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
assert.equal(new Set(tables.map((t) => t.id)).size, 9);
assert.equal(
  tables.reduce((n, t) => n + t.capacity, 0),
  34,
);
const snapshot = {
  width: floor.width,
  depth: floor.depth,
  windows: "-Z",
  entrance: "+Z",
  tables: tables.map(({ id, mesh, x, z, shape, zone, capacity }) => ({
    id,
    mesh,
    x,
    z,
    shape,
    zone,
    capacity,
  })),
};
const json = JSON.stringify(snapshot, null, 2) + "\n";
if (process.argv.includes("--write")) {
  writeFileSync("blender/layout.json", json);
  const blocks = tables
    .map(
      (t) =>
        `<g transform="translate(${420 + t.x * 54},${345 + t.z * 54})"><rect x="-72" y="-47" width="144" height="94" rx="${t.shape === "round" ? 47 : 9}" fill="${["#195955", "#762437", "#785d3b"][Math.floor((t.z + 3.55) / 3.55)]}"/><text y="-12" font-size="21">${t.id} · ${t.capacity}</text><text y="9">${t.zone}</text><text y="28">${t.id === "T07" ? "2 bench + 2 chairs" : t.shape}</text></g>`,
    )
    .join("");
  writeFileSync(
    "blender/layout.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="700" text-anchor="middle" font-family="Arial" font-size="15"><rect width="840" height="700" fill="#f7f1e6"/><text x="420" y="30">WINDOWS  /  −Z     ·     YŌKOSO     ·     14 × 11 m illustrative plan</text><path d="M365 642H42V48H798V642H475" fill="none" stroke="#392822" stroke-width="5"/><g fill="white">${blocks}</g><text x="420" y="667">↑ Entrance / +Z     ·     34 seats</text></svg>`,
  );
} else
  assert.equal(
    readFileSync("blender/layout.json", "utf8").replaceAll("\r", ""),
    json,
  );

import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { mkdirSync, writeFileSync } from "node:fs";
import { tables } from "../src/data/site.ts";
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((data) => {
      this.result = data;
      this.onloadend();
    });
  }
};
const room = new T.Group(),
  mats = new Map(),
  batch = new Map();
const black = 0x211d1a,
  wood = 0x89502e,
  brass = 0xdba259,
  cream = 0xe6cda6,
  green = 0x126159,
  wine = 0x902b41,
  light = 0xffdb89;
function material(color) {
  if (!mats.has(color))
    mats.set(
      color,
      new T.MeshStandardMaterial({
        color,
        roughness: 0.78,
        metalness: color === brass ? 0.6 : 0,
        emissive: color === light ? 0xffb747 : 0,
      }),
    );
  return mats.get(color);
}
const cube = new T.BoxGeometry(),
  orb = new T.SphereGeometry(1, 12, 8),
  disc = new T.CylinderGeometry(1, 1, 1, 32);
function part(geo, c, x, y, z, w, h, d, ry = 0, rz = 0, parent) {
  const m = new T.Mesh(geo, material(c));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.rotation.set(0, ry, rz, "YXZ");
  m.updateMatrix();
  if (parent) parent.add(m);
  else {
    if (!batch.has(c)) batch.set(c, []);
    batch.get(c).push(geo.clone().applyMatrix4(m.matrix));
  }
  return m;
}
const box = (...args) => part(cube, ...args),
  cyl = (c, x, y, z, r, h, parent) =>
    part(disc, c, x, y, z, r, h, r, 0, 0, parent);
box(black, 0, -0.22, 0, 14.2, 0.4, 11.2);
for (let i = 0; i < 14; i++)
  for (let j = 0; j < 11; j++)
    box(
      j < 3 ? 0x554840 : (i + j) % 2 ? 0xbba385 : 0xb8a082,
      i - 6.5,
      -0.03,
      j - 5,
      0.992,
      0.06,
      0.992,
    );
for (let x = -7; x <= 7; x += 1) box(black, x, 1.45, -5.48, 0.075, 2.9, 0.1);
for (const y of [0.1, 1.3, 2.9]) box(black, 0, y, -5.48, 14.15, 0.11, 0.13);
for (const x of [-6.94, 6.94]) {
  box(black, x, 1.5, -3, 0.13, 3, 0.14);
  box(black, x, 2.93, -4.25, 0.17, 0.16, 2.5);
  box(wood, x, 0.18, 0, 0.13, 0.36, 11);
  box(brass, x, 0.39, 0, 0.14, 0.04, 11);
}
box(0x494038, -6.94, 1, 1.2, 0.15, 2, 5.7);
for (let z = -1.5; z < 4; z += 0.16) box(wood, -6.82, 1, z, 0.08, 2, 0.07);
for (let z = -1; z < 4; z += 1)
  part(disc, brass, -6.74, 1.25, z, 0.36, 0.06, 0.36, 0, Math.PI / 2);
for (let x = -6; x <= 6; x += 2) {
  box(black, x, 2.92, -5.05, 0.07, 0.07, 0.9);
  box(black, x, 2.57, -4.62, 0.03, 0.74, 0.03);
  part(orb, light, x, 2.12, -4.62, 0.205, 0.205, 0.205);
  cyl(brass, x, 2.32, -4.62, 0.09, 0.11);
}
function plant(x, z) {
  cyl(black, x, 0.28, z, 0.33, 0.56);
  cyl(brass, x, 0.53, z, 0.345, 0.04);
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      r = 0.12 + 0.022 * i;
    part(
      orb,
      [0x354c20, 0x456a36, 0x638638][i % 3],
      x + Math.cos(a) * r,
      1.1 - i * 0.019,
      z - Math.sin(a) * r,
      0.12,
      0.82 - i * 0.022,
      0.06,
      a,
      -0.2 - i * 0.065,
    );
  }
}
for (const x of [-6.25, 6.25, -2.25, 2.25]) plant(x, -4.75);
for (const x of [-6.25, 6.25, 2.25, -2.25]) plant(x, 1.75);
for (const x of [-6.35, 6.35]) plant(x, 4.83);
box(green, -4.4, 0.43, 4.41, 2.45, 0.23, 0.62);
box(green, -4.4, 0.74, 4.74, 2.45, 0.94, 0.19);
box(black, -4.4, 0.18, 4.41, 2.4, 0.36, 0.6);
const seat = mergeVertices(new RoundedBoxGeometry(0.6, 0.15, 0.57, 2, 0.07)),
  back = mergeVertices(new RoundedBoxGeometry(0.62, 0.61, 0.15, 2, 0.07));
const chairModels = new Map();
function chair(color) {
  if (chairModels.has(color)) return chairModels.get(color);
  const group = new T.Group();
  part(seat, color, 0, 0.47, 0, 1, 1, 1, 0, 0, group);
  part(back, color, 0, 0.75, 0.26, 1, 1, 1, 0, 0, group);
  for (const dx of [-0.22, 0.22])
    for (const dz of [-0.21, 0.21])
      box(black, dx, 0.22, dz, 0.045, 0.44, 0.045, 0, dx * 0.3, group);
  if (color !== green)
    for (const dx of [-0.265, 0.265])
      part(
        back,
        color,
        dx,
        0.65,
        0.08,
        0.58,
        0.63,
        0.8,
        Math.sign(dx) * 1.18,
        0,
        group,
      );
  chairModels.set(color, group);
  return group;
}
for (const t of tables) {
  const { x, z, capacity: n } = t,
    round = t.shape === "round",
    width = n === 6 ? 2.65 : n === 4 ? 1.95 : 1.12;
  const top = round
    ? cyl(wood, x, 0.84, z, 0.94, 0.12, room)
    : box(0xead7b7, x, 0.84, z, width, 0.1, 1.12, 0, 0, room);
  top.name = t.mesh;
  cyl(black, x, 0.4, z, 0.18, 0.8);
  cyl(black, x, 0.04, z, 0.46, 0.08);
  cyl(brass, x, 0.94, z, 0.086, 0.1);
  cyl(light, x, 1.02, z, 0.065, 0.09);
  for (let j = 0; j < n; j++) {
    const a = round ? (j * Math.PI) / 2 + Math.PI / 4 : j < n / 2 ? 0 : Math.PI;
    const dx = round
        ? Math.sin(a) * 1.22
        : ((j % (n / 2)) - (n / 2 - 1) / 2) * 0.84,
      dz = Math.cos(a) * (round ? 1.22 : 0.92);
    const px = x + (round ? dx * 0.56 : dx),
      pz = z + dz * (round ? 0.56 : 0.36);
    cyl(0xfff6ec, px, 0.92, pz, 0.177, 0.025);
    box(black, px + 0.205, 0.92, pz, 0.024, 0.016, 0.33);
    if (t.id === "T07" && j < 2) continue;
    const model = chair(round ? wine : n === 6 ? cream : green).clone();
    model.name = "chair_" + t.id + "_" + String(j + 1).padStart(2, "0");
    model.position.set(x + dx, 0, z + dz);
    model.rotation.y = a;
    room.add(model);
  }
}
for (const [color, list] of batch)
  room.add(new T.Mesh(mergeGeometries(list), material(color)));
const data = await new GLTFExporter().parseAsync(room, { binary: true });
mkdirSync("blender/exports", { recursive: true });
writeFileSync("blender/exports/legacy.glb", new Uint8Array(data));

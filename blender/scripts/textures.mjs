import sharp from "sharp";
let seed = 741;
const rnd = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296 - 0.5;
const grids = [4, 8, 16, 32, 64, 128].map((n) => {
  const field = Array.from({ length: n * n }, rnd);
  return (x, y) => {
    x = ((x + 100) % 1) * n;
    y = ((y + 100) % 1) * n;
    const i = Math.floor(x),
      j = Math.floor(y),
      u = x - i,
      v = y - j;
    const at = (i, j) => field[(j % n) * n + (i % n)];
    return (
      (1 - v) * ((1 - u) * at(i, j) + u * at(i + 1, j)) +
      v * ((1 - u) * at(i, j + 1) + u * at(i + 1, j + 1))
    );
  };
});
for (const [name, r, g, b, type] of [
  ["Walnut", 154, 90, 47, 0],
  ["Travertine", 232, 218, 194, 1],
  ["Smoke tile", 79, 74, 71, 1],
  ["Limestone", 204, 188, 168, 1],
  ["Claret", 125, 26, 48, 2],
  ["Lagoon", 15, 86, 82, 2],
  ["Linen", 224, 199, 164, 2],
]) {
  const n = type === 2 ? 128 : 256,
    data = Buffer.alloc(n * n * 3);
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) / n,
      y = Math.floor(i / n) / n;
    const q = grids.reduce((s, f, k) => s + f(x, y) / (1 + k), 0);
    let d;
    if (!type) {
      const v = y + 0.034 * grids[0](x, y) + 0.007 * q;
      d =
        22 * grids[3](x, v * 4) +
        13 * Math.sin(628.3185 * v) +
        25 * grids[1](x, v * 8) +
        19 * rnd() +
        13 * q;
    } else if (type === 1) {
      d = q * 21 + 8 * rnd() - 20 * Math.exp(-Math.abs(q + 0.16) * 70);
    } else d = 23 * rnd() + q * 16 + 5 * Math.sin(2 * Math.PI * 53 * x);
    [r, g, b].forEach(
      (c, k) =>
        (data[3 * i + k] = Math.max(
          1,
          Math.min(255, c + d * (type === 2 ? 0.65 : 1)),
        )),
    );
  }
  await sharp(data, { raw: { width: n, height: n, channels: 3 } })
    .jpeg({ quality: 90 })
    .toFile("blender/textures/" + name + ".jpg");
}

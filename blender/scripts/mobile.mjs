import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
const name = "blender/exports/restaurant-v3";
const source = readFileSync(name + ".glb");
const end = 20 + source.readUInt32LE(12);
const doc = JSON.parse(source.subarray(20, end).toString());
const bin = source.subarray(end + 8);
const parts = [];
let offset = 0;
const pad = (buf, byte = 0) =>
  Buffer.concat([buf, Buffer.alloc((4 - (buf.length % 4)) % 4, byte)]);
for (const [index, view] of doc.bufferViews.entries()) {
  const start = view.byteOffset ?? 0;
  let data = bin.subarray(start, start + view.byteLength);
  const image = doc.images.find((i) => i.bufferView === index);
  if (image?.mimeType === "image/jpeg") {
    const size = image.name?.includes("Floor") ? 1024 : 512;
    data = await sharp(data)
      .resize({ width: size, withoutEnlargement: true })
      .jpeg({ quality: 83 })
      .toBuffer();
  }
  view.byteOffset = offset;
  view.byteLength = data.length;
  const aligned = pad(data);
  parts.push(aligned);
  offset += aligned.length;
}
doc.buffers[0].byteLength = offset;
const json = pad(Buffer.from(JSON.stringify(doc)), 32);
const header = Buffer.from(source.subarray(0, 20));
header.writeUInt32LE(28 + json.length + offset, 8);
header.writeUInt32LE(json.length, 12);
const chunk = Buffer.from(source.subarray(end, end + 8));
chunk.writeUInt32LE(offset);
writeFileSync(
  name + "-mobile.glb",
  Buffer.concat([header, json, chunk, ...parts]),
);
console.log(
  doc.images.map((i) => i.name),
  doc.nodes.filter((n) => n.name.startsWith("Interior_")).length,
);

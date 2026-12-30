// Emit one self-contained MCP-safe Python stage. Review before running in Blender.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import "./layout.mjs";
const [phase, folder] = process.argv.slice(2);
const stages = {
  "03": ["trial"],
  "04": ["layout", "block"],
  "05": ["layout", "chairs", "window"],
  "06": ["layout", "chairs", "lounge"],
  "07": ["layout", "chairs", "group"],
  "08": ["layout", "interior", "plants", "texture", "polish"],
  "09": ["layout", "final"],
};
if (!folder || !Object.hasOwn(stages, phase))
  throw Error(
    "Usage: node blender/scripts/stage.mjs 03 path-to-empty-output-tree",
  );
const out = path.resolve(folder).replaceAll("\\", "/") + "/";
const script = ["core", ...stages[phase]]
  .map((name) => readFileSync("blender/scripts/" + name + ".py", "utf8"))
  .join("\n")
  .replace("'F:/Yokoso Demo Website/blender/'", JSON.stringify(out));
for (const [, op, name] of script.matchAll(/^(save|export)\('([^']+)'\)/gm)) {
  const file =
    out + (op === "save" ? name + ".blend" : "exports/" + name + ".glb");
  if (existsSync(file))
    throw Error("Choose a new output folder to preserve " + file);
}
console.log(script);

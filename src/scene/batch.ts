import { Group, InstancedMesh, Mesh } from "three";
import { tables } from "../data/site";
import { resolveMesh } from "../services/demo";

// Static GLBs only. Flatten into world space so nested chair and plant parts
// can share a draw call without changing the cached GLTFLoader scene.
export function batchRoom(scene: Group) {
  const result = new Group();
  const batches = new Map<string, Mesh[]>();
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    if (o.name.startsWith("table_")) {
      if (!resolveMesh(o.name)) throw Error("Unknown tabletop");
      const top = o.clone(false);
      top.castShadow = top.receiveShadow = true;
      top.matrix.copy(o.matrixWorld);
      top.matrixAutoUpdate = false;
      result.add(top);
      return;
    }
    const key =
      (o.name.startsWith("Interior_") ? "inside" : "") +
      o.geometry.uuid +
      o.material.uuid;
    const list = batches.get(key) ?? [];
    list.push(o);
    batches.set(key, list);
  });
  for (const list of batches.values()) {
    const { geometry, material } = list[0];
    const batch = new InstancedMesh(geometry, material, list.length);
    list.forEach((o, i) => batch.setMatrixAt(i, o.matrixWorld));
    batch.receiveShadow = true;
    batch.castShadow = Array.isArray(material) || material.name !== "YK Glass";
    if (list[0].name.startsWith("Interior_")) {
      batch.name = "Interior";
      batch.castShadow = batch.receiveShadow = false;
    }
    if (!Array.isArray(material) && material.name === "YK Baked stone")
      batch.castShadow = batch.receiveShadow = false;
    batch.raycast = () => {};
    result.add(batch);
  }
  for (const t of tables)
    if (result.getObjectsByProperty("name", t.mesh).length !== 1)
      throw Error("Invalid floor manifest");
  result.updateMatrixWorld(true);
  return result;
}

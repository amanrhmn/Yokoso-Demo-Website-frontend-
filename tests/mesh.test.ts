import { expect, it } from "vitest";
import { Mesh, BoxGeometry, Raycaster, Vector3 } from "three";
import { resolveMesh } from "../src/services/demo";
it("raycast selects only a mapped table", () => {
  const mesh = new Mesh(new BoxGeometry());
  mesh.name = "table_T04";
  const hit = new Raycaster(
    new Vector3(0, 2, 0),
    new Vector3(0, -1, 0),
  ).intersectObject(mesh)[0];
  expect(resolveMesh(hit.object.name)).toBe("T04");
  expect(resolveMesh("chair_T04_01")).toBeUndefined();
});

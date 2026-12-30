import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { tables } from "../../src/data/site.ts";
import { resolveMesh } from "../../src/services/demo.ts";
import { batchRoom } from "../../src/scene/batch.ts";
window.verify = async (url, view) => {
  const trial = url.endsWith("t04-test.glb"),
    old = url.endsWith("/restaurant.glb");
  const begin = performance.now(),
    { scene, parser } = await new GLTFLoader().loadAsync(url),
    ms = performance.now() - begin;
  scene.updateMatrixWorld(true);
  const expected = trial ? [tables[3]] : tables;
  function check(ok, msg) {
    if (!ok) throw Error(msg);
  }
  const tops = parser.json.nodes.filter((n) => n.name?.startsWith("table_"));
  check(
    tops.length === expected.length && tops.every((n) => resolveMesh(n.name)),
    JSON.stringify(tops),
  );
  const down = (x, z) =>
    new T.Raycaster(new T.Vector3(x, 5, z), new T.Vector3(0, -1, 0));
  const center = (o) =>
    new T.Box3().setFromObject(o).getCenter(new T.Vector3());
  const hits = expected.map((t) => {
    const matches = scene.getObjectsByProperty("name", t.mesh),
      m = matches[0];
    check(matches.length === 1 && m.isMesh, t.id);
    const p = center(m),
      hit = down(t.x + 0.14, t.z).intersectObject(m)[0];
    check(
      Math.hypot(p.x - t.x, p.z - t.z) < 0.02 &&
        resolveMesh(hit?.object.name) === t.id &&
        Math.abs(
          hit.point.y - (old && t.shape !== "round" ? 0.89 : old ? 0.9 : 0.75),
        ) < 0.01,
      t.id + " " + p.toArray(),
    );
    return [
      hit.object.name,
      ...p.toArray().map((n) => +n.toFixed(3)),
      t.shape,
      t.capacity,
    ];
  });
  const chairs = [];
  scene.traverse((o) => {
    if (o.name.startsWith("chair_")) chairs.push(o);
  });
  if (!old)
    check(
      chairs.every((o) => o.parent === scene),
      "nested chair root",
    );
  check(
    chairs.length === (trial ? 2 : url.endsWith("/06-draft.glb") ? 18 : 32),
    "roots " + chairs.length,
  );
  for (const o of chairs) {
    const p = center(o),
      hit = down(p.x, p.z).intersectObject(o)[0];
    check(hit && !resolveMesh(hit.object.name), o.name);
  }
  check(!down(23, 21).intersectObject(scene).length, "miss");
  if (trial)
    check(
      center(scene.getObjectByName("Window_witness")).distanceTo(
        new T.Vector3(-3.2, 0.5, -3.55),
      ) < 0.001,
      "axes",
    );
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setSize(1100, 860);
  renderer.setClearColor(0x302922);
  document.body.append(renderer.domElement);
  const cam = new T.OrthographicCamera(-11, 11, 8.6, -8.6, 0.01, 130);
  cam.position.set(7, 17, 20);
  cam.lookAt(0, 0, 0);
  if (trial) {
    cam.position.set(-2, 3, 5);
    cam.lookAt(-4.4, 0.35, 0);
    cam.zoom = 6;
  }
  if (view === "top") {
    cam.position.set(0, 25, 0);
    cam.lookAt(0, 0, 0);
    cam.zoom = 1.4;
  }
  if (view === "back") {
    cam.position.set(-8, 16, -20);
    cam.lookAt(0, 0, 0);
  }
  cam.updateProjectionMatrix();
  const key = new T.DirectionalLight(0xfff0df, 2.05);
  key.position.set(4, 10, 6);
  scene.add(key, new T.HemisphereLight(0xfff0da, 0xac8d83, 1.7));
  for (const x of [-4, 4]) {
    const l = new T.PointLight(0xffae58, 32);
    l.position.set(x, 3, -4);
    scene.add(l);
  }
  renderer.render(scene, cam);
  const textures = parser.json.textures
    ? await parser.getDependencies("texture")
    : [];
  const { triangles, calls: rawCalls } = renderer.info.render;
  const batched = trial ? null : batchRoom(scene);
  if (batched) {
    for (const t of tables)
      check(
        down(t.x, t.z).intersectObject(batched)[0]?.object.name === t.mesh,
        "batch " + t.id,
      );
    for (const o of [...scene.children]) if (o.isLight) batched.add(o);
    renderer.render(batched, cam);
    check(triangles === renderer.info.render.triangles, "triangle loss");
  }
  return {
    hits,
    chairs: chairs.length,
    ms,
    triangles,
    rawCalls,
    batchedCalls: renderer.info.render.calls,
    materials: parser.json.materials.length,
    textures: textures.map((t) => [t.image.width, t.image.height]),
  };
};

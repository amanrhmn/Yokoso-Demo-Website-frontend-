"use client";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Html,
  OrbitControls,
  useGLTF,
  useProgress,
} from "@react-three/drei";
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Vector3, Mesh, InstancedMesh, Matrix4, Group } from "three";
import type { OrbitControls as Orbit } from "three-stdlib";
import { Minus, Plus, Focus, RotateCcw } from "lucide-react";
import { symbols, type SceneProps } from "@/features/Plan";
import { tables, floor } from "@/data/site";
import { resolveMesh } from "@/services/demo";
type Props = SceneProps & { attempt: number; fail: (s: string) => void };
function batchChairs(scene: Group) {
  const sceneCopy = scene.clone(),
    batches = new Map<string, { mesh: Mesh; matrices: Matrix4[] }>();
  sceneCopy.updateMatrixWorld();
  for (const group of [...sceneCopy.children])
    if (group.name.startsWith("chair_")) {
      group.traverse((m) => {
        if (m instanceof Mesh) {
          const key = m.geometry.uuid + m.material.uuid;
          const batch = batches.get(key) || {
            mesh: m,
            matrices: [] as Matrix4[],
          };
          batch.matrices.push(m.matrixWorld.clone());
          batches.set(key, batch);
        }
      });
      sceneCopy.remove(group);
    }
  for (const { mesh, matrices } of batches.values()) {
    const instances = new InstancedMesh(
      mesh.geometry,
      mesh.material,
      matrices.length,
    );
    matrices.forEach((m, i) => instances.setMatrixAt(i, m));
    sceneCopy.add(instances);
  }
  for (const t of tables)
    if (sceneCopy.getObjectsByProperty("name", t.mesh).length !== 1)
      throw Error("Invalid floor manifest");
  return sceneCopy;
}
function Model({ states, id, pick, attempt }: Props) {
  const { scene } = useGLTF(floor.model + (attempt ? "?retry=" + attempt : ""));
  const model = useMemo(() => batchChairs(scene), [scene]);
  useEffect(
    () => () => {
      model.traverse((m) => {
        if (m instanceof InstancedMesh) m.dispose();
      });
    },
    [model],
  );
  return (
    <>
      <primitive
        object={model}
        dispose={null}
        onClick={(e: { delta: number; object: { name: string } }) => {
          const key = resolveMesh(e.object.name);
          if (key && e.delta < 6) pick(key);
        }}
      />
      {tables.map((t, i) => (
        <group key={t.id} position={[t.x, 1.08, t.z]}>
          {id === t.id && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
              <ringGeometry args={[1.37, 1.48, 48]} />
              <meshBasicMaterial color="#329cff" />
            </mesh>
          )}
          <Html center zIndexRange={[3, 1]}>
            <button
              className="marker"
              aria-label={t.id + " " + states[i]}
              aria-pressed={id === t.id}
              onClick={() => pick(t.id)}
            >
              <span data-state={states[i]}>
                {symbols[states[i]]} {t.id}
              </span>
            </button>
          </Html>
        </group>
      ))}
      <Html center position={[0, 0.1, 5.35]} zIndexRange={[2, 1]}>
        <small
          style={{ whiteSpace: "nowrap", background: "#17130f", padding: 3 }}
        >
          ↑ Entry
        </small>
      </Html>
      <ContactShadows
        frames={1}
        resolution={512}
        position={[0, 0.015, 0]}
        scale={17}
        blur={1.5}
        far={2}
        opacity={0.65}
      />
    </>
  );
}
function Rig({
  command,
  id,
  fail,
}: {
  command: { action: string };
  id?: string;
  fail: Props["fail"];
}) {
  const { camera, size, invalidate, gl } = useThree(),
    controls = useRef<Orbit>(null);
  const fit = Math.min(size.width / 18.8, size.height / 15.7);
  const target = useRef<{ point: Vector3; zoom: number; pos: Vector3 } | null>(
    null,
  );
  const perf = useRef({ slow: 0 });
  useLayoutEffect(() => {
    camera.zoom = fit;
    camera.updateProjectionMatrix();
    invalidate();
  }, [size, fit, camera, invalidate]);
  useEffect(() => {
    const el = gl.domElement;
    const lost = () =>
      fail("The graphics context was lost. Your visit is saved.");
    el.addEventListener("webglcontextlost", lost);
    return () => el.removeEventListener("webglcontextlost", lost);
  }, [gl, fail]);
  useEffect(() => {
    const c = controls.current,
      action = command.action;
    if (!c || !action) return;
    const t = tables.find((t) => t.id === id);
    const point = c.target.clone(),
      pos = camera.position.clone();
    let zoom = camera.zoom;
    if (action === "Reset") {
      point.set(0, 0, 0);
      pos.set(7, 17, 20);
      zoom = fit;
    } else if (action === "Focus" && t) {
      point.set(t.x, 0.8, t.z);
      pos.add(point.clone().sub(c.target));
      zoom = fit * 2.35;
    } else zoom *= action === "Zoom in" ? 1.25 : 0.8;
    target.current = {
      point,
      pos,
      zoom: Math.min(fit * 4, Math.max(fit * 0.6, zoom)),
    };
    invalidate();
  }, [command]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame((_, dt) => {
    const p = perf.current;
    p.slow = dt > 0.085 && dt < 0.45 ? p.slow + dt : 0;
    if (p.slow > 5)
      fail("3D is running slowly. Switch to a lighter view or retry.");
    const c = controls.current,
      d = target.current;
    if (!c || !d) return;
    const end =
      Math.abs(camera.zoom - d.zoom) < 0.05 &&
      camera.position.distanceTo(d.pos) < 0.02;
    const a =
      end || matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : 1 - Math.exp(-12 * dt);
    camera.position.lerp(d.pos, a);
    c.target.lerp(d.point, a);
    camera.zoom += (d.zoom - camera.zoom) * a;
    camera.updateProjectionMatrix();
    c.update();
    if (a === 1) target.current = null;
    else invalidate();
  });
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      maxPolarAngle={1.29}
      minZoom={fit * 0.6}
      maxZoom={fit * 4}
      onStart={() => (target.current = null)}
    />
  );
}
function Progress() {
  const { active, progress } = useProgress();
  return active ? (
    <div className="absolute left-4 top-4" role="status">
      Loading room {Math.round(progress)}%
    </div>
  ) : null;
}
export default function Room(props: Props) {
  const [command, run] = useState({ action: "" });
  return (
    <>
      <div className="scene">
        <Canvas
          orthographic
          camera={{ position: [7, 17, 20], near: 0.1, far: 120 }}
          dpr={[1, 1.5]}
          frameloop="demand"
          gl={{ antialias: true }}
          onCreated={({ gl }) =>
            gl.domElement.addEventListener("webglcontextcreationerror", () =>
              props.fail("WebGL is unavailable."),
            )
          }
        >
          <hemisphereLight
            intensity={1.65}
            color="#fff0da"
            groundColor="#ac8d83"
          />
          <directionalLight
            position={[4, 10, 6]}
            intensity={2.05}
            color="#fff0df"
          />
          <pointLight position={[-4, 3, -4]} intensity={32} color="#ffae58" />
          <pointLight position={[4, 3, -4]} intensity={35} color="#ffae58" />
          <Rig command={command} id={props.id} fail={props.fail} />
          <Suspense fallback={null}>
            <Model {...props} />
          </Suspense>
        </Canvas>
        <Progress />
        <div className="tools">
          {[Plus, Minus, Focus, RotateCcw].map((Icon, i) => {
            const action = ["Zoom in", "Zoom out", "Focus", "Reset"][i];
            return (
              <button
                key={action}
                aria-label={action}
                title={action}
                disabled={i === 2 && !props.id}
                onClick={() => run({ action })}
              >
                <Icon size={19} />
              </button>
            );
          })}
        </div>
      </div>
      <small>
        Drag to orbit · Pinch or scroll to zoom · Two fingers or right drag to
        pan
      </small>
    </>
  );
}

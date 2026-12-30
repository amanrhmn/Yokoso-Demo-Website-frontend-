"use client";
import {
  Canvas,
  useThree,
  useFrame,
  type ThreeEvent,
} from "@react-three/fiber";
import {
  ContactShadows,
  Html,
  OrbitControls,
  useGLTF,
  useTexture,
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
import {
  Vector3,
  Matrix4,
  type Group,
  InstancedMesh,
  EquirectangularReflectionMapping,
  SRGBColorSpace,
} from "three";
import type { OrbitControls as Orbit } from "three-stdlib";
import { Inside, Enclosure, Windows, type Mode } from "./Inside";
import {
  Tags,
  Maximize2,
  Minimize2,
  Footprints,
  Armchair,
  Box,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { Minus, Plus, Focus, RotateCcw } from "lucide-react";
import { symbols, type SceneProps } from "@/features/Plan";
import { tables, floor } from "@/data/site";
import { resolveMesh } from "@/services/demo";
import { batchRoom } from "./batch";
type Props = SceneProps & { attempt: number; fail: (s: string) => void };
function Reflections() {
  const texture = useTexture("/images/room-reflection.jpg");
  const { scene, invalidate } = useThree();
  useLayoutEffect(() => {
    const previous = scene.environment,
      intensity = scene.environmentIntensity;
    texture.mapping = EquirectangularReflectionMapping;
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    scene.environment = texture;
    scene.environmentIntensity = 0.65;
    invalidate();
    return () => {
      scene.environment = previous;
      scene.environmentIntensity = intensity;
    };
  }, [scene, texture, invalidate]);
  return null;
}
// One instanced draw for the soft contact at the foot of each place setting.
function TableShadows({ scene }: { scene: Group }) {
  const ref = useRef<InstancedMesh>(null);
  const matrices = useMemo(() => {
    const result: Matrix4[] = [];
    scene.traverse((o) => {
      const size = o.name.startsWith("Porcelain")
        ? 0.36
        : o.name.startsWith("Tumbler")
          ? 0.136
          : o.name.startsWith("Amber") || o.name.startsWith("Vase")
            ? 0.22
            : 0;
      if (!size) return;
      const p = o.getWorldPosition(new Vector3());
      result.push(
        new Matrix4()
          .makeRotationX(-Math.PI / 2)
          .scale(new Vector3(size, size, 1))
          .setPosition(p.x, 0.751, p.z),
      );
    });
    return result;
  }, [scene]);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  }, [matrices]);
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, matrices.length]}
      raycast={() => {}}
    >
      <planeGeometry />
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader="varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}"
        fragmentShader="varying vec2 vUv; void main(){float d=length(vUv-.5);gl_FragColor=vec4(.095,.044,.015,.62*(1.-smoothstep(.16,.5,d)));}"
      />
    </instancedMesh>
  );
}
function Model({
  states,
  id,
  pick,
  attempt,
  labels,
  inside,
}: Props & { labels: boolean; inside: boolean }) {
  const [url] = useState(() =>
    floor.mobileModel && window.matchMedia("(max-width: 760px)").matches
      ? floor.mobileModel
      : floor.model,
  );
  const { scene } = useGLTF(url + (attempt ? "?retry=" + attempt : ""));
  const [hover, setHover] = useState<string>();
  const model = useMemo(() => batchRoom(scene), [scene]);
  useLayoutEffect(() => {
    for (const part of model.children)
      if (part.name === "Interior") part.visible = inside;
  }, [model, inside]);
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
      {/* The room is static. Cache the sun shadow when the GLB mounts. */}
      {floor.version === 3 && <TableShadows scene={scene} />}
      <directionalLight
        castShadow
        shadow-autoUpdate={false}
        shadow-needsUpdate={true}
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-bottom={-9}
        shadow-camera-top={9}
        shadow-camera-near={0.1}
        shadow-camera-far={35}
        shadow-normalBias={0.012}
        shadow-bias={-0.00015}
        shadow-radius={3}
        position={[-5, 10, -5]}
        intensity={inside ? 1.28 : 2.05}
        color="#fff0df"
      />
      <primitive
        object={model}
        dispose={null}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHover(resolveMesh(e.object.name));
        }}
        onPointerOut={() => setHover(undefined)}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          if (inside) return;
          const key = resolveMesh(e.object.name);
          if (key && e.delta < 6) pick(key);
        }}
      />
      {!inside &&
        tables.map((t, i) => (
          <group key={t.id} position={[t.x, 1.72, t.z]}>
            {id === t.id && (
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -1.685, 0]}
                scale={[t.capacity === 6 ? 1.28 : 1, 1, 1]}
              >
                <ringGeometry args={[1.24, 1.31, 64]} />
                <meshBasicMaterial color="#329cff" />
              </mesh>
            )}
            {labels && (
              <Html center zIndexRange={[3, 1]}>
                <button
                  className="marker"
                  title={t.zone + " · " + t.capacity + " seats"}
                  data-hover={hover === t.id}
                  aria-label={t.id + " " + states[i]}
                  aria-pressed={id === t.id}
                  onClick={() => pick(t.id)}
                >
                  <span data-availability={states[i]}>
                    {symbols[states[i]]} {t.id}
                    <em className="capacity"> · {t.capacity} seats</em>
                  </span>
                </button>
              </Html>
            )}
          </group>
        ))}
      {!inside && labels && (
        <Html center position={[floor.entryX, 0.1, 5.35]} zIndexRange={[2, 1]}>
          <small
            style={{ whiteSpace: "nowrap", background: "#17130f", padding: 3 }}
          >
            ↑ Entry
          </small>
        </Html>
      )}
      {floor.version !== 3 && (
        <ContactShadows
          frames={1}
          resolution={1024}
          position={[0, 0.015, 0]}
          scale={17}
          blur={1.35}
          far={2}
          opacity={0.65}
        />
      )}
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
  const fit = Math.min(size.width / 18.5, size.height / 15.2);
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
    // Consume residual pointer motion before starting a camera command.
    const damping = c.enableDamping;
    c.enableDamping = false;
    c.update();
    c.enableDamping = damping;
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
  const [mode, setMode] = useState<Mode>("overview"),
    [labels, toggle] = useState(true),
    [expanded, expand] = useState(false);
  const keys = useRef(new Set<string>()),
    container = useRef<HTMLDivElement>(null),
    expandBtn = useRef<HTMLButtonElement>(null);
  const inside = mode !== "overview";
  const table = tables.find((t) => t.id === props.id);
  function switchTo(next: Mode) {
    keys.current.clear();
    setMode(next);
    run({ action: "" });
    if (!expanded) container.current?.scrollIntoView({ block: "nearest" });
  }
  useEffect(() => {
    if (!expanded) return;
    const el = container.current!;
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        expand(false);
        return;
      }
      if (e.key !== "Tab") return;
      const buttons = el.querySelectorAll<HTMLButtonElement>("button:enabled");
      const a = buttons[0],
        z = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z?.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a?.focus();
      }
    }
    window.addEventListener("keydown", key);
    const trigger = expandBtn.current;
    trigger?.focus();
    return () => {
      window.removeEventListener("keydown", key);
      trigger?.focus({ preventScroll: true });
    };
  }, [expanded]);
  function hold(code: string, held: boolean) {
    if (held) keys.current.add(code);
    else keys.current.delete(code);
    run({ action: "" });
  }
  return (
    <>
      <div
        className={
          "scene" + (expanded ? " expanded" : "") + (inside ? " inside" : "")
        }
        ref={container}
        role={expanded ? "dialog" : "region"}
        aria-modal={expanded || undefined}
        aria-label="Interactive dining room"
      >
        <Canvas
          shadows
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
            intensity={inside ? 0.77 : 1.08}
            color="#fff0da"
            groundColor="#ac8d83"
          />

          <pointLight position={[-4, 3, -4]} intensity={17} color="#ffae58" />
          <pointLight position={[4, 3, -4]} intensity={17} color="#ffae58" />
          <pointLight
            position={[0, 2.45, -4.4]}
            intensity={10}
            color="#ffc47f"
          />
          {inside ? (
            <>
              <Inside
                keys={keys}
                seat={mode === "seat" ? props.id : undefined}
              />
              <Enclosure />
            </>
          ) : (
            <Rig command={command} id={props.id} fail={props.fail} />
          )}
          <Suspense fallback={null}>
            <Windows />
            {floor.version === 3 && <Reflections />}
          </Suspense>
          <Suspense fallback={null}>
            <Model {...props} labels={labels} inside={inside} />
          </Suspense>
        </Canvas>
        <Progress />
        <div className="tourModes">
          {inside ? (
            <button onClick={() => switchTo("overview")}>
              <Box size={16} />
              Overview
            </button>
          ) : (
            <button onClick={() => switchTo("walk")}>
              <Footprints size={17} />
              Walk inside
            </button>
          )}
          {table && mode !== "seat" && (
            <button onClick={() => switchTo("seat")}>
              <Armchair size={17} />
              <span>View from {table.id}</span>
            </button>
          )}
        </div>
        <div className="displayTools">
          {!inside && (
            <button
              aria-label={labels ? "Hide table labels" : "Show table labels"}
              title={labels ? "Hide labels" : "Show labels"}
              aria-pressed={labels}
              onClick={() => toggle(!labels)}
            >
              <Tags size={18} />
            </button>
          )}
          <button
            ref={expandBtn}
            title={expanded ? "Exit full screen" : "Full screen"}
            aria-label={expanded ? "Exit full screen" : "Full screen"}
            onClick={() => expand(!expanded)}
          >
            {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        </div>
        {mode === "walk" && (
          <div className="walkKeys">
            {[ArrowLeft, ArrowUp, ArrowDown, ArrowRight].map((Icon, i) => {
              const code = ["KeyA", "KeyW", "KeyS", "KeyD"][i];
              return (
                <button
                  key={code}
                  aria-label={
                    ["Step left", "Move forward", "Move back", "Step right"][i]
                  }
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    hold(code, true);
                  }}
                  onLostPointerCapture={() => hold(code, false)}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") hold(code, true);
                  }}
                  onKeyUp={() => hold(code, false)}
                  onBlur={() => hold(code, false)}
                >
                  <Icon size={18} />
                </button>
              );
            })}
          </div>
        )}
        {inside && (
          <div className="insideHint">
            {mode === "walk"
              ? "Drag to look · WASD or hold arrows to walk"
              : table?.zone + " · " + props.id + " · Drag to look around"}
          </div>
        )}
        {expanded && !inside && table && (
          <button
            className="fullChoice"
            onClick={() => {
              expand(false);
              requestAnimationFrame(() => props.pick(table.id));
            }}
          >
            Table {table.id} · {table.capacity} seats · Details →
          </button>
        )}
        {!inside && (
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
        )}
      </div>
      <small>
        {inside
          ? "Use Overview to return to table selection."
          : "Drag to orbit · Pinch or scroll to zoom · Select a table for a seated view."}
      </small>
    </>
  );
}

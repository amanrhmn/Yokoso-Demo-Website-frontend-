import {
  useLayoutEffect,
  useRef,
  useEffect,
  type MutableRefObject,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, useTexture } from "@react-three/drei";
import {
  DoubleSide,
  SRGBColorSpace,
  type PerspectiveCamera as Camera,
} from "three";
import { tables, floor } from "@/data/site";

export type Mode = "overview" | "seat" | "walk";
export type Controls = MutableRefObject<Set<string>>;
const pots = [
  [-6.25, -4.69],
  [6.25, -4.69],
  [-2.24, -4.85],
  [2.25, -4.85],
  [-6.06, -1.55],
  [-6.02, 1.69],
  [6.22, -1.76],
  [6.21, 1.62],
  [2.2, 1.65],
  [6.36, 4.84],
  [-6.24, 4.82],
];
function clear(x: number, z: number) {
  return (
    Math.abs(x) < 6.23 &&
    Math.abs(z) < 4.9 &&
    !pots.some(([a, b]) => Math.hypot(x - a, z - b) < 0.64) &&
    !tables.some((t) =>
      t.shape === "round"
        ? Math.hypot(x - t.x, z - t.z) < 1.38
        : Math.abs(x - t.x) <
            (t.capacity === 6 ? 1.45 : t.capacity === 4 ? 1.26 : 0.88) &&
          Math.abs(z - t.z) < 1.34,
    )
  );
}

export function Inside({ seat, keys }: { seat?: string; keys: Controls }) {
  const { gl, invalidate } = useThree(),
    cam = useRef<Camera>(null),
    velocity = useRef([0, 0]),
    reduced = useRef(false),
    angles = useRef([0, 0]);
  useEffect(() => {
    invalidate();
  });
  const t = tables.find((t) => t.id === seat);
  useLayoutEffect(() => {
    const c = cam.current!;
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    velocity.current.fill(0);
    if (t) {
      const side =
        t.shape === "round"
          ? t.x > 0
            ? 0.59
            : -0.59
          : t.id === "T07"
            ? -0.42
            : 0;
      const dz =
        t.shape === "round" ? 0.59 : t.zone === "Window seats" ? -0.71 : 0.71;
      c.position.set(t.x + side, 1.21, t.z + dz);
      angles.current = [Math.atan2(side, dz), -0.265];
    } else {
      c.position.set(floor.entryX, 1.53, 4.75);
      angles.current = [-0.28, -0.12];
    }
    invalidate();
  }, [t, invalidate]);
  useEffect(() => {
    const canvas = gl.domElement,
      held = keys.current;
    let pointer = -1,
      x = 0,
      y = 0;
    function start(e: PointerEvent) {
      if (pointer !== -1) return;
      pointer = e.pointerId;
      x = e.clientX;
      y = e.clientY;
      canvas.setPointerCapture(pointer);
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== pointer) return;
      angles.current[0] -= (e.clientX - x) * 0.005;
      angles.current[1] -= (e.clientY - y) * 0.004;
      x = e.clientX;
      y = e.clientY;
      invalidate();
    }
    function end(e: PointerEvent) {
      if (e.pointerId === pointer) pointer = -1;
    }
    function down(e: KeyboardEvent) {
      if (
        (e.target instanceof HTMLElement &&
          e.target !== document.body &&
          !e.target.closest(".scene")) ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        document.querySelector('[role="dialog"]:not(.scene)') ||
        (e.target instanceof HTMLElement &&
          e.target.matches("input,select,textarea"))
      )
        return;
      if (
        [
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
        ].includes(e.code)
      ) {
        e.preventDefault();
        held.add(e.code);
        invalidate();
      }
    }
    function up(e: KeyboardEvent) {
      held.delete(e.code);
    }
    function reset() {
      velocity.current.fill(0);
      held.clear();
      pointer = -1;
    }
    canvas.addEventListener("pointerdown", start);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("lostpointercapture", end);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", reset);
    return () => {
      reset();
      canvas.removeEventListener("pointerdown", start);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", end);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", reset);
    };
  }, [gl, keys, invalidate]);
  useFrame((_, delta) => {
    const c = cam.current;
    if (!c) return;
    const dt = Math.min(delta, 0.045),
      a = angles.current,
      p = c.position,
      k = (v: string) => Number(keys.current.has(v));
    a[0] += (k("ArrowLeft") - k("ArrowRight")) * dt * 1.6;
    a[1] = Math.max(
      -1.05,
      Math.min(0.63, a[1] + (k("ArrowUp") - k("ArrowDown")) * dt),
    );
    c.rotation.set(a[1], a[0], 0, "YXZ");
    if (!t) {
      const v = velocity.current,
        blend = reduced.current ? 1 : 1 - Math.exp(-16 * dt);
      v[0] += (k("KeyW") - k("KeyS") - v[0]) * blend;
      v[1] += (k("KeyD") - k("KeyA") - v[1]) * blend;
      if (Math.hypot(...v) > 0.005) invalidate();
      const [f, r] = v,
        s = (dt * 1.95) / Math.max(1, Math.hypot(f, r));
      const x = p.x + (r * Math.cos(a[0]) - f * Math.sin(a[0])) * s,
        z = p.z - (f * Math.cos(a[0]) + r * Math.sin(a[0])) * s;
      if (clear(x, p.z)) p.x = x;
      if (clear(p.x, z)) p.z = z;
    }
    if (keys.current.size) invalidate();
  });
  return (
    <PerspectiveCamera makeDefault ref={cam} near={0.04} far={75} fov={68} />
  );
}

export function Windows() {
  const view = useTexture("/images/dusk.webp");
  useLayoutEffect(() => {
    view.colorSpace = SRGBColorSpace;
    view.needsUpdate = true;
  }, [view]);
  return (
    <mesh position={[0, 1.53, -5.535]}>
      <planeGeometry args={[13.95, 3.03]} />
      <meshBasicMaterial map={view} color="#ffdec6" toneMapped={false} />
    </mesh>
  );
}

export function Enclosure() {
  return (
    <group>
      <color attach="background" args={["#251d19"]} />
      <mesh position={[0, 3.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 11]} />
        <meshStandardMaterial color="#392e24" side={DoubleSide} />
      </mesh>
      {[-4, -2, 0, 2, 4].map((z) => (
        <mesh key={z} position={[0, 3.12, z]}>
          <boxGeometry args={[14, 0.21, 0.15]} />
          <meshStandardMaterial color="#191917" />
        </mesh>
      ))}
      {[-7, 7].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 1.6, 0]}>
            <boxGeometry args={[0.06, 3.25, 11]} />
            <meshStandardMaterial color="#54453a" />
          </mesh>
          <mesh position={[x > 0 ? -0.05 : 0.05, 2.95, 0]}>
            <boxGeometry args={[0.04, 0.025, 11]} />
            <meshBasicMaterial color="#ffd18a" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.6, 5.56]}>
        <boxGeometry args={[14, 3.25, 0.08]} />
        <meshStandardMaterial color="#614331" />
      </mesh>
      {[-4.4, 0, 4.4].flatMap((x) =>
        [0, 3.55].map((z) => (
          <group key={x + ":" + z} position={[x, 2.34, z]}>
            <mesh position={[0, 0.39, 0]}>
              <cylinderGeometry args={[0.013, 0.013, 0.82, 8]} />
              <meshStandardMaterial color="#211910" />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.185, 24, 12]} />
              <meshBasicMaterial color="#ffdfa5" toneMapped={false} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.26, 0.014, 8, 36]} />
              <meshStandardMaterial color="#ac7d39" />
            </mesh>
          </group>
        )),
      )}
      <pointLight
        position={[0, 2.35, 2.5]}
        intensity={18}
        distance={9}
        color="#ffcc85"
      />
    </group>
  );
}

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as T from "three";
import { architecture } from "./architecture";
import {
  MapPin,
  Maximize,
  Minimize,
  LocateFixed,
  RotateCcw,
} from "lucide-react";
import type { Job } from "./main";
import { ground, stands } from "./model";
const vector = (v: number[]) => new T.Vector3(...v);
function Scene({
  j,
  action,
  overlay,
}: {
  overlay: React.RefObject<HTMLDivElement | null>;
  j: Job;
  action: string;
}) {
  const { camera, size } = useThree();
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const roof = useRef<T.MeshStandardMaterial>(null!);
  const details = useMemo(() => architecture(), []);
  const canopy = useMemo(() => architecture(true), []);
  const blocks = useMemo(() => stands(j.block), []),
    floor = useMemo(ground, []);
  const gold = useRef<T.MeshStandardMaterial>(null!);
  const dot = useRef<T.Mesh>(null!);
  const route = useMemo(() => new T.CatmullRomCurve3(j.route.map(vector)), [j]);
  const tube = useMemo(
    () => new T.TubeGeometry(route, 300, 1.32, 8, false),
    [route],
  );
  const outline = useMemo(
    () => new T.TubeGeometry(route, 300, 1.98, 8, false),
    [route],
  );
  const markers = useMemo(
    () => [
      route.getPoint(0),
      route.getPoint(1),
      new T.Vector3(-78, 5, -30),
      new T.Vector3(-78, 5, 30),
    ],
    [route],
  );
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const age = useRef(0),
    start = useRef(0);
  const flight = useRef<null | {
    from: T.Vector3;
    to: T.Vector3;
    a: T.Vector3;
    b: T.Vector3;
    z: number;
    Z: number;
  }>(null);
  useEffect(
    () => () => {
      details.dispose();
      canopy.dispose();
      floor.dispose();
      tube.dispose();
      outline.dispose();
      Object.values(blocks).forEach((g) => g.dispose());
    },
    [],
  );
  useEffect(() => {
    const ctrl = controls.current!;
    const zoom = Math.min(size.width / 246, size.height / 256);
    const close = action.startsWith("start");
    const pos = close ? new T.Vector3(-138, 290, 60) : vector(j.camera),
      target = close ? new T.Vector3(-78, 0, 0) : vector(j.target);
    const auto = action === "auto",
      reset = action.startsWith("reset");
    const overview = new T.Vector3(-230, 240, 110);
    if (auto) {
      camera.position.copy(overview);
      camera.zoom = zoom;
      ctrl.target.set(0, 0, 0);
      camera.updateProjectionMatrix();
      ctrl.update();
    }
    start.current = age.current + (auto ? 0.6 : 0);
    flight.current = {
      from: camera.position.clone(),
      to: reset ? overview : pos.add(target),
      a: ctrl.target.clone(),
      b: reset ? new T.Vector3() : target,
      z: camera.zoom,
      Z: zoom * (close ? 1.95 : reset ? 1 : 1.08),
    };
    ctrl.minZoom = zoom * 0.7;
    ctrl.maxZoom = zoom * 3;
  }, [action, size.width, size.height]);
  useFrame((_, dt) => {
    const time = (age.current += Math.min(0.06, dt));
    const f = flight.current;
    const opacity = action.startsWith("reset")
      ? 1
      : action === "auto" && !reduced
        ? 1 - T.MathUtils.smoothstep(time - start.current, 0, 1.05)
        : 0;
    roof.current.opacity = opacity;
    roof.current.visible = opacity > 0.01;
    if (f) {
      const t = reduced
        ? 1
        : T.MathUtils.smoothstep(
            time - start.current,
            0,
            action === "auto" ? 1.65 : 0.8,
          );
      camera.position.lerpVectors(f.from, f.to, t);
      camera.zoom = T.MathUtils.lerp(f.z, f.Z, t);
      controls.current!.target.lerpVectors(f.a, f.b, t);
      camera.updateProjectionMatrix();
      controls.current!.update();
      if (t === 1) flight.current = null;
    }
    camera.updateMatrixWorld();
    markers.forEach((v, i) => {
      const el = overlay.current?.children[i] as HTMLElement;
      if (!el) return;
      const q = v.clone().project(camera);
      el.style.left = (q.x + 1) * 50 + "%";
      el.style.top = (1 - q.y) * 50 + "%";
    });
    gold.current.emissiveIntensity = reduced
      ? 0.28
      : 0.32 + 0.16 * Math.sin(time * 3);
    const progress = reduced ? 1 : Math.min(1, time / 2);
    tube.setDrawRange(0, Math.floor(progress * 300) * 48);
    outline.setDrawRange(0, tube.drawRange.count);
    dot.current.visible = !reduced;
    if (!reduced) route.getPointAt(
      progress < 1 ? progress : ((time - 2) % 2) / 2,
      dot.current.position,
    );
  });
  return (
    <>
      <OrbitControls
        ref={controls}
        enablePan={false}
        minPolarAngle={0.14}
        maxPolarAngle={1.22}
        onStart={() => (flight.current = null)}
      />
      <hemisphereLight intensity={1.45} groundColor="#a5b8d0" />
      <directionalLight position={[-45, 90, 25]} intensity={1.75} />
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[256, 256]} />
        <meshBasicMaterial transparent map={floor} />
      </mesh>
      <mesh geometry={details}>
        <meshStandardMaterial vertexColors />
      </mesh>
      <mesh geometry={canopy}>
        <meshStandardMaterial
          ref={roof}
          transparent
          vertexColors
          depthWrite={false}
        />
      </mesh>
      {Object.entries(blocks).map(([id, g]) => (
        <mesh key={id} name={"Block " + id} geometry={g}>
          {id === j.block ? (
            <meshStandardMaterial
              ref={gold}
              vertexColors
              color="#ffbd00"
              emissive="#ffaa00"
              side={T.DoubleSide}
            />
          ) : (
            <meshStandardMaterial vertexColors side={T.DoubleSide} />
          )}
        </mesh>
      ))}
      {[-41, 41].map((z) => (
        <group key={z} position={[0, 0, z]}>
          {[-3, 3].map((x) => (
            <mesh key={x} position={[x, 1, 0]}>
              <boxGeometry args={[0.35, 2, 0.35]} />
              <meshBasicMaterial />
            </mesh>
          ))}
          <mesh position={[0, 2, 0]}>
            <boxGeometry args={[6.35, 0.35, 0.35]} />
            <meshBasicMaterial />
          </mesh>
        </group>
      ))}
      <mesh geometry={outline} renderOrder={3}>
        <meshBasicMaterial transparent depthTest={false} color="white" />
      </mesh>
      <mesh geometry={tube} renderOrder={4}>
        <meshBasicMaterial depthTest={false} color="#ef323e" transparent />
      </mesh>
      <mesh ref={dot} renderOrder={5}>
        <sphereGeometry args={[0.9, 10, 8]} />
        <meshBasicMaterial depthTest={false} transparent />
      </mesh>
    </>
  );
}
export default function Stadium({ j }: { j: Job }) {
  const [full, toggle] = useState(false),
    [action, set] = useState("auto"),
    [visible, see] = useState(true);
  const overlay = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      see(entry.isIntersecting),
    );
    observer.observe(ref.current!);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    document.addEventListener("keydown", escape);
    return () => {
      observer.disconnect();
      document.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <div ref={ref} className={"map " + (full ? "full" : "")}>
      <Canvas
        orthographic
        camera={{ position: [0, 230, 200], near: 0.1, far: 800 }}
        dpr={[1, 1.6]}
        frameloop={visible ? "always" : "never"}
      >
        <Scene overlay={overlay} j={j} action={action} />
      </Canvas>
      <div ref={overlay} className="absolute inset-0 pointer-events-none">
        <div className="pin">
          <span>Start</span>
        </div>
        <div
          hidden={action.startsWith("start")}
          className={"tag " + (j.block === "17b" ? "lower" : "")}
        >
          Block {j.block}
        </div>
        {action.startsWith("start") && (
          <>
            <span className="stair">Nordtreppe</span>
            <span className="stair">Südtreppe</span>
          </>
        )}
      </div>
      <button
        aria-label={full ? "Verkleinern" : "Vollbild"}
        onClick={() => toggle(!full)}
      >
        {full ? <Minimize /> : <Maximize />}
      </button>
      <button
        className="startView"
        aria-label="VIP-Brücke und Treppen anzeigen"
        onClick={() => set("start" + Date.now())}
      >
        <MapPin />
        Start
      </button>
      <div className="tools">
        <button
          aria-label="Ziel fokussieren"
          onClick={() => set("focus" + Date.now())}
        >
          <LocateFixed />
        </button>
        <button
          aria-label="Übersicht"
          title="Übersicht mit Dach"
          onClick={() => set("reset" + Date.now())}
        >
          <RotateCcw />
        </button>
      </div>
      <span className="legend">Beispielroute</span>
    </div>
  );
}

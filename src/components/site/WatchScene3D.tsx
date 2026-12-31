import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type WatchVariant = "story" | "teaser" | "still";

export type WatchSceneProps = {
  variant: WatchVariant;
  progress?: MotionValue<number> | undefined;
  paused?: boolean;
  onReady?: (() => void) | undefined;
};

const CASE_W = 2.6;
const CASE_H = 3.16;
const SCREEN_W = 2.14;
const SCREEN_H = 2.7;
const FACE_W = 512;
const FACE_H = 640;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number) => t * t * t;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function roundedRectShape(width: number, height: number, radius: number) {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(w, h - r);
  shape.absarc(w - r, h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-w + r, h);
  shape.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-w, -h + r);
  shape.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** Rounded-rect prism whose final width/height match `width`/`height` and whose depth is `depth + 2 * bevel`. */
function extrudeRoundedRect(
  width: number,
  height: number,
  radius: number,
  depth: number,
  bevel: number,
  bevelSegments = 8,
  curveSegments = 24,
) {
  const geometry = new THREE.ExtrudeGeometry(roundedRectShape(width, height, radius), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments,
    steps: 1,
  });
  geometry.center();
  return geometry;
}

/** Flat rounded-rect face with UVs remapped to 0..1 so a canvas texture maps cleanly. */
function screenGeometry(width: number, height: number, radius: number) {
  const geometry = new THREE.ShapeGeometry(roundedRectShape(width, height, radius), 24);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const pos = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  const w = box.max.x - box.min.x;
  const h = box.max.y - box.min.y;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - box.min.x) / w, (pos.getY(i) - box.min.y) / h);
  }
  uv.needsUpdate = true;
  return geometry;
}

/** A flat watch band swept along a curve in the YZ plane (consistent frame, no twisting). */
function buildBandGeometry(points: [number, number][], halfWidth: number, halfThickness: number) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([y, z]) => new THREE.Vector3(0, y, z)),
    false,
    "centripetal",
    0.5,
  );
  const segments = 84;
  const ring = 24;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    curve.getPointAt(u, p);
    curve.getTangentAt(u, tangent);
    normal.set(0, -tangent.z, tangent.y).normalize();
    for (let j = 0; j < ring; j++) {
      const angle = (j / ring) * Math.PI * 2;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const sx = Math.sign(c) * Math.pow(Math.abs(c), 0.55) * halfWidth;
      const sy = Math.sign(s) * Math.pow(Math.abs(s), 0.9) * halfThickness;
      positions.push(p.x + sx, p.y + normal.y * sy, p.z + normal.z * sy);
      uvs.push(j / ring, u * 8);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < ring; j++) {
      const next = (j + 1) % ring;
      const a = i * ring + j;
      const b = (i + 1) * ring + j;
      const a2 = i * ring + next;
      const b2 = (i + 1) * ring + next;
      indices.push(a, b, a2, b, b2, a2);
    }
  }

  const startCenter = positions.length / 3;
  const start = curve.getPointAt(0);
  positions.push(start.x, start.y, start.z);
  uvs.push(0.5, 0);
  for (let j = 0; j < ring; j++) {
    indices.push(startCenter, (j + 1) % ring, j);
  }

  const endCenter = positions.length / 3;
  const end = curve.getPointAt(1);
  positions.push(end.x, end.y, end.z);
  uvs.push(0.5, 1);
  const base = segments * ring;
  for (let j = 0; j < ring; j++) {
    indices.push(endCenter, base + j, base + ((j + 1) % ring));
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makeKnurlTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 8;
  const ctx = canvas.getContext("2d")!;
  for (let x = 0; x < 128; x++) {
    const v = Math.sin((x / 128) * Math.PI * 2 * 20) * 0.5 + 0.5;
    const shade = Math.round(v * 255);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, 0, 1, 8);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawFace(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  ctx.clearRect(0, 0, w, h);

  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, "#0b0b13");
  base.addColorStop(0.55, "#050507");
  base.addColorStop(1, "#020203");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 0, 0, w / 2, 0, w * 1.05);
  glow.addColorStop(0, "rgba(148,112,255,0.42)");
  glow.addColorStop(0.45, "rgba(110,90,255,0.12)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Status row
  ctx.fillStyle = "#5fe6a6";
  ctx.beginPath();
  ctx.arc(w / 2 - 64, 58, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "700 19px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#6ff0b4";
  ctx.fillText("N O R M A L", w / 2 + 12, 59);

  // Clock
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  ctx.font = "600 130px Sora, Inter, system-ui, sans-serif";
  ctx.shadowColor = "rgba(150,115,255,0.6)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#fbfbff";
  ctx.fillText(`${hh}:${mm}`, w / 2, 165);
  ctx.shadowBlur = 0;

  ctx.font = "500 17px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.42)";
  ctx.fillText("Your baseline · Day 12", w / 2, 244);

  // Waveform tile
  roundRectPath(ctx, 44, 278, w - 88, 100, 30);
  ctx.fillStyle = "rgba(255,255,255,0.055)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.09)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const bars = 31;
  for (let i = 0; i < bars; i++) {
    const u = i / (bars - 1);
    const x = 70 + u * (w - 140);
    const envelope = Math.sin(u * Math.PI);
    const wave =
      0.35 + 0.65 * Math.abs(Math.sin(time * 2.4 + i * 0.5) * Math.cos(time * 0.9 + i * 0.21));
    const half = 5 + wave * envelope * 40;
    const grad = ctx.createLinearGradient(0, 328 - half, 0, 328 + half);
    grad.addColorStop(0, "#bda4ff");
    grad.addColorStop(1, "#ff79d8");
    ctx.fillStyle = grad;
    roundRectPath(ctx, x - 2.5, 328 - half, 5, half * 2, 2.5);
    ctx.fill();
  }

  // Metric tiles
  const tileW = (w - 88 - 16) / 2;
  const tiles = [
    { value: "72", unit: "bpm", label: "Resting HR" },
    { value: "7.4", unit: "h", label: "Sleep logged" },
  ];
  tiles.forEach((tile, i) => {
    const x = 44 + i * (tileW + 16);
    roundRectPath(ctx, x, 398, tileW, 96, 26);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.font = "600 36px Sora, Inter, system-ui, sans-serif";
    ctx.fillStyle = "#f4f3ff";
    ctx.fillText(tile.value, x + 20, 434);
    const valueWidth = ctx.measureText(tile.value).width;
    ctx.font = "500 16px Inter, system-ui, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillText(tile.unit, x + 26 + valueWidth, 442);
    ctx.font = "500 15px Inter, system-ui, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillText(tile.label, x + 20, 470);
  });

  // SOS pill
  const pillW = 188;
  ctx.textAlign = "center";
  roundRectPath(ctx, (w - pillW) / 2, 524, pillW, 72, 36);
  ctx.fillStyle = "rgba(255,86,74,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,96,84,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = "700 28px Sora, Inter, system-ui, sans-serif";
  ctx.fillStyle = "#ff7d70";
  ctx.fillText("S O S", w / 2, 561);

  // Footer
  ctx.font = "500 13px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.fillText("AUROLLIS · SMART AID WATCH", w / 2, 620);
}

function useFaceTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = FACE_W;
    canvas.height = FACE_H;
    const ctx = canvas.getContext("2d")!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return { canvas, ctx, texture };
  }, []);
}

const TOP_BAND: [number, number][] = [
  [1.42, 0],
  [1.95, 0],
  [2.5, -0.07],
  [2.96, -0.38],
  [3.24, -0.92],
  [3.27, -1.52],
  [3.0, -2.05],
  [2.44, -2.44],
  [1.66, -2.66],
  [0.65, -2.74],
  [-0.2, -2.74],
];

const BOTTOM_BAND: [number, number][] = [
  [-1.42, 0],
  [-1.95, 0],
  [-2.5, -0.07],
  [-2.96, -0.36],
  [-3.24, -0.88],
  [-3.27, -1.46],
  [-3.0, -1.98],
  [-2.44, -2.36],
  [-1.66, -2.57],
  [-0.65, -2.64],
  [0.2, -2.64],
];

function WatchModel({ animateFace }: { animateFace: boolean }) {
  const face = useFaceTexture();
  const lastDraw = useRef(-1);

  const parts = useMemo(() => {
    const caseGeo = extrudeRoundedRect(CASE_W, CASE_H, 0.88, 0.56, 0.14, 10, 28);
    const glassGeo = extrudeRoundedRect(SCREEN_W + 0.3, SCREEN_H + 0.3, 0.78, 0.02, 0.045, 6, 24);
    const screenGeo = screenGeometry(SCREEN_W, SCREEN_H, 0.66);
    const crownGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.3, 64, 1, false);
    const buttonGeo = new THREE.CapsuleGeometry(0.12, 0.44, 8, 24);
    const speakerGeo = new THREE.CapsuleGeometry(0.075, 0.3, 6, 16);
    const ringGeo = new THREE.TorusGeometry(0.305, 0.024, 16, 64);
    const bandTop = buildBandGeometry(TOP_BAND, 0.94, 0.085);
    const bandBottom = buildBandGeometry(BOTTOM_BAND, 0.94, 0.085);
    const knurl = makeKnurlTexture();

    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: "#9b9fab",
      metalness: 1,
      roughness: 0.26,
      envMapIntensity: 1.2,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
    });
    const crownMat = new THREE.MeshPhysicalMaterial({
      color: "#9b9fab",
      metalness: 1,
      roughness: 0.32,
      envMapIntensity: 1.2,
      bumpMap: knurl,
      bumpScale: 0.6,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#0a0a0f",
      metalness: 0.25,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.7,
    });
    const screenMat = new THREE.MeshPhysicalMaterial({
      map: face.texture,
      emissiveMap: face.texture,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 1.05,
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.1,
    });
    const bandMat = new THREE.MeshPhysicalMaterial({
      color: "#0f1015",
      metalness: 0,
      roughness: 0.68,
      clearcoat: 0.18,
      clearcoatRoughness: 0.55,
      sheen: 0.22,
      sheenColor: new THREE.Color("#6b62c4"),
      sheenRoughness: 0.55,
      envMapIntensity: 0.45,
      side: THREE.DoubleSide,
    });
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: "#a48cff",
      metalness: 0.9,
      roughness: 0.22,
      emissive: new THREE.Color("#5b43c9"),
      emissiveIntensity: 0.35,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: "#050507",
      roughness: 0.5,
      metalness: 0.3,
    });

    return {
      caseGeo,
      glassGeo,
      screenGeo,
      crownGeo,
      buttonGeo,
      speakerGeo,
      ringGeo,
      bandTop,
      bandBottom,
      knurl,
      titaniumMat,
      crownMat,
      glassMat,
      screenMat,
      bandMat,
      accentMat,
      darkMat,
    };
  }, [face.texture]);

  useEffect(() => {
    return () => {
      const geometries = [
        parts.caseGeo,
        parts.glassGeo,
        parts.screenGeo,
        parts.crownGeo,
        parts.buttonGeo,
        parts.speakerGeo,
        parts.ringGeo,
        parts.bandTop,
        parts.bandBottom,
      ];
      geometries.forEach((geo) => geo.dispose());
      const materials = [
        parts.titaniumMat,
        parts.crownMat,
        parts.glassMat,
        parts.screenMat,
        parts.bandMat,
        parts.accentMat,
        parts.darkMat,
      ];
      materials.forEach((mat) => mat.dispose());
      parts.knurl.dispose();
      face.texture.dispose();
    };
  }, [parts, face.texture]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!animateFace) {
      if (lastDraw.current < 0) {
        drawFace(face.ctx, FACE_W, FACE_H, 0);
        face.texture.needsUpdate = true;
        lastDraw.current = 0;
      }
      return;
    }
    if (t - lastDraw.current > 1 / 10) {
      drawFace(face.ctx, FACE_W, FACE_H, t);
      face.texture.needsUpdate = true;
      lastDraw.current = t;
    }
  });

  const caseFront = 0.56 / 2 + 0.14;

  return (
    <group>
      <mesh geometry={parts.bandTop} material={parts.bandMat} />
      <mesh geometry={parts.bandBottom} material={parts.bandMat} />
      <mesh geometry={parts.caseGeo} material={parts.titaniumMat} />
      <mesh
        geometry={parts.glassGeo}
        material={parts.glassMat}
        position={[0, 0, caseFront - 0.015]}
      />
      <mesh
        geometry={parts.screenGeo}
        material={parts.screenMat}
        position={[0, 0, caseFront + 0.052]}
      />
      <group position={[CASE_W / 2 + 0.14, 0.64, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh geometry={parts.crownGeo} material={parts.crownMat} />
      </group>
      <mesh
        geometry={parts.ringGeo}
        material={parts.accentMat}
        position={[CASE_W / 2 + 0.035, 0.64, 0]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <mesh
        geometry={parts.buttonGeo}
        material={parts.titaniumMat}
        position={[CASE_W / 2 + 0.06, -0.52, 0]}
        scale={[0.62, 1, 1]}
      />
      <mesh
        geometry={parts.speakerGeo}
        material={parts.darkMat}
        position={[-CASE_W / 2 - 0.01, 0.34, 0]}
        scale={[0.5, 1, 1]}
      />
    </group>
  );
}

function StudioEnvironment() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.8;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
      room.dispose?.();
    };
  }, [gl, scene]);

  return null;
}

function Stage({
  variant,
  progress,
}: {
  variant: WatchVariant;
  progress?: MotionValue<number> | undefined;
}) {
  const group = useRef<THREE.Group>(null);
  const viewport = useThree((state) => state.viewport);
  const pointer = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (variant === "still") return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [variant]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    smooth.current.x += (pointer.current.x - smooth.current.x) * Math.min(1, dt * 5);
    smooth.current.y += (pointer.current.y - smooth.current.y) * Math.min(1, dt * 5);
    const px = smooth.current.x;
    const py = smooth.current.y;
    const p = progress?.get() ?? 0;

    if (variant === "still") {
      g.position.set(0, 0, 0);
      g.rotation.set(0.04, -0.34, 0);
      const scale = Math.min((viewport.height * 0.9) / 7.2, (viewport.width * 0.86) / 3.6);
      g.scale.setScalar(scale);
      return;
    }

    if (variant === "teaser") {
      const enter = easeOutCubic(clamp01(p));
      const x0 = viewport.width * 0.5 + 1.5;
      g.position.x = lerp(x0, 0, enter) + px * 0.1;
      g.position.y = Math.sin(t * 0.9) * 0.05 - py * 0.1;
      g.position.z = 0;
      g.rotation.y = lerp(-1.45, -0.42, enter) + px * 0.16;
      g.rotation.x = lerp(0.12, 0.02, enter) + py * 0.08;
      g.rotation.z = lerp(0.16, -0.05, enter) + Math.sin(t * 0.7) * 0.012;
      const base = Math.min((viewport.height * 0.9) / 7.2, (viewport.width * 0.86) / 3.6);
      g.scale.setScalar(base * lerp(0.88, 1, enter));
      return;
    }

    // Story: enter from the right side, swing to face the viewer, then dive into the screen.
    const enter = easeInOutCubic(clamp01(p / 0.16));
    const zoom = easeInCubic(clamp01((p - 0.17) / 0.16));
    const sway = 1 - zoom;
    const x0 = viewport.width * 0.5 - 0.45;

    g.position.x = lerp(x0, 0, enter);
    g.position.y = lerp(-0.22, 0, enter) + Math.sin(t * 0.85) * 0.045 * sway;
    g.position.z = lerp(0, 1.2, zoom);
    g.rotation.y =
      lerp(lerp(-1.18, -0.08, enter), 0, zoom) + (px * 0.22 + Math.sin(t * 0.55) * 0.022) * sway;
    g.rotation.x =
      lerp(lerp(0.16, 0.02, enter), 0, zoom) + (-py * 0.14 + Math.sin(t * 0.7) * 0.01) * sway;
    g.rotation.z = lerp(0.14, 0, enter);

    const base = Math.min((viewport.height * 0.84) / 7.0, (viewport.width * 0.86) / 3.6);
    g.scale.setScalar(base * lerp(0.9, 1, enter) * (1 + zoom * 15));
  });

  return (
    <group ref={group}>
      <WatchModel animateFace={variant !== "still"} />
    </group>
  );
}

export default function WatchScene3D({
  variant,
  progress,
  paused = false,
  onReady,
}: WatchSceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, position: [0, 0, 10.5], near: 0.1, far: 200 }}
      frameloop={paused ? "never" : "always"}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.08;
        onReady?.();
      }}
      style={{ background: "transparent" }}
    >
      <StudioEnvironment />
      <ambientLight intensity={0.28} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-6, 1.5, 2]} intensity={2.5} color="#8f70ff" />
      <directionalLight position={[6, -2, 1]} intensity={1.7} color="#4fa8ff" />
      <directionalLight position={[0, 6, -4]} intensity={1.9} color="#ff6bd6" />
      <Stage variant={variant} progress={progress} />
    </Canvas>
  );
}

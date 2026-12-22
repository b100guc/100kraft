import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createRoot, extend, invalidate, useFrame, useThree } from "@react-three/fiber";
import {
  buildTileFurniture,
  createBeveledTileGeometry,
  createKilnNormalTexture,
  FINISH_SPECS,
  type GlazeFinishId,
  type TableModelId,
} from "./tileGeometry";

// Only what the scene uses. <Canvas> would register, and so ship, all of three.js.
extend({
  BoxGeometry: THREE.BoxGeometry,
  CircleGeometry: THREE.CircleGeometry,
  DirectionalLight: THREE.DirectionalLight,
  Group: THREE.Group,
  HemisphereLight: THREE.HemisphereLight,
  InstancedMesh: THREE.InstancedMesh,
  Mesh: THREE.Mesh,
  MeshBasicMaterial: THREE.MeshBasicMaterial,
  PlaneGeometry: THREE.PlaneGeometry,
  RingGeometry: THREE.RingGeometry,
});

/**
 * Sunlit floor and the colour its shadows take on, per glaze. `shade` is floor
 * and shadow already mixed; it has to match --shade in styles.css.
 */
const LIGHT: Record<
  GlazeFinishId,
  { floor: string; shadow: string; opacity: number; shade: string }
> = {
  cobalt: { floor: "#ffe6b3", shadow: "#1f57b8", opacity: 0.5, shade: "#8f9fb6" },
  taupe: { floor: "#ffe7b8", shadow: "#4a3a30", opacity: 0.42, shade: "#b39e7f" },
  terracotta: { floor: "#ffe3b8", shadow: "#8c3f2c", opacity: 0.42, shade: "#cf9e7d" },
  concrete: { floor: "#fff0cf", shadow: "#3d434b", opacity: 0.4, shade: "#b1a99a" },
};

const MDF = "#9f8468";
const SUN: [number, number, number] = [9, 7.2, 1.2];
const FLOOR_RADIUS = 15;
const CLAD_SECONDS = 2.6;
/** Share of the cladding time one tile needs to land. */
const TILE_WINDOW = 0.22;
/** On phones the table sways this long, then comes to rest and nothing is drawn until it is touched. */
const SWAY_SECONDS = 6;
const SWAY_FADE = 3;

const smooth = (from: number, to: number, rate: number, dt: number) =>
  THREE.MathUtils.lerp(from, to, 1 - Math.exp(-rate * dt));

interface DragState {
  isDragging: boolean;
  yaw: number;
  tilt: number;
  velocity: number;
}

export type StageVariant = "hero" | "detail";

interface SceneProps {
  model: TableModelId;
  finish: GlazeFinishId;
  exploded: boolean;
  variant: StageVariant;
  still: boolean;
  /** Phones and tablets: smaller buffers, and frames only while something moves. */
  lite: boolean;
  /** Start with the tiles already on, to take over from the still image. */
  dressed: boolean;
  paused: boolean;
  dragRef: React.MutableRefObject<DragState>;
  onSlow: () => void;
}

/** Large pale floor tiles, drawn once into a repeating texture (joints only, transparent). */
function useFloorTexture() {
  const texture = useMemo(() => {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.fillRect(0, 0, size, 7);
    ctx.fillRect(0, 0, 7, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(24, 24);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/**
 * A window between the sun and the floor. Its frame is never drawn (colorWrite
 * off); it only casts the shadows that put the table in a patch of daylight.
 */
function WindowFrame() {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.lookAt(0, 0.8, 0);
  }, []);
  // [x, y, width, height] in the window's own plane; the opening is 6.6 x 4.6.
  const bars: [number, number, number, number][] = [
    [-23.3, 0, 40, 80],
    [23.3, 0, 40, 80],
    [0, 22.4, 8, 40],
    [0, -22.2, 8, 40],
    [-1.1, 0, 0.13, 6],
    [1.1, 0, 0.13, 6],
    [0, 1.05, 7, 0.13],
  ];
  return (
    <group ref={ref} position={[SUN[0] * 0.72, SUN[1] * 0.72 + 0.2, SUN[2] * 0.72]}>
      {bars.map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0]} castShadow>
          <boxGeometry args={[w, h, 0.08]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Scene({
  model,
  finish,
  exploded,
  variant,
  still,
  lite,
  dressed,
  paused,
  dragRef,
  onSlow,
}: SceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const tileRef = useRef<THREE.InstancedMesh>(null);
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.InstancedMesh>(null);

  const explodeRef = useRef(0);
  const cladRef = useRef(still || dressed ? 1 : 0);
  const paintedRef = useRef("");
  const modelRef = useRef(model);
  const timeRef = useRef(0);

  const slowRef = useRef({ frames: 0, seconds: 0 });

  const { camera, size } = useThree();
  const scratch = useMemo(
    () => ({ dummy: new THREE.Object3D(), color: new THREE.Color(), pos: new THREE.Vector3() }),
    [],
  );

  const build = useMemo(() => buildTileFurniture(model), [model]);
  /** Landing time of every tile, 0-1: bottom course first, running round the table. */
  const order = useMemo(() => {
    const keys = build.tiles.map((t) => {
      const level = (t.position[1] + build.boundsHeight / 2) / build.boundsHeight;
      const angle = (Math.atan2(t.position[2], t.position[0]) + Math.PI) / (Math.PI * 2);
      return level * 0.8 + angle * 0.2;
    });
    const min = Math.min(...keys);
    const max = Math.max(...keys);
    return keys.map((k) => ((k - min) / (max - min)) * (1 - TILE_WINDOW));
  }, [build]);

  const spec = FINISH_SPECS[finish];
  const light = LIGHT[finish];

  const tileGeometry = useMemo(
    () => createBeveledTileGeometry(build.tileSize, build.tileThickness, lite),
    [build, lite],
  );
  const bodyGeometry = useMemo(() => {
    const s = build.pitch * 0.998;
    return new THREE.BoxGeometry(s, s, s);
  }, [build]);
  const coreGeometry = useMemo(() => {
    const s = build.pitch * 0.74;
    return new THREE.BoxGeometry(s, s, s);
  }, [build]);
  useEffect(
    () => () => {
      tileGeometry.dispose();
      bodyGeometry.dispose();
      coreGeometry.dispose();
    },
    [tileGeometry, bodyGeometry, coreGeometry],
  );

  const first = useRef({ spec, light, clad: still || dressed });
  const materials = useMemo(() => {
    const { spec: s, light: l, clad } = first.current;
    const normalMap = createKilnNormalTexture();
    return {
      normalMap,
      tile: new THREE.MeshPhysicalMaterial({
        color: s.tileColor,
        roughness: s.roughness,
        metalness: s.metalness,
        clearcoat: s.clearcoat,
        clearcoatRoughness: s.clearcoatRoughness,
        ior: 1.52,
        normalMap,
        normalScale: new THREE.Vector2(s.normalScale, s.normalScale),
        envMapIntensity: 1.2,
      }),
      // Bare MDF while the tiles go on, grout once they are all in place.
      body: new THREE.MeshStandardMaterial({
        color: clad ? s.groutColor : MDF,
        roughness: 0.94,
      }),
      core: new THREE.MeshStandardMaterial({ color: MDF, roughness: 0.9 }),
      floor: new THREE.MeshBasicMaterial({ color: l.floor, toneMapped: false, depthWrite: false }),
      far: new THREE.MeshBasicMaterial({ color: l.shade, toneMapped: false, depthWrite: false }),
      shadow: new THREE.ShadowMaterial({
        color: l.shadow,
        opacity: l.opacity,
        toneMapped: false,
      }),
      beyond: new THREE.MeshBasicMaterial({
        color: l.shadow,
        opacity: l.opacity,
        transparent: true,
        toneMapped: false,
        depthWrite: false,
      }),
    };
  }, []);
  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials]);

  const floorTexture = useFloorTexture();

  useEffect(() => {
    if (modelRef.current === model) return;
    modelRef.current = model;
    paintedRef.current = "";
    if (!still) {
      cladRef.current = 0;
      materials.body.color.set(MDF);
    }
  }, [model, still, materials]);

  const paint = (ex: number, clad: number) => {
    const { dummy } = scratch;
    const place = (mesh: THREE.InstancedMesh | null, spread: number, scale: number) => {
      if (!mesh) return;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(scale);
      build.voxels.forEach((v, i) => {
        dummy.position.set(
          v.position[0] + v.radialDir[0] * spread,
          v.position[1] + v.radialDir[1] * spread,
          v.position[2] + v.radialDir[2] * spread,
        );
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    place(coreRef.current, ex * 0.04, 1);
    place(bodyRef.current, ex * 0.14, 1 - ex * 0.08);

    const tileMesh = tileRef.current;
    if (!tileMesh) return;
    const out = ex * build.pitch * 1.1;
    const radial = ex * build.pitch * 0.42;
    build.tiles.forEach((t, i) => {
      const p = THREE.MathUtils.clamp((clad - order[i]!) / TILE_WINDOW, 0, 1);
      const landed = 1 - Math.pow(1 - p, 3);
      const n = out + (1 - landed) * build.pitch * 1.5;
      dummy.position.set(
        t.position[0] + t.normal[0] * n + t.radialDir[0] * radial,
        t.position[1] + t.normal[1] * n + t.radialDir[1] * radial,
        t.position[2] + t.normal[2] * n + t.radialDir[2] * radial,
      );
      dummy.rotation.set(t.rotation[0], t.rotation[1], t.rotation[2]);
      dummy.scale.setScalar(p <= 0 ? 0.0001 : Math.min(1, 0.35 + landed * 0.65));
      dummy.updateMatrix();
      tileMesh.setMatrixAt(i, dummy.matrix);
    });
    tileMesh.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    paintedRef.current = "";
    paint(explodeRef.current, cladRef.current);
    invalidate();
  });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;
    // A phone that can't keep up gets fewer pixels. The first frames only warm up.
    const slow = slowRef.current;
    if (lite && slow.frames < 30 && ++slow.frames > 6) {
      slow.seconds += delta;
      if (slow.frames === 30 && slow.seconds / 24 > 1 / 28) onSlow();
    }

    cladRef.current = Math.min(1, cladRef.current + dt / CLAD_SECONDS);
    explodeRef.current = still
      ? Number(exploded)
      : smooth(explodeRef.current, exploded ? 1 : 0, 5.5, dt);
    const ex = explodeRef.current;
    const key = `${ex.toFixed(3)}|${cladRef.current.toFixed(4)}`;
    if (key !== paintedRef.current) {
      paint(ex, cladRef.current);
      paintedRef.current = key;
    }

    const { tile, body, floor, far, shadow, beyond } = materials;
    const k = still ? 1 : 1 - Math.exp(-6 * dt);
    const lerp = THREE.MathUtils.lerp;
    tile.color.lerp(scratch.color.set(spec.tileColor), k);
    tile.roughness = lerp(tile.roughness, spec.roughness, k);
    tile.clearcoat = lerp(tile.clearcoat, spec.clearcoat, k);
    tile.clearcoatRoughness = lerp(tile.clearcoatRoughness, spec.clearcoatRoughness, k);
    tile.metalness = lerp(tile.metalness, spec.metalness, k);
    tile.normalScale.setScalar(lerp(tile.normalScale.x, spec.normalScale, k));
    if (cladRef.current > 0.94) body.color.lerp(scratch.color.set(spec.groutColor), k * 0.7);
    floor.color.lerp(scratch.color.set(light.floor), k);
    far.color.lerp(scratch.color.set(light.shade), k);
    shadow.color.lerp(scratch.color.set(light.shadow), k);
    shadow.opacity = lerp(shadow.opacity, light.opacity, k);
    beyond.color.copy(shadow.color);
    beyond.opacity = shadow.opacity;

    const drag = dragRef.current;
    if (!drag.isDragging) {
      drag.yaw += drag.velocity;
      drag.velocity *= Math.exp(-4.5 * dt);
    }
    const root = rootRef.current;
    if (root) {
      const rest = lite
        ? THREE.MathUtils.smoothstep(timeRef.current, SWAY_SECONDS, SWAY_SECONDS + SWAY_FADE)
        : 0;
      const sway = still ? 0 : Math.sin(timeRef.current * 0.28) * 0.22 * (1 - rest);
      const yaw = drag.yaw + sway;
      root.rotation.y = still ? yaw : smooth(root.rotation.y, yaw, 7, dt);
      root.position.y = build.boundsHeight / 2 + build.tileThickness + ex * build.pitch * 1.5;
    }

    // Frame the table: a share of the stage's width or height, whichever binds first.
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(size.height, 1);
    const wide = aspect > 1.05;
    const [spanW, spanH] = model === "y" ? [3.05, 3.7] : [4.1, 3.0];
    const [fracW, fracH] = variant === "detail" ? [0.72, 0.68] : wide ? [0.4, 0.66] : [0.68, 0.42];
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dist =
      Math.max(spanW / (2 * tan * aspect * fracW), spanH / (2 * tan * fracH)) * (1 + ex * 0.2);
    const elevation = 0.5 + drag.tilt;
    scratch.pos.set(
      Math.cos(elevation) * dist * 0.62,
      Math.sin(elevation) * dist + build.boundsHeight * 0.45,
      Math.cos(elevation) * dist * 0.785,
    );
    if (paintedRef.current && cam.userData["placed"] && !still) {
      cam.position.lerp(scratch.pos, 1 - Math.exp(-4.5 * dt));
    } else {
      cam.position.copy(scratch.pos);
      cam.userData["placed"] = true;
    }
    cam.lookAt(0, build.boundsHeight * 0.45, 0);
    const [ox, oy] = variant === "detail" ? [0, 0.02] : wide ? [-0.22, -0.02] : [0, -0.17];
    cam.setViewOffset(
      size.width,
      size.height,
      size.width * ox,
      size.height * oy,
      size.width,
      size.height,
    );

    if (lite && !paused && !still) {
      const off = (a: THREE.Color, b: string) => {
        const c = scratch.color.set(b);
        return Math.abs(a.r - c.r) + Math.abs(a.g - c.g) + Math.abs(a.b - c.b) > 0.004;
      };
      const moving =
        timeRef.current < SWAY_SECONDS + SWAY_FADE ||
        cladRef.current < 1 ||
        Math.abs(ex - Number(exploded)) > 0.001 ||
        drag.isDragging ||
        Math.abs(drag.velocity) > 0.0001 ||
        (root !== null && Math.abs(root.rotation.y - drag.yaw) > 0.0005) ||
        cam.position.distanceToSquared(scratch.pos) > 0.00001 ||
        off(tile.color, spec.tileColor) ||
        off(body.color, spec.groutColor) ||
        off(far.color, light.shade) ||
        off(shadow.color, light.shadow);
      if (moving) invalidate();
    }
  });

  // Phones see less floor, so their shadow map covers less of it at the same sharpness. The
  // floor beyond is out of the sun anyway: a ring in the shadow's colour stands in for it.
  const shadowRadius = lite ? 8.4 : FLOOR_RADIUS;

  return (
    <>
      <group ref={rootRef} rotation={[0, dragRef.current.yaw, 0]}>
        <instancedMesh
          key={`core-${model}`}
          ref={coreRef}
          args={[coreGeometry, materials.core, build.voxels.length]}
          frustumCulled={false}
        />
        <instancedMesh
          key={`body-${model}`}
          ref={bodyRef}
          args={[bodyGeometry, materials.body, build.voxels.length]}
          castShadow
          receiveShadow
          frustumCulled={false}
        />
        <instancedMesh
          key={`tile-${model}`}
          ref={tileRef}
          args={[tileGeometry, materials.tile, build.tiles.length]}
          castShadow
          receiveShadow
          frustumCulled={false}
        />
      </group>

      {/* Past the reach of the shadow map the floor is simply in shade. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        material={materials.far}
        renderOrder={-3}
      >
        <planeGeometry args={[160, 160]} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        material={materials.floor}
        renderOrder={-2}
      >
        <circleGeometry args={[FLOOR_RADIUS, 48]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.18]} position={[0.4, -0.01, 0.3]}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial map={floorTexture} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        material={materials.shadow}
        receiveShadow
        renderOrder={1}
      >
        <circleGeometry args={[shadowRadius, 48]} />
      </mesh>
      {lite && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.01, 0]}
          material={materials.beyond}
          renderOrder={1}
        >
          <ringGeometry args={[shadowRadius, FLOOR_RADIUS, 48]} />
        </mesh>
      )}
    </>
  );
}

/** What the glaze reflects: a warm window, a cool sky and a little light off the floor. */
const PANELS: {
  color: string;
  intensity: number;
  size: [number, number];
  position: [number, number, number];
}[] = [
  { color: "#ffe9c4", intensity: 3.2, size: [4, 5], position: [7, 4, 1] },
  { color: "#dfeaff", intensity: 1.1, size: [7, 4], position: [-2, 5, 7] },
  { color: "#ffd9a0", intensity: 0.22, size: [20, 20], position: [0, -4, 0] },
];

/** Draws PANELS once into the cube map the scene is lit by. */
function Reflections({ resolution }: { resolution: number }) {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const room = new THREE.Scene();
    room.background = new THREE.Color("#1d2636");
    const plane = new THREE.PlaneGeometry();
    const materials = PANELS.map(({ color, intensity, size, position }) => {
      const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
      material.color.set(color).multiplyScalar(intensity);
      const mesh = new THREE.Mesh(plane, material);
      mesh.scale.set(size[0], size[1], 1);
      mesh.position.set(...position);
      mesh.lookAt(0, 0, 0);
      room.add(mesh);
      return material;
    });
    const target = new THREE.WebGLCubeRenderTarget(resolution, { type: THREE.HalfFloatType });
    new THREE.CubeCamera(0.1, 100, target).update(gl, room);
    scene.environment = target.texture;
    plane.dispose();
    materials.forEach((m) => m.dispose());
    return () => {
      scene.environment = null;
      target.dispose();
    };
  }, [gl, scene, resolution]);
  return null;
}

export interface TileFurnitureCanvasProps {
  model: TableModelId;
  finish: GlazeFinishId;
  exploded: boolean;
  variant: StageVariant;
  dressed?: boolean | undefined;
  paused?: boolean | undefined;
  onReady?: (() => void) | undefined;
  onWebGLError?: (() => void) | undefined;
}

export default function TileFurnitureCanvas({
  model,
  finish,
  exploded,
  variant,
  dressed = false,
  paused = false,
  onReady,
  onWebGLError,
}: TileFurnitureCanvasProps) {
  const dragRef = useRef<DragState>({ isDragging: false, yaw: 0.12, tilt: 0, velocity: 0 });
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const lite = useMemo(() => window.innerWidth < 1024, []);

  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<ReturnType<typeof createRoot> | null>(null);
  const aliveRef = useRef(true);
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  const [compiled, setCompiled] = useState(false);
  const [slow, setSlow] = useState(false);

  const release = () => {
    dragRef.current.isDragging = false;
    pointerRef.current = null;
    invalidate();
  };

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth && el.clientHeight)
        setBox({ width: el.clientWidth, height: el.clientHeight });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      rootRef.current?.unmount();
      rootRef.current = null;
    };
  }, []);

  const reach = lite ? 9 : 18;
  const shadowMap = lite ? 1024 : 4096;

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !box) return;
    const fail = () => {
      if (aliveRef.current) onWebGLError?.();
    };
    const mounting = !rootRef.current;
    const root = (rootRef.current ??= createRoot(canvas));
    if (mounting) canvas.addEventListener("webglcontextlost", fail);

    const draw = async () => {
      await root.configure({
        shadows: true,
        // Nothing is drawn until the shaders are ready, so the page stays responsive meanwhile.
        frameloop: !compiled ? "never" : lite || paused ? "demand" : "always",
        dpr: slow ? 1 : lite ? [1, 1.5] : [1, 1.75],
        size: { ...box, top: 0, left: 0 },
        gl: {
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        },
        camera: { fov: 26, near: 0.5, far: 90 },
      });
      if (!aliveRef.current) return;
      const store = root.render(
        <>
          <hemisphereLight args={["#dfe9ff", "#e8c48a", 0.7]} />
          <directionalLight
            position={SUN}
            intensity={4.2}
            color="#ffecca"
            castShadow
            shadow-mapSize-width={shadowMap}
            shadow-mapSize-height={shadowMap}
            shadow-camera-near={0.5}
            shadow-camera-far={48}
            shadow-camera-left={-reach}
            shadow-camera-right={reach}
            shadow-camera-top={reach}
            shadow-camera-bottom={-reach}
            shadow-bias={-0.0006}
            shadow-normalBias={0.02}
          />
          <WindowFrame />
          <Reflections resolution={lite ? 128 : 256} />
          <Scene
            model={model}
            finish={finish}
            exploded={exploded}
            variant={variant}
            still={still}
            lite={lite}
            dressed={dressed}
            paused={paused}
            dragRef={dragRef}
            onSlow={() => setSlow(true)}
          />
        </>,
      );
      if (mounting) {
        const { gl, scene, camera } = store.getState();
        // Show the canvas once a frame is really in it. Reading a pixel waits for the graphics
        // chip, and a corner of the floor is never black unless drawing silently failed.
        scene.onAfterRender = () => {
          scene.onAfterRender = () => {};
          const pixel = new Uint8Array(4);
          const context = gl.getContext();
          context.readPixels(4, 4, 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel);
          if (pixel[0]! + pixel[1]! + pixel[2]! === 0) fail();
          else if (aliveRef.current) onReady?.();
        };
        await gl.compileAsync(scene, camera);
        if (aliveRef.current) setCompiled(true);
      }
    };
    draw().catch(fail);
  });

  return (
    <div
      ref={boxRef}
      className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(e) => {
        dragRef.current.isDragging = true;
        dragRef.current.velocity = 0;
        pointerRef.current = { x: e.clientX, y: e.clientY };
        invalidate();
      }}
      onPointerMove={(e) => {
        const drag = dragRef.current;
        const last = pointerRef.current;
        if (!drag.isDragging || !last) return;
        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;
        drag.yaw += dx * 0.0085;
        drag.velocity = THREE.MathUtils.clamp(dx * 0.003, -0.05, 0.05);
        drag.tilt = THREE.MathUtils.clamp(drag.tilt + dy * 0.003, -0.1, 0.45);
        pointerRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}

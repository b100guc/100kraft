import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  buildTileFurniture,
  createBeveledTileGeometry,
  createKilnNormalTexture,
  FINISH_SPECS,
  type GlazeFinishId,
  type TableModelId,
} from "./tileGeometry";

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
const CLAD_SECONDS = 2.6;
/** Share of the cladding time one tile needs to land. */
const TILE_WINDOW = 0.22;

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
  dragRef: React.MutableRefObject<DragState>;
  onReady?: (() => void) | undefined;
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

function Scene({ model, finish, exploded, variant, still, dragRef, onReady }: SceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const tileRef = useRef<THREE.InstancedMesh>(null);
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.InstancedMesh>(null);

  const explodeRef = useRef(0);
  const cladRef = useRef(still ? 1 : 0);
  const paintedRef = useRef("");
  const modelRef = useRef(model);
  const readyRef = useRef(false);
  const timeRef = useRef(0);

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
    () => createBeveledTileGeometry(build.tileSize, build.tileThickness),
    [build],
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

  const first = useRef({ spec, light, still });
  const materials = useMemo(() => {
    const { spec: s, light: l, still: dressed } = first.current;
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
        color: dressed ? s.groutColor : MDF,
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
  });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;
    if (!readyRef.current) {
      readyRef.current = true;
      onReady?.();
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

    const { tile, body, floor, far, shadow } = materials;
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

    const drag = dragRef.current;
    if (!drag.isDragging) {
      drag.yaw += drag.velocity;
      drag.velocity *= Math.exp(-4.5 * dt);
    }
    const root = rootRef.current;
    if (root) {
      const sway = still ? 0 : Math.sin(timeRef.current * 0.28) * 0.22;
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
  });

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
        <circleGeometry args={[15, 48]} />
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
        <circleGeometry args={[15, 48]} />
      </mesh>
    </>
  );
}

export interface TileFurnitureCanvasProps {
  model: TableModelId;
  finish: GlazeFinishId;
  exploded: boolean;
  variant: StageVariant;
  paused?: boolean | undefined;
  onReady?: (() => void) | undefined;
  onWebGLError?: (() => void) | undefined;
}

export default function TileFurnitureCanvas({
  model,
  finish,
  exploded,
  variant,
  paused = false,
  onReady,
  onWebGLError,
}: TileFurnitureCanvasProps) {
  const dragRef = useRef<DragState>({ isDragging: false, yaw: 0.12, tilt: 0, velocity: 0 });
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const shadowMap = useMemo(() => (window.innerWidth >= 1024 ? 4096 : 2048), []);

  const release = () => {
    dragRef.current.isDragging = false;
    pointerRef.current = null;
  };

  return (
    <div
      className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(e) => {
        dragRef.current.isDragging = true;
        dragRef.current.velocity = 0;
        pointerRef.current = { x: e.clientX, y: e.clientY };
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
      <Canvas
        shadows
        frameloop={paused ? "demand" : "always"}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        camera={{ fov: 26, near: 0.5, far: 90 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", () => onWebGLError?.());
        }}
      >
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
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-18}
          shadow-bias={-0.0006}
          shadow-normalBias={0.02}
        />
        <WindowFrame />

        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#1d2636"]} />
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#ffe9c4"
            scale={[4, 5, 1]}
            position={[7, 4, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#dfeaff"
            scale={[7, 4, 1]}
            position={[-2, 5, 7]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.22}
            color="#ffd9a0"
            scale={[20, 20, 1]}
            position={[0, -4, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </Environment>

        <Scene
          model={model}
          finish={finish}
          exploded={exploded}
          variant={variant}
          still={still}
          dragRef={dragRef}
          onReady={onReady}
        />
      </Canvas>
    </div>
  );
}

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import {
  buildTileFurniture,
  createBeveledTileGeometry,
  createKilnNormalTexture,
  FINISH_SPECS,
  type GlazeFinishId,
  type TableModelId,
} from "./tileGeometry";

interface SceneContentProps {
  model: TableModelId;
  finish: GlazeFinishId;
  exploded: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  dragStateRef: React.MutableRefObject<{
    isDragging: boolean;
    targetYaw: number;
    targetPitch: number;
    pointerX: number;
    pointerY: number;
  }>;
  onReady?: (() => void) | undefined;
}

function FurnitureAssembly({
  model,
  finish,
  exploded,
  scrollProgressRef,
  dragStateRef,
  onReady,
}: SceneContentProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const tileGroupRef = useRef<THREE.Group>(null);
  const groutGroupRef = useRef<THREE.Group>(null);
  const mdfGroupRef = useRef<THREE.Group>(null);
  const explodeValueRef = useRef(0);
  const readyFiredRef = useRef(false);

  const { camera, size } = useThree();

  const buildData = useMemo(() => buildTileFurniture(model), [model]);
  const finishSpec = FINISH_SPECS[finish];

  const tileGeometry = useMemo(
    () => createBeveledTileGeometry(buildData.tileSize, buildData.tileThickness),
    [buildData.tileSize, buildData.tileThickness],
  );

  const groutGeometry = useMemo(
    () =>
      new THREE.BoxGeometry(
        buildData.pitch * 0.992,
        buildData.pitch * 0.992,
        buildData.pitch * 0.992,
      ),
    [buildData.pitch],
  );

  const mdfGeometry = useMemo(
    () =>
      new THREE.BoxGeometry(buildData.pitch * 0.74, buildData.pitch * 0.74, buildData.pitch * 0.74),
    [buildData.pitch],
  );

  const kilnNormalMap = useMemo(() => createKilnNormalTexture(), []);

  useEffect(() => {
    return () => {
      tileGeometry.dispose();
      groutGeometry.dispose();
      mdfGeometry.dispose();
    };
  }, [tileGeometry, groutGeometry, mdfGeometry]);

  useEffect(() => {
    return () => {
      kilnNormalMap.dispose();
    };
  }, [kilnNormalMap]);

  const tileMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finishSpec.tileColor),
      roughness: finishSpec.roughness,
      metalness: finishSpec.metalness,
      clearcoat: finishSpec.clearcoat,
      clearcoatRoughness: finishSpec.clearcoatRoughness,
      reflectivity: 0.9,
      ior: 1.52,
      normalMap: kilnNormalMap,
      normalScale: new THREE.Vector2(finishSpec.normalScale, finishSpec.normalScale),
      envMapIntensity: 1.35,
    });
  }, [finishSpec, kilnNormalMap]);

  const groutMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(finishSpec.groutColor),
      roughness: 0.94,
      metalness: 0.0,
    });
  }, [finishSpec.groutColor]);

  const mdfMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#A28360"),
      roughness: 0.88,
      metalness: 0.02,
    });
  }, []);

  useEffect(() => {
    return () => {
      tileMaterial.dispose();
      groutMaterial.dispose();
      mdfMaterial.dispose();
    };
  }, [tileMaterial, groutMaterial, mdfMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!readyFiredRef.current && onReady) {
      readyFiredRef.current = true;
      onReady();
    }

    const targetExplode = exploded ? 1 : 0;
    explodeValueRef.current = THREE.MathUtils.lerp(
      explodeValueRef.current,
      targetExplode,
      1 - Math.exp(-6 * dt),
    );
    const ex = explodeValueRef.current;

    const scrollP = scrollProgressRef.current;
    if (!dragStateRef.current.isDragging) {
      dragStateRef.current.targetYaw += dt * 0.14;
    }

    if (rootGroupRef.current) {
      const floatY = Math.sin(state.clock.elapsedTime * 0.72) * 0.04;
      const desiredRotY =
        dragStateRef.current.targetYaw + dragStateRef.current.pointerX * 0.24 + scrollP * 0.75;
      const desiredRotX =
        dragStateRef.current.targetPitch + dragStateRef.current.pointerY * 0.1 - scrollP * 0.14;

      rootGroupRef.current.position.y = THREE.MathUtils.lerp(
        rootGroupRef.current.position.y,
        floatY + buildData.boundsHeight * 0.08,
        1 - Math.exp(-5 * dt),
      );
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        desiredRotY,
        1 - Math.exp(-5.5 * dt),
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        THREE.MathUtils.clamp(desiredRotX, -0.35, 0.45),
        1 - Math.exp(-5.5 * dt),
      );
    }

    const aspect = size.width / Math.max(size.height, 1);
    const portraitScale = aspect < 1 ? Math.min(1.48, 1.04 / Math.max(aspect, 0.68)) : 1;
    const explodeZoom = 1 + ex * 0.14;

    const baseCam =
      model === "y"
        ? new THREE.Vector3(
            (4.65 - scrollP * 0.85) * portraitScale * explodeZoom,
            (3.0 - scrollP * 0.6) * portraitScale * explodeZoom,
            (5.15 - scrollP * 0.8) * portraitScale * explodeZoom,
          )
        : new THREE.Vector3(
            (5.2 - scrollP * 0.75) * portraitScale * explodeZoom,
            (3.25 - scrollP * 0.5) * portraitScale * explodeZoom,
            (5.55 - scrollP * 0.75) * portraitScale * explodeZoom,
          );
    camera.position.lerp(baseCam, 1 - Math.exp(-5 * dt));
    camera.lookAt(0, 0.02, 0);

    if (tileGroupRef.current) {
      const children = tileGroupRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i];
        const data = buildData.tiles[i];
        if (!mesh || !data) continue;
        const nDist = ex * (model === "y" ? 0.58 : 0.44);
        const rDist = ex * (model === "y" ? 0.22 : 0.16);
        mesh.position.set(
          data.position[0] + data.normal[0] * nDist + data.radialDir[0] * rDist,
          data.position[1] + data.normal[1] * nDist + data.radialDir[1] * rDist,
          data.position[2] + data.normal[2] * nDist + data.radialDir[2] * rDist,
        );
      }
    }

    if (groutGroupRef.current) {
      const children = groutGroupRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i];
        const data = buildData.voxels[i];
        if (!mesh || !data) continue;
        const gDist = ex * 0.14;
        mesh.position.set(
          data.position[0] + data.radialDir[0] * gDist,
          data.position[1] + data.radialDir[1] * gDist,
          data.position[2] + data.radialDir[2] * gDist,
        );
        mesh.scale.setScalar(1 - ex * 0.08);
      }
    }

    if (mdfGroupRef.current) {
      const children = mdfGroupRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i];
        const data = buildData.voxels[i];
        if (!mesh || !data) continue;
        const mDist = ex * 0.04;
        mesh.position.set(
          data.position[0] + data.radialDir[0] * mDist,
          data.position[1] + data.radialDir[1] * mDist,
          data.position[2] + data.radialDir[2] * mDist,
        );
      }
    }
  });

  return (
    <>
      <group ref={rootGroupRef}>
        <group ref={mdfGroupRef}>
          {buildData.voxels.map((voxel) => (
            <mesh
              key={`mdf-${voxel.id}`}
              geometry={mdfGeometry}
              material={mdfMaterial}
              position={voxel.position}
              castShadow
              receiveShadow
            />
          ))}
        </group>

        <group ref={groutGroupRef}>
          {buildData.voxels.map((voxel) => (
            <mesh
              key={`grout-${voxel.id}`}
              geometry={groutGeometry}
              material={groutMaterial}
              position={voxel.position}
              castShadow
              receiveShadow
            />
          ))}
        </group>

        <group ref={tileGroupRef}>
          {buildData.tiles.map((tile) => (
            <mesh
              key={tile.id}
              geometry={tileGeometry}
              material={tileMaterial}
              position={tile.position}
              rotation={tile.rotation}
              castShadow
              receiveShadow
            />
          ))}
        </group>
      </group>

      <ContactShadows
        key={`shadow-${model}-${exploded ? "e" : "a"}`}
        frames={1}
        position={[0, -buildData.boundsHeight * 0.56, 0]}
        opacity={0.34}
        scale={11}
        blur={2.2}
        far={5}
        resolution={256}
        color="#1d1812"
      />
    </>
  );
}

export interface TileFurnitureCanvasProps {
  model: TableModelId;
  finish: GlazeFinishId;
  exploded: boolean;
  paused?: boolean | undefined;
  scrollProgressRef: React.MutableRefObject<number>;
  onReady?: (() => void) | undefined;
  onWebGLError?: (() => void) | undefined;
}

export default function TileFurnitureCanvas({
  model,
  finish,
  exploded,
  paused = false,
  scrollProgressRef,
  onReady,
  onWebGLError,
}: TileFurnitureCanvasProps) {
  const dragStateRef = useRef({
    isDragging: false,
    targetYaw: 0.32,
    targetPitch: 0.06,
    pointerX: 0,
    pointerY: 0,
  });
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      style={{ width: "100%", height: "100%", cursor: "grab", touchAction: "pan-y" }}
      onPointerDown={(e) => {
        dragStateRef.current.isDragging = true;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        dragStateRef.current.pointerX = nx;
        dragStateRef.current.pointerY = ny;

        if (dragStateRef.current.isDragging && lastPointerRef.current) {
          const dx = e.clientX - lastPointerRef.current.x;
          const dy = e.clientY - lastPointerRef.current.y;
          dragStateRef.current.targetYaw += dx * 0.0085;
          dragStateRef.current.targetPitch = THREE.MathUtils.clamp(
            dragStateRef.current.targetPitch + dy * 0.005,
            -0.32,
            0.38,
          );
          lastPointerRef.current = { x: e.clientX, y: e.clientY };
        }
      }}
      onPointerUp={() => {
        dragStateRef.current.isDragging = false;
        lastPointerRef.current = null;
      }}
      onPointerLeave={() => {
        dragStateRef.current.isDragging = false;
        lastPointerRef.current = null;
      }}
    >
      <Canvas
        shadows
        frameloop={paused ? "demand" : "always"}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        camera={{ fov: 32, position: [4.55, 2.95, 5.05], near: 0.1, far: 40 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", () => {
            onWebGLError?.();
          });
        }}
      >
        <ambientLight intensity={0.42} color="#f5efe6" />
        <hemisphereLight args={["#fff8ee", "#c8b9a6", 0.55]} />

        <directionalLight
          position={[6.5, 9.0, 5.5]}
          intensity={2.4}
          color="#fff1d8"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-4}
          shadow-bias={-0.0004}
        />

        <directionalLight position={[-5.5, 4.0, -4.0]} intensity={0.85} color="#d9e7ff" />

        <spotLight
          position={[0.5, 6.0, -6.0]}
          angle={0.48}
          penumbra={0.8}
          intensity={1.3}
          color="#ffdfb8"
        />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#fff4e2"
            scale={[6, 3, 1]}
            position={[4, 4, 4]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.9}
            color="#fff9f0"
            scale={[4, 1.4, 1]}
            position={[4, 1.8, 4]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#d8e6f8"
            scale={[7, 5, 1]}
            position={[-5, 3, -3]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.1}
            color="#ffffff"
            scale={[5, 5, 1]}
            position={[0, 7, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        </Environment>

        <FurnitureAssembly
          model={model}
          finish={finish}
          exploded={exploded}
          scrollProgressRef={scrollProgressRef}
          dragStateRef={dragStateRef}
          onReady={onReady}
        />
      </Canvas>
    </div>
  );
}

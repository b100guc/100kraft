import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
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
    velocityYaw: number;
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
  const tileMeshRef = useRef<THREE.InstancedMesh>(null);
  const groutMeshRef = useRef<THREE.InstancedMesh>(null);
  const mdfMeshRef = useRef<THREE.InstancedMesh>(null);

  const explodeValueRef = useRef(0);
  const lastPaintedExRef = useRef(-1);
  const modelScaleRef = useRef(1);
  const prevModelRef = useRef<TableModelId>(model);
  const readyFiredRef = useRef(false);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const targetTileColor = useMemo(() => new THREE.Color(), []);
  const targetGroutColor = useMemo(() => new THREE.Color(), []);
  const camTarget = useMemo(() => new THREE.Vector3(), []);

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

  const initialFinish = useRef(finishSpec);
  const tileMaterial = useMemo(() => {
    const spec = initialFinish.current;
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.tileColor),
      roughness: spec.roughness,
      metalness: spec.metalness,
      clearcoat: spec.clearcoat,
      clearcoatRoughness: spec.clearcoatRoughness,
      reflectivity: 0.9,
      ior: 1.52,
      normalMap: kilnNormalMap,
      normalScale: new THREE.Vector2(spec.normalScale, spec.normalScale),
      envMapIntensity: 1.35,
    });
  }, [kilnNormalMap]);

  const groutMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialFinish.current.groutColor),
      roughness: 0.94,
      metalness: 0.0,
    });
  }, []);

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

  useEffect(() => {
    if (prevModelRef.current !== model) {
      prevModelRef.current = model;
      modelScaleRef.current = 0.92;
      dragStateRef.current.velocityYaw += 0.026;
      lastPaintedExRef.current = -1;
    }
  }, [model, dragStateRef]);

  const writeInstances = (ex: number) => {
    const mdfMesh = mdfMeshRef.current;
    const groutMesh = groutMeshRef.current;
    const tileMesh = tileMeshRef.current;

    if (mdfMesh) {
      const mDist = ex * 0.04;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      for (let i = 0; i < buildData.voxels.length; i++) {
        const v = buildData.voxels[i];
        if (!v) continue;
        dummy.position.set(
          v.position[0] + v.radialDir[0] * mDist,
          v.position[1] + v.radialDir[1] * mDist,
          v.position[2] + v.radialDir[2] * mDist,
        );
        dummy.updateMatrix();
        mdfMesh.setMatrixAt(i, dummy.matrix);
      }
      mdfMesh.instanceMatrix.needsUpdate = true;
    }

    if (groutMesh) {
      const gDist = ex * 0.14;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1 - ex * 0.08);
      for (let i = 0; i < buildData.voxels.length; i++) {
        const v = buildData.voxels[i];
        if (!v) continue;
        dummy.position.set(
          v.position[0] + v.radialDir[0] * gDist,
          v.position[1] + v.radialDir[1] * gDist,
          v.position[2] + v.radialDir[2] * gDist,
        );
        dummy.updateMatrix();
        groutMesh.setMatrixAt(i, dummy.matrix);
      }
      groutMesh.instanceMatrix.needsUpdate = true;
    }

    if (tileMesh) {
      const nDist = ex * (model === "y" ? 0.58 : 0.44);
      const rDist = ex * (model === "y" ? 0.22 : 0.16);
      dummy.scale.setScalar(1);
      for (let i = 0; i < buildData.tiles.length; i++) {
        const t = buildData.tiles[i];
        if (!t) continue;
        dummy.position.set(
          t.position[0] + t.normal[0] * nDist + t.radialDir[0] * rDist,
          t.position[1] + t.normal[1] * nDist + t.radialDir[1] * rDist,
          t.position[2] + t.normal[2] * nDist + t.radialDir[2] * rDist,
        );
        dummy.rotation.set(t.rotation[0], t.rotation[1], t.rotation[2]);
        dummy.updateMatrix();
        tileMesh.setMatrixAt(i, dummy.matrix);
      }
      tileMesh.instanceMatrix.needsUpdate = true;
    }

    lastPaintedExRef.current = ex;
  };

  useLayoutEffect(() => {
    lastPaintedExRef.current = -1;
    writeInstances(explodeValueRef.current);
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!readyFiredRef.current && onReady) {
      readyFiredRef.current = true;
      onReady();
    }

    const matAlpha = 1 - Math.exp(-9 * dt);
    targetTileColor.set(finishSpec.tileColor);
    targetGroutColor.set(finishSpec.groutColor);

    tileMaterial.color.lerp(targetTileColor, matAlpha);
    tileMaterial.roughness = THREE.MathUtils.lerp(
      tileMaterial.roughness,
      finishSpec.roughness,
      matAlpha,
    );
    tileMaterial.clearcoat = THREE.MathUtils.lerp(
      tileMaterial.clearcoat,
      finishSpec.clearcoat,
      matAlpha,
    );
    tileMaterial.clearcoatRoughness = THREE.MathUtils.lerp(
      tileMaterial.clearcoatRoughness,
      finishSpec.clearcoatRoughness,
      matAlpha,
    );
    tileMaterial.metalness = THREE.MathUtils.lerp(
      tileMaterial.metalness,
      finishSpec.metalness,
      matAlpha,
    );
    const ns = THREE.MathUtils.lerp(tileMaterial.normalScale.x, finishSpec.normalScale, matAlpha);
    tileMaterial.normalScale.set(ns, ns);
    groutMaterial.color.lerp(targetGroutColor, matAlpha);

    const targetExplode = exploded ? 1 : 0;
    explodeValueRef.current = THREE.MathUtils.lerp(
      explodeValueRef.current,
      targetExplode,
      1 - Math.exp(-6.5 * dt),
    );
    const ex = explodeValueRef.current;

    if (Math.abs(ex - lastPaintedExRef.current) > 0.0004) {
      writeInstances(ex);
    }

    modelScaleRef.current = THREE.MathUtils.lerp(modelScaleRef.current, 1, 1 - Math.exp(-10 * dt));

    const scrollP = scrollProgressRef.current;
    if (!dragStateRef.current.isDragging) {
      dragStateRef.current.targetYaw += dt * 0.13 + dragStateRef.current.velocityYaw;
      dragStateRef.current.velocityYaw *= Math.exp(-5.5 * dt);
    }

    if (rootGroupRef.current) {
      const floatY = Math.sin(state.clock.elapsedTime * 0.72) * 0.035;
      const desiredRotY =
        dragStateRef.current.targetYaw + dragStateRef.current.pointerX * 0.22 + scrollP * 0.65;
      const desiredRotX =
        dragStateRef.current.targetPitch + dragStateRef.current.pointerY * 0.08 - scrollP * 0.12;

      rootGroupRef.current.position.y = THREE.MathUtils.lerp(
        rootGroupRef.current.position.y,
        floatY + buildData.boundsHeight * 0.06,
        1 - Math.exp(-5 * dt),
      );
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        desiredRotY,
        1 - Math.exp(-6 * dt),
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        THREE.MathUtils.clamp(desiredRotX, -0.35, 0.45),
        1 - Math.exp(-6 * dt),
      );
      rootGroupRef.current.scale.setScalar(modelScaleRef.current);
    }

    const aspect = size.width / Math.max(size.height, 1);
    const portraitScale = aspect < 1 ? Math.min(1.42, 1.02 / Math.max(aspect, 0.7)) : 1;
    const explodeZoom = 1 + ex * 0.16;

    if (model === "y") {
      camTarget.set(
        (4.55 - scrollP * 0.7) * portraitScale * explodeZoom,
        (2.95 - scrollP * 0.5) * portraitScale * explodeZoom,
        (5.05 - scrollP * 0.7) * portraitScale * explodeZoom,
      );
    } else {
      camTarget.set(
        (5.1 - scrollP * 0.65) * portraitScale * explodeZoom,
        (3.2 - scrollP * 0.45) * portraitScale * explodeZoom,
        (5.45 - scrollP * 0.65) * portraitScale * explodeZoom,
      );
    }
    camera.position.lerp(camTarget, 1 - Math.exp(-5.5 * dt));
    camera.lookAt(0, 0.02, 0);
  });

  return (
    <>
      <group ref={rootGroupRef}>
        <instancedMesh
          key={`mdf-${model}-${buildData.voxels.length}`}
          ref={mdfMeshRef}
          args={[mdfGeometry, mdfMaterial, buildData.voxels.length]}
          castShadow
          receiveShadow
          frustumCulled={false}
        />

        <instancedMesh
          key={`grout-${model}-${buildData.voxels.length}`}
          ref={groutMeshRef}
          args={[groutGeometry, groutMaterial, buildData.voxels.length]}
          castShadow
          receiveShadow
          frustumCulled={false}
        />

        <instancedMesh
          key={`tile-${model}-${buildData.tiles.length}`}
          ref={tileMeshRef}
          args={[tileGeometry, tileMaterial, buildData.tiles.length]}
          castShadow
          receiveShadow
          frustumCulled={false}
        />
      </group>

      <ContactShadows
        key={`shadow-${model}-${exploded ? "e" : "a"}`}
        frames={1}
        position={[0, -buildData.boundsHeight * 0.56, 0]}
        opacity={0.32}
        scale={11}
        blur={2.3}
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
    targetYaw: 0.34,
    targetPitch: 0.06,
    velocityYaw: 0,
    pointerX: 0,
    pointerY: 0,
  });
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      style={{ width: "100%", height: "100%", cursor: "grab", touchAction: "pan-y" }}
      onPointerDown={(e) => {
        dragStateRef.current.isDragging = true;
        dragStateRef.current.velocityYaw = 0;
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
          dragStateRef.current.velocityYaw = THREE.MathUtils.clamp(dx * 0.004, -0.055, 0.055);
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

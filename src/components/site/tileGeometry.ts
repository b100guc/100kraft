import * as THREE from "three";

export type TableModelId = "y" | "h";

export type GlazeFinishId = "cobalt" | "taupe" | "terracotta" | "concrete";

export interface FinishMaterialSpec {
  id: GlazeFinishId;
  tileColor: string;
  groutColor: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  metalness: number;
  normalScale: number;
}

export const FINISH_SPECS: Record<GlazeFinishId, FinishMaterialSpec> = {
  cobalt: {
    id: "cobalt",
    tileColor: "#183563",
    groutColor: "#F4EFE6",
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    metalness: 0.04,
    normalScale: 0.18,
  },
  taupe: {
    id: "taupe",
    tileColor: "#9B846C",
    groutColor: "#F2ECE2",
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.14,
    metalness: 0.03,
    normalScale: 0.16,
  },
  terracotta: {
    id: "terracotta",
    tileColor: "#B55A49",
    groutColor: "#F1EAE0",
    roughness: 0.24,
    clearcoat: 0.72,
    clearcoatRoughness: 0.22,
    metalness: 0.02,
    normalScale: 0.22,
  },
  concrete: {
    id: "concrete",
    tileColor: "#94908A",
    groutColor: "#33312E",
    roughness: 0.86,
    clearcoat: 0.0,
    clearcoatRoughness: 0.9,
    metalness: 0.02,
    normalScale: 0.42,
  },
};

export interface TileFaceInstance {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  normal: [number, number, number];
  radialDir: [number, number, number];
}

export interface CoreVoxelInstance {
  id: string;
  position: [number, number, number];
  radialDir: [number, number, number];
}

export interface FurnitureBuildData {
  pitch: number;
  tileSize: number;
  tileThickness: number;
  tiles: TileFaceInstance[];
  voxels: CoreVoxelInstance[];
  boundsHeight: number;
}

function isSolidY(x: number, y: number, z: number): boolean {
  if (x < 0 || x >= 4 || y < 0 || y >= 5 || z < 0 || z >= 4) return false;
  if (y === 0) return true;
  if (y === 1) return x === 3 || z === 0;
  if (y === 2) return true;
  // y === 3 || y === 4: 1x2x2 vertical book pocket on front edge (x=1, z=2..3)
  return !(x === 1 && (z === 2 || z === 3));
}

function isSolidH(x: number, y: number, z: number): boolean {
  if (x < 0 || x >= 8 || y < 0 || y >= 4 || z < 0 || z >= 8) return false;
  if (y === 0 || y === 1) return true;
  if (y === 2) return x >= 2 && x <= 5 && z >= 2 && z <= 5;
  return true;
}

export function buildTileFurniture(model: TableModelId): FurnitureBuildData {
  const isY = model === "y";
  const nxMax = isY ? 4 : 8;
  const nyMax = isY ? 5 : 4;
  const nzMax = isY ? 4 : 8;

  const pitch = isY ? 0.56 : 0.36;
  const tileSize = pitch * 0.918;
  const tileThickness = pitch * 0.095;

  const isSolid = isY ? isSolidY : isSolidH;

  const centerX = (nxMax - 1) / 2;
  const centerY = (nyMax - 1) / 2;
  const centerZ = (nzMax - 1) / 2;

  const voxels: CoreVoxelInstance[] = [];
  const tiles: TileFaceInstance[] = [];

  const dirs: {
    dx: number;
    dy: number;
    dz: number;
    rot: [number, number, number];
  }[] = [
    { dx: 0, dy: 1, dz: 0, rot: [-Math.PI / 2, 0, 0] }, // +Y
    { dx: 0, dy: -1, dz: 0, rot: [Math.PI / 2, 0, 0] }, // -Y
    { dx: 1, dy: 0, dz: 0, rot: [0, Math.PI / 2, 0] }, // +X
    { dx: -1, dy: 0, dz: 0, rot: [0, -Math.PI / 2, 0] }, // -X
    { dx: 0, dy: 0, dz: 1, rot: [0, 0, 0] }, // +Z
    { dx: 0, dy: 0, dz: -1, rot: [0, Math.PI, 0] }, // -Z
  ];

  for (let x = 0; x < nxMax; x++) {
    for (let y = 0; y < nyMax; y++) {
      for (let z = 0; z < nzMax; z++) {
        if (!isSolid(x, y, z)) continue;

        const px = (x - centerX) * pitch;
        const py = (y - centerY) * pitch;
        const pz = (z - centerZ) * pitch;

        const rx = x - centerX;
        const ry = y - centerY;
        const rz = z - centerZ;
        const rLen = Math.hypot(rx, ry, rz) || 1;
        const radialDir: [number, number, number] = [rx / rLen, ry / rLen, rz / rLen];

        voxels.push({
          id: `v-${x}-${y}-${z}`,
          position: [px, py, pz],
          radialDir,
        });

        for (const d of dirs) {
          if (isSolid(x + d.dx, y + d.dy, z + d.dz)) continue;

          const surfaceOffset = pitch * 0.5 + tileThickness * 0.25;
          tiles.push({
            id: `t-${x}-${y}-${z}-${d.dx}${d.dy}${d.dz}`,
            position: [
              px + d.dx * surfaceOffset,
              py + d.dy * surfaceOffset,
              pz + d.dz * surfaceOffset,
            ],
            rotation: d.rot,
            normal: [d.dx, d.dy, d.dz],
            radialDir,
          });
        }
      }
    }
  }

  return {
    pitch,
    tileSize,
    tileThickness,
    tiles,
    voxels,
    boundsHeight: nyMax * pitch,
  };
}

export function createBeveledTileGeometry(size: number, thickness: number): THREE.ExtrudeGeometry {
  const half = size * 0.5;
  const corner = size * 0.04;
  const shape = new THREE.Shape();

  shape.moveTo(-half + corner, -half);
  shape.lineTo(half - corner, -half);
  shape.quadraticCurveTo(half, -half, half, -half + corner);
  shape.lineTo(half, half - corner);
  shape.quadraticCurveTo(half, half, half - corner, half);
  shape.lineTo(-half + corner, half);
  shape.quadraticCurveTo(-half, half, -half, half - corner);
  shape.lineTo(-half, -half + corner);
  shape.quadraticCurveTo(-half, -half, -half + corner, -half);

  const bevel = size * 0.024;
  const extrudeDepth = Math.max(thickness - bevel * 2, thickness * 0.35);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 4,
  });

  geo.center();
  return geo;
}

/**
 * Organic hand-glazed ceramic surface normal map so directional studio
 * lighting ripples realistically across each 10x10cm tile.
 */
export function createKilnNormalTexture(): THREE.DataTexture {
  const size = 128;
  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x / size) * Math.PI * 2;
      const ny = (y / size) * Math.PI * 2;
      const edgeDistX = Math.abs(x / size - 0.5) * 2;
      const edgeDistY = Math.abs(y / size - 0.5) * 2;
      const pillow = -0.35 * (Math.pow(edgeDistX, 3.2) + Math.pow(edgeDistY, 3.2));

      const ripple =
        Math.sin(nx * 2 + 0.5) * Math.cos(ny * 2 - 0.3) * 0.25 +
        Math.sin(nx * 5 - ny * 3) * 0.09 +
        Math.cos(nx * 7 + ny * 6) * 0.04;

      heights[y * size + x] = pillow + ripple;
    }
  }

  const data = new Uint8Array(size * size * 4);
  const strength = 2.4;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;

      const dX = (heights[y * size + xp]! - heights[y * size + xm]!) * strength;
      const dY = (heights[yp * size + x]! - heights[ym * size + x]!) * strength;

      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

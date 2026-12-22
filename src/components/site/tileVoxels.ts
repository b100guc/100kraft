/** The two tables as 10 cm blocks. Shared by the 3D model and the flat drawings; no three.js here. */

export type TableModelId = "y" | "h";
export type GlazeFinishId = "cobalt" | "taupe" | "terracotta" | "concrete";

export const TABLE_GRID: Record<TableModelId, [number, number, number]> = {
  y: [4, 5, 4],
  h: [8, 4, 8],
};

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

export const isSolid = { y: isSolidY, h: isSolidH } as const;

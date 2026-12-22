import type { Language } from "@/data/translations";
import { isSolid, TABLE_GRID, type TableModelId } from "./tileVoxels";

/** Both drawings share this frame, so the two tables keep their true size next to each other. */
const COLS = 8;
const ROWS = 5;
const U = 40;

/** Front view of a table, one square per 10 cm tile. Openings show the tiles behind them, darker. */
export function Elevation({
  model,
  lang,
  className,
}: {
  model: TableModelId;
  lang: Language;
  className?: string;
}) {
  const [nx, ny, nz] = TABLE_GRID[model];
  const solid = isSolid[model];
  const x0 = 0;
  const tiles: { x: number; y: number; depth: number }[] = [];
  for (let x = 0; x < nx; x++) {
    for (let y = 0; y < ny; y++) {
      let depth = -1;
      for (let z = nz - 1; z >= 0; z--) {
        if (solid(x, y, z)) {
          depth = nz - 1 - z;
          break;
        }
      }
      if (depth >= 0) tiles.push({ x, y, depth });
    }
  }
  const w = nx * 10;
  const h = ny * 10;
  const label =
    lang === "tr"
      ? `Önden görünüş: ${w} cm genişlik, ${h} cm yükseklik`
      : `Front view: ${w} cm wide, ${h} cm high`;

  return (
    <svg
      viewBox={`-2 -2 ${COLS * U + 74} ${ROWS * U + 40}`}
      className={className}
      role="img"
      aria-label={label}
    >
      {tiles.map((t) => (
        <rect
          key={`${t.x}-${t.y}`}
          x={x0 + t.x * U + 1.5}
          y={(ROWS - 1 - t.y) * U + 1.5}
          width={U - 3}
          height={U - 3}
          rx={1.5}
          fill="currentColor"
          opacity={t.depth === 0 ? 0.95 : 0.3}
        />
      ))}
      <g
        fill="currentColor"
        fontSize={17}
        fontWeight={600}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        <text x={(nx * U) / 2} y={ROWS * U + 26} textAnchor="middle">
          {w} cm
        </text>
        <text x={nx * U + 12} y={(ROWS - ny / 2) * U + 6}>
          {h} cm
        </text>
      </g>
    </svg>
  );
}

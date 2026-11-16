import { mosaicTiles } from "../data";

const SPAN = { 1: "col-span-1", 2: "col-span-2", 3: "col-span-3" } as const;

export default function LogoMosaic({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`grid aspect-[680/380] w-full grid-cols-7 grid-rows-4 gap-x-[2.941%] gap-y-[5.263%] ${className}`}
    >
      {mosaicTiles.map((tile, i) => (
        <div key={i} className={SPAN[tile.span]} style={{ backgroundColor: tile.color }} />
      ))}
    </div>
  );
}

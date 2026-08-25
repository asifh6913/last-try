import { useState } from "react";
import { Ico } from "../components/icons";
import { ArrowGlyph, Btn, TopHud } from "../components/ui";
import { SKINS } from "../game/content";
import { haptic, sfx } from "../game/audio";
import { useGame } from "../game/store";
import { SkinCat } from "../game/types";
import { cn } from "../utils/cn";

const CATS: { id: SkinCat; label: string }[] = [
  { id: "arrows", label: "Arrows" },
  { id: "boards", label: "Boards" },
  { id: "backgrounds", label: "Scenes" },
  { id: "effects", label: "Effects" },
];

export function Skins() {
  const { save, setOverlay } = useGame();
  const [cat, setCat] = useState<SkinCat>("arrows");
  const items = SKINS.filter((s) => s.cat === cat);
  const equipped = save.equipped[cat];

  return (
    <div className="flex h-full flex-col">
      <TopHud onSettings={() => setOverlay({ type: "settings" })} onShop={(f) => setOverlay({ type: "shop", focus: f })} />
      <div className="px-5 pt-4">
        <div className="text-[11px] font-bold tracking-[0.28em] text-indigo-300">CUSTOMIZE</div>
        <h2 className="font-display text-2xl font-extrabold">Skins</h2>
      </div>
      <div className="mx-4 mt-3 flex items-center justify-center">
        <div className="card grid h-36 w-full place-items-center overflow-hidden">
          <Preview id={equipped} large />
        </div>
      </div>
      <div className="mt-3 flex gap-1 px-4">
        {CATS.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              sfx.click();
              setCat(c.id);
            }}
            className={cn(
              "flex-1 rounded-full py-2 text-[11px] font-bold",
              cat === c.id ? "bg-indigo-500 text-white" : "bg-white/5 text-slate-400",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="scroll-y mt-3 grid flex-1 grid-cols-2 content-start gap-3 px-4 pb-28">
        {items.map((it) => {
          const owned = save.ownedSkins.includes(it.id);
          const eq = equipped === it.id;
          return (
            <button
              key={it.id}
              onClick={() => {
                sfx.click();
                setOverlay({ type: "skinPreview", id: it.id });
              }}
              className={cn("card p-3 text-left", eq && "ring-2 ring-indigo-400")}
            >
              <div className="mb-2 grid h-20 place-items-center rounded-2xl bg-black/20">
                <Preview id={it.id} />
              </div>
              <div className="truncate text-sm font-bold">{it.name}</div>
              <div className={cn("text-[10px] font-bold uppercase", `r-${it.rarity}`)}>{it.rarity}</div>
              <div className="mt-1 text-[11px] text-slate-400">
                {eq ? "Equipped" : owned ? "Owned" : it.gems ? `${it.gems} gems` : `${it.coins} coins`}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Preview({ id, large }: { id: string; large?: boolean }) {
  const it = SKINS.find((s) => s.id === id);
  if (!it) return null;
  if (it.cat === "arrows") return <ArrowGlyph dir="up" skin={id} size={large ? 72 : 40} />;
  if (it.cat === "boards") {
    return (
      <div className={cn("rounded-xl ring-1 ring-white/15", large ? "h-24 w-24" : "h-12 w-12")} style={{
        background:
          id === "board-marble"
            ? "linear-gradient(135deg,#cbd5e1,#64748b)"
            : id === "board-circuit"
              ? "linear-gradient(135deg,#083344,#22d3ee)"
              : id === "board-frost"
                ? "linear-gradient(135deg,#e0f2fe,#38bdf8)"
                : id === "board-ember"
                  ? "linear-gradient(135deg,#431407,#fb923c)"
                  : "linear-gradient(135deg,#1e1b4b,#312e81)",
      }} />
    );
  }
  if (it.cat === "backgrounds") {
    return (
      <div className={cn("rounded-xl", large ? "h-24 w-40" : "h-12 w-16")} style={{
        background:
          id === "bg-aurora"
            ? "linear-gradient(135deg,#34d399,#6366f1,#c084fc)"
            : id === "bg-nebula"
              ? "linear-gradient(135deg,#4c1d95,#db2777,#22d3ee)"
              : id === "bg-ember"
                ? "linear-gradient(135deg,#7c2d12,#ea580c,#fbbf24)"
                : id === "bg-ocean"
                  ? "linear-gradient(135deg,#164e63,#0891b2,#22d3ee)"
                  : "linear-gradient(135deg,#0f172a,#312e81)",
      }} />
    );
  }
  return (
    <div className="text-amber-300">
      <Ico.spark size={large ? 48 : 28} />
    </div>
  );
}

export function SkinPreview({ id }: { id: string }) {
  const { save, buySkin, equipSkin, setOverlay, toastMsg } = useGame();
  const it = SKINS.find((s) => s.id === id);
  if (!it) return null;
  const owned = save.ownedSkins.includes(id);
  const eq = save.equipped[it.cat] === id;
  return (
    <div className="modal-back absolute inset-0 z-50 grid place-items-end p-4 sm:place-items-center">
      <div className="modal-panel w-full max-w-sm rounded-[28px] p-5 text-center">
        <button className="absolute right-4 top-4" onClick={() => setOverlay(null)}>
          <Ico.close />
        </button>
        <div className="mx-auto mb-3 grid h-36 place-items-center rounded-[24px] bg-black/25">
          <Preview id={id} large />
        </div>
        <div className="font-display text-2xl font-extrabold">{it.name}</div>
        <div className={cn("text-xs font-bold uppercase", `r-${it.rarity}`)}>{it.rarity}</div>
        <p className="mt-2 text-sm text-slate-400">{it.desc}</p>
        <div className="mt-5">
          {eq ? (
            <Btn className="w-full" disabled>
              Equipped
            </Btn>
          ) : owned ? (
            <Btn
              className="w-full"
              onClick={() => {
                equipSkin(id);
                sfx.claim();
                haptic(14);
                toastMsg("Equipped");
                setOverlay(null);
              }}
            >
              Equip
            </Btn>
          ) : (
            <Btn
              variant="gold"
              className="w-full"
              onClick={() => {
                const ok = buySkin(id);
                if (!ok) {
                  sfx.error();
                  toastMsg(it.gems && save.gems < (it.gems || 0) ? "Not enough gems" : "Not enough coins");
                  return;
                }
                sfx.coin();
                toastMsg("Purchased");
              }}
            >
              Buy · {it.gems ? `${it.gems} gems` : `${it.coins} coins`}
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}

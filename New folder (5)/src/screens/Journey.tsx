import { Ico } from "../components/icons";
import { StarsRow, TopHud } from "../components/ui";
import { DIFF_LABEL, WORLDS } from "../game/content";
import { getLevel } from "../game/generator";
import { useGame } from "../game/store";
import { cn } from "../utils/cn";

export function Journey() {
  const { setOverlay, worldUnlocked, worldProgress, setView } = useGame();
  return (
    <div className="flex h-full flex-col">
      <TopHud onSettings={() => setOverlay({ type: "settings" })} onShop={(f) => setOverlay({ type: "shop", focus: f })} />
      <div className="px-5 pt-4">
        <div className="text-[11px] font-bold tracking-[0.28em] text-indigo-300">CAMPAIGN</div>
        <h2 className="font-display text-2xl font-extrabold">Journey</h2>
        <p className="text-sm text-slate-400">Worlds of increasing logic</p>
      </div>
      <div className="scroll-y mt-3 flex-1 space-y-3 px-4 pb-28">
        {WORLDS.map((w, i) => {
          const open = worldUnlocked(w.id);
          const p = worldProgress(w.id);
          const pct = Math.round((p.done / p.total) * 100);
          return (
            <button
              key={w.id}
              disabled={!open}
              onClick={() => setView({ type: "levels", world: w.id })}
              className={cn(
                "relative w-full overflow-hidden rounded-[22px] text-left ring-1 ring-white/10",
                !open && "lock-veil",
              )}
            >
              <img src={w.image} alt="" className="h-36 w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070b1c] via-[#070b1c]/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[10px] font-bold tracking-widest" style={{ color: w.accent }}>
                      WORLD {w.id}
                    </div>
                    <div className="font-display text-lg font-bold">{w.name}</div>
                    <div className="text-[11px] text-slate-300">{w.subtitle}</div>
                  </div>
                  {open ? (
                    <div className="text-right">
                      <div className="text-amber-300">{p.stars} ★</div>
                      <div className="text-xs text-slate-300">{pct}%</div>
                    </div>
                  ) : (
                    <div className="grid h-10 w-10 place-items-center rounded-full bg-black/50">
                      <Ico.lock size={18} />
                    </div>
                  )}
                </div>
                <div className="bar mt-2">
                  <i style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${w.accent}, #818cf8)` }} />
                </div>
              </div>
              {!open && (
                <div className="absolute right-3 top-3 rounded-full bg-black/55 px-2 py-1 text-[10px] text-slate-200">
                  Clear {WORLDS[i - 1]?.unlockNeed ?? 0} in World {w.id - 1}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LevelSelect({ worldId }: { worldId: number }) {
  const { save, setView, worldProgress, continueTarget } = useGame();
  const world = WORLDS.find((w) => w.id === worldId)!;
  const p = worldProgress(worldId);
  const cur = continueTarget();

  return (
    <div className="flex h-full flex-col">
      <div className="relative h-36 overflow-hidden">
        <img src={world.image} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#070b1c]" />
        <button
          onClick={() => setView({ type: "main" })}
          className="absolute left-3 top-[max(12px,var(--safe-top))] grid h-10 w-10 place-items-center rounded-full bg-black/40 ring-1 ring-white/15"
        >
          <Ico.back />
        </button>
        <div className="absolute inset-x-0 bottom-3 px-5">
          <div className="text-[10px] font-bold tracking-widest" style={{ color: world.accent }}>
            WORLD {world.id}
          </div>
          <div className="font-display text-2xl font-extrabold">{world.name}</div>
          <div className="text-xs text-slate-300">
            {p.done}/{p.total} · {p.stars} ★
          </div>
        </div>
      </div>
      <div className="scroll-y flex-1 px-4 pb-8 pt-4">
        <div className="mx-auto flex max-w-[280px] flex-col items-center">
          {Array.from({ length: world.levels }, (_, i) => i + 1).map((n) => {
            const rec = save.levels[`${worldId}-${n}`];
            const prev = n === 1 ? true : !!save.levels[`${worldId}-${n - 1}`]?.completed;
            const locked = !prev;
            const current = !locked && !rec?.completed && (cur.world === worldId ? cur.level === n : n === p.done + 1);
            const lv = getLevel(worldId, n);
            return (
              <div key={n} className="flex flex-col items-center">
                {n > 1 && <div className={cn("path-line h-6 w-1 rounded-full", locked ? "opacity-20" : "opacity-80")} />}
                <button
                  disabled={locked}
                  onClick={() => setView({ type: "play", mode: "classic", world: worldId, level: n })}
                  className={cn(
                    "node",
                    locked && "locked",
                    rec?.completed && "bg-gradient-to-br from-indigo-400 to-violet-700 text-white shadow-lg shadow-indigo-900/40",
                    current && "current bg-gradient-to-br from-cyan-300 to-indigo-500 text-slate-950",
                    !locked && !rec?.completed && !current && "bg-[#222a58] text-white ring-1 ring-white/10",
                  )}
                >
                  {locked ? <Ico.lock size={18} /> : <span className="font-display text-lg font-extrabold">{String(n).padStart(2, "0")}</span>}
                  {lv.milestone && !locked && (
                    <span className="absolute -right-1 -top-1 text-amber-300">
                      <Ico.spark size={12} />
                    </span>
                  )}
                </button>
                {rec?.completed && (
                  <div className="mt-1">
                    <StarsRow n={rec.stars} size={12} />
                  </div>
                )}
                {current && <div className="mt-1 text-[10px] font-bold tracking-widest text-cyan-300">NOW</div>}
                {lv.difficulty >= 5 && !locked && (
                  <div className="mt-0.5 text-[9px] uppercase tracking-wider text-rose-300">{DIFF_LABEL[lv.difficulty]}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

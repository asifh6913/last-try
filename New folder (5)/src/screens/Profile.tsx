import { Ico } from "../components/icons";
import { Avatar, ProgressBar, TopHud } from "../components/ui";
import { ACHIEVEMENTS, TOTAL_CAMPAIGN, WORLDS } from "../game/content";
import { useGame, useRank } from "../game/store";
import { xpForLevel } from "../game/types";

export function Profile() {
  const { save, setOverlay, campaignDone, worldProgress } = useGame();
  const rank = useRank();
  const need = xpForLevel(save.playerLevel);
  const worldsDone = WORLDS.filter((w) => worldProgress(w.id).done >= w.levels).length;

  const stats = [
    { k: "Puzzles", v: save.stats.completed, ico: Ico.flag },
    { k: "Stars", v: save.stats.totalStars, ico: Ico.star },
    { k: "Moves", v: save.stats.totalMoves, ico: Ico.arrow },
    { k: "Launches", v: save.stats.launches, ico: Ico.zap },
    { k: "Perfects", v: save.stats.perfects, ico: Ico.spark },
    { k: "Best Rush", v: save.stats.rushBest, ico: Ico.bolt },
    { k: "Endless", v: save.stats.endlessBest, ico: Ico.inf },
    { k: "Hardcore", v: save.stats.hardcoreBest, ico: Ico.skull },
  ];

  return (
    <div className="flex h-full flex-col">
      <TopHud onSettings={() => setOverlay({ type: "settings" })} onShop={(f) => setOverlay({ type: "shop", focus: f })} />
      <div className="scroll-y flex-1 px-4 pb-28 pt-4">
        <div className="card card-hi p-4 text-center">
          <button onClick={() => setOverlay({ type: "nameEdit" })} className="mx-auto">
            <Avatar size={86} />
          </button>
          <button onClick={() => setOverlay({ type: "nameEdit" })} className="font-display mt-2 text-2xl font-extrabold">
            {save.playerName}
          </button>
          <div className="text-sm text-indigo-200">{rank}</div>
          <div className="mt-1 text-xs text-slate-400">
            Level {save.playerLevel} · {save.xp}/{need} XP
          </div>
          <div className="mt-2 px-4">
            <ProgressBar value={save.xp} max={need} />
          </div>
          <div className="mt-3 flex justify-center gap-4 text-xs text-slate-400">
            <span>{campaignDone()}/{TOTAL_CAMPAIGN} levels</span>
            <span>{worldsDone} worlds</span>
            <span>{save.ownedSkins.length} skins</span>
          </div>
        </div>

        <div className="mt-4 text-xs font-bold tracking-widest text-slate-400 uppercase">Statistics</div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {stats.map((s) => (
            <div key={s.k} className="card flex items-center gap-2 p-3">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 text-indigo-200">
                <s.ico size={16} />
              </div>
              <div>
                <div className="text-[10px] text-slate-400">{s.k}</div>
                <div className="font-display text-lg font-bold tabular-nums">{s.v}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 text-xs font-bold tracking-widest text-slate-400 uppercase">High Scores</div>
        <div className="card mt-2 p-3">
          <Row label="Rush board" items={save.rushScores} />
          <Row label="Endless board" items={save.endlessScores} />
        </div>

        <button onClick={() => setOverlay({ type: "achievements" })} className="card mt-3 flex w-full items-center gap-3 p-3">
          <Ico.trophy className="text-amber-300" />
          <div className="flex-1 text-left">
            <div className="font-bold">Achievements</div>
            <div className="text-xs text-slate-400">
              {Object.values(save.achievements).filter((a) => a.claimed).length}/{ACHIEVEMENTS.length} claimed
            </div>
          </div>
          <Ico.chevR className="text-slate-500" />
        </button>
      </div>
    </div>
  );
}

function Row({ label, items }: { label: string; items: number[] }) {
  return (
    <div className="py-1">
      <div className="text-[11px] text-slate-400">{label}</div>
      {items.length === 0 ? (
        <div className="text-sm text-slate-500">No runs yet</div>
      ) : (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {items.map((n, i) => (
            <span key={i} className="rounded-full bg-white/6 px-2 py-0.5 text-xs font-bold tabular-nums">
              {n}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

import type { ReactNode } from "react";
import { Ico } from "../components/icons";
import { Btn, LogoMark, ProgressBar, TopHud } from "../components/ui";
import { WORLDS } from "../game/content";
import { useGame } from "../game/store";
import { todayStr } from "../game/types";

export function Home() {
  const { save, setView, setTab, setOverlay, worldProgress, continueTarget, campaignDone } = useGame();
  const tgt = continueTarget();
  const world = WORLDS.find((w) => w.id === tgt.world) ?? WORLDS[0];
  const prog = worldProgress(world.id);
  const done = campaignDone();
  const dailyReady = !save.dailyCompleted;

  return (
    <div className="flex h-full flex-col">
      <TopHud onSettings={() => setOverlay({ type: "settings" })} onShop={(f) => setOverlay({ type: "shop", focus: f })} showLives />
      <div className="scroll-y flex-1 px-4 pb-32 pt-3">
        <div className="fade-up flex flex-col items-center pt-2">
          <LogoMark size={78} />
          <h1 className="font-display mt-3 text-[28px] font-extrabold tracking-tight">ARROW LOGIC</h1>
          <p className="text-[11px] tracking-[0.32em] text-indigo-200/70 uppercase">Premium Path Puzzles</p>
        </div>

        <div className="card card-hi fade-up mt-5 p-4" style={{ animationDelay: "0.06s" }}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[11px] font-bold tracking-widest text-cyan-300">WORLD {world.id}</div>
              <div className="font-display text-xl font-bold">{world.name}</div>
              <div className="text-sm text-slate-400">Level {tgt.level}</div>
            </div>
            <div className="rounded-2xl bg-black/20 px-3 py-2 text-right">
              <div className="text-[10px] text-slate-400">CAMPAIGN</div>
              <div className="text-lg font-extrabold tabular-nums">{done}</div>
            </div>
          </div>
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[11px] text-slate-400">
              <span>
                {prog.done}/{prog.total} cleared
              </span>
              <span className="text-amber-300">{prog.stars} ★</span>
            </div>
            <ProgressBar value={prog.done} max={prog.total} />
          </div>
          <Btn
            variant="play"
            large
            className="pulse mt-4 w-full"
            onClick={() => setView({ type: "play", mode: "classic", world: tgt.world, level: tgt.level })}
          >
            <Ico.play size={18} />
            {save.levels[`${tgt.world}-${tgt.level}`]?.completed ? "CONTINUE" : "PLAY"}
          </Btn>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <ModeCard
            title="Daily"
            sub={dailyReady ? "New puzzle ready" : "Completed today"}
            accent="from-amber-400 to-orange-500"
            icon={<Ico.sun size={20} />}
            badge={dailyReady ? "LIVE" : "DONE"}
            onClick={() => setView({ type: "play", mode: "daily" })}
          />
          <ModeCard
            title="Rush"
            sub={`Best ${save.stats.rushBest}`}
            accent="from-cyan-400 to-indigo-500"
            icon={<Ico.bolt size={18} />}
            badge="60s"
            onClick={() => setOverlay({ type: "confirm", title: "Rush Mode", body: "Clear as many puzzles as you can in 60 seconds. Combos boost your score.", yes: "START", action: "start-rush" })}
          />
          <ModeCard
            title="Hardcore"
            sub={`Best ${save.stats.hardcoreBest}`}
            accent="from-rose-500 to-fuchsia-600"
            icon={<Ico.skull size={18} />}
            badge="LIMITED"
            onClick={() => setOverlay({ type: "confirm", title: "Hardcore", body: "Five brutal puzzles. Two undos each. No hints. Fail a board and the run ends.", yes: "ENTER", action: "start-hardcore" })}
          />
          <ModeCard
            title="Endless"
            sub={`Best ${save.stats.endlessBest}`}
            accent="from-violet-500 to-indigo-600"
            icon={<Ico.inf size={18} />}
            badge="∞"
            onClick={() => setOverlay({ type: "confirm", title: "Endless", body: "Difficulty climbs forever. Five blocked taps and the run is over.", yes: "BEGIN", action: "start-endless" })}
          />
        </div>

        <button
          onClick={() => setTab("rewards")}
          className="card mt-3 flex w-full items-center gap-3 p-3 text-left"
        >
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-amber-950">
            <Ico.gift size={22} />
          </div>
          <div className="flex-1">
            <div className="font-bold">Reward Center</div>
            <div className="text-xs text-slate-400">
              {save.giftClaimedOn === todayStr() ? "Come back tomorrow" : "Daily gift waiting"}
            </div>
          </div>
          <Ico.chevR className="text-slate-500" />
        </button>
      </div>
    </div>
  );
}

function ModeCard({
  title,
  sub,
  accent,
  icon,
  badge,
  onClick,
}: {
  title: string;
  sub: string;
  accent: string;
  icon: ReactNode;
  badge: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="card relative overflow-hidden p-3 text-left active:scale-[0.98]">
      <div className={`absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br ${accent} opacity-30 blur-md`} />
      <div className={`relative mb-3 grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${accent} text-white`}>
        {icon}
      </div>
      <div className="relative font-bold">{title}</div>
      <div className="relative text-[11px] text-slate-400">{sub}</div>
      <div className="absolute right-2 top-2 rounded-full bg-black/30 px-2 py-0.5 text-[9px] font-bold tracking-wide text-slate-200">
        {badge}
      </div>
    </button>
  );
}

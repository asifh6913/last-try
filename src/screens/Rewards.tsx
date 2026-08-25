import { Ico } from "../components/icons";
import { Btn, ProgressBar, TopHud } from "../components/ui";
import { ACHIEVEMENTS, DAILY_GIFTS, MILESTONES } from "../game/content";
import { haptic, sfx } from "../game/audio";
import { useGame } from "../game/store";
import { todayStr } from "../game/types";
import { cn } from "../utils/cn";
import { isRewardedReady, isRewardedShowing, showRewardedAd, loadRewardedAd } from "../game/ads";
import { useEffect, useState } from "react";

export function Rewards() {
  const { save, setOverlay, claimGift, claimMilestone, campaignDone, claimGemsFromAd, claimHintsFromAd, lastAdReward, clearLastAdReward, toastMsg } = useGame();
  const claimed = save.giftClaimedOn === todayStr();
  const done = campaignDone();
  const [adBusy, setAdBusy] = useState(false);
  const [adReward, setAdReward] = useState<string | null>(null);

  const watchAdFor = (kind: "gems" | "hints") => {
    if (adBusy || isRewardedShowing()) return;
    if (!isRewardedReady()) { toastMsg("Ad loading, try again"); return; }
    setAdBusy(true);
    showRewardedAd({
      onCompleted: () => {
        if (kind === "gems") {
          claimGemsFromAd(10);
          setAdReward("+10 gems!");
          sfx.coin();
        } else {
          claimHintsFromAd(5);
          setAdReward("+5 hints!");
          sfx.coin();
        }
        haptic(16);
        setAdBusy(false);
      },
      onFailed: () => { setAdBusy(false); toastMsg("Ad unavailable"); },
      onDismissed: () => { setAdBusy(false); },
    });
  };

  useEffect(() => { loadRewardedAd(); }, []);
  useEffect(() => {
    if (lastAdReward?.text) { setAdReward(lastAdReward.text); clearLastAdReward(); }
  }, [lastAdReward]);

  return (
    <div className="flex h-full flex-col">
      <TopHud onSettings={() => setOverlay({ type: "settings" })} onShop={(f) => setOverlay({ type: "shop", focus: f })} />
      <div className="px-5 pt-4">
        <div className="text-[11px] font-bold tracking-[0.28em] text-indigo-300">REWARD CENTER</div>
        <h2 className="font-display text-2xl font-extrabold">Rewards</h2>
      </div>
      <div className="scroll-y flex-1 space-y-3 px-4 pb-28 pt-3">
        {/* Ad-based Rewards */}
        <div className="text-xs font-bold tracking-widest text-cyan-300 uppercase">Watch & Earn</div>
        <div className="card p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-white">
              <Ico.gem size={22} />
            </div>
            <div className="flex-1">
              <div className="font-bold text-cyan-200">10 Gems</div>
              <div className="text-xs text-slate-400">Watch a short rewarded ad</div>
            </div>
            <Btn
              variant="ghost"
              disabled={adBusy}
              onClick={() => watchAdFor("gems")}
            >
              {adBusy ? "Loading…" : "Watch Ad"}
            </Btn>
          </div>
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-500 text-white">
              <Ico.hint size={20} />
            </div>
            <div className="flex-1">
              <div className="font-bold text-indigo-200">5 Hints</div>
              <div className="text-xs text-slate-400">Watch a short rewarded ad</div>
            </div>
            <Btn
              variant="ghost"
              disabled={adBusy}
              onClick={() => watchAdFor("hints")}
            >
              {adBusy ? "Loading…" : "Watch Ad"}
            </Btn>
          </div>
        </div>
        {adReward && (
          <div className="text-center text-sm font-bold text-emerald-300 pop-in">{adReward}</div>
        )}

        {/* Daily Gift */}
        <div className="text-xs font-bold tracking-widest text-amber-300 uppercase">Daily Gift</div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-amber-950">
              <Ico.gift size={30} />
            </div>
            <div className="flex-1">
              <div className="text-xs text-slate-400">Daily Gift · Day {save.giftDay}</div>
              <div className="font-display text-lg font-bold">
                +{DAILY_GIFTS[save.giftDay - 1]?.coins} coins
                {(DAILY_GIFTS[save.giftDay - 1]?.gems ?? 0) > 0 && ` · +${DAILY_GIFTS[save.giftDay - 1].gems} gems`}
                {(DAILY_GIFTS[save.giftDay - 1]?.hints ?? 0) > 0 && ` · +${DAILY_GIFTS[save.giftDay - 1].hints} hints`}
              </div>
            </div>
          </div>
          <div className="mt-3 flex gap-1">
            {DAILY_GIFTS.map((g) => (
              <div key={g.day} className={cn("h-1.5 flex-1 rounded-full", g.day < save.giftDay || (claimed && g.day === save.giftDay) ? "bg-amber-400" : "bg-white/10")} />
            ))}
          </div>
          <Btn className="mt-3 w-full" variant={claimed ? "ghost" : "gold"} disabled={claimed}
            onClick={() => { claimGift(); sfx.claim(); haptic(16); setOverlay({ type: "chest", title: "Daily Gift", coins: DAILY_GIFTS[Math.max(0, save.giftDay - 1)].coins, gems: DAILY_GIFTS[Math.max(0, save.giftDay - 1)].gems, hints: DAILY_GIFTS[Math.max(0, save.giftDay - 1)].hints }); }}>
            {claimed ? "Claimed today" : "Claim"}
          </Btn>
        </div>

        {/* Milestones */}
        <div className="text-xs font-bold tracking-widest text-slate-400 uppercase">Milestones</div>
        {MILESTONES.map((m) => {
          const got = save.claimedMilestones.includes(m.id);
          const ready = done >= m.need && !got;
          return (
            <div key={m.id} className="card flex items-center gap-3 p-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-500/20 text-indigo-200"><Ico.flag size={18} /></div>
              <div className="min-w-0 flex-1">
                <div className="font-bold">{m.title}</div>
                <ProgressBar value={Math.min(done, m.need)} max={m.need} />
                <div className="mt-1 text-[11px] text-slate-400">{Math.min(done, m.need)}/{m.need} · +{m.coins}c {m.gems ? `+${m.gems}g` : ""} +{m.hints} hints</div>
              </div>
              <Btn variant={ready ? "gold" : "ghost"} disabled={!ready} onClick={() => { claimMilestone(m.id); sfx.coin(); }}>
                {got ? "Done" : "Claim"}
              </Btn>
            </div>
          );
        })}

        <button onClick={() => setOverlay({ type: "achievements" })} className="card flex w-full items-center gap-3 p-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-fuchsia-500/20 text-fuchsia-200"><Ico.trophy size={18} /></div>
          <div className="flex-1 text-left">
            <div className="font-bold">Achievements</div>
            <div className="text-xs text-slate-400">{Object.values(save.achievements).filter((a) => a.unlocked).length}/{ACHIEVEMENTS.length} unlocked</div>
          </div>
          <Ico.chevR className="text-slate-500" />
        </button>
      </div>
    </div>
  );
}

export function Achievements() {
  const { save, claimAchievement, setOverlay } = useGame();
  return (
    <div className="modal-back absolute inset-0 z-50 flex flex-col p-3 pt-[max(12px,var(--safe-top))]">
      <div className="modal-panel flex min-h-0 flex-1 flex-col rounded-[28px] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-xl font-extrabold">Achievements</h3>
          <button onClick={() => setOverlay(null)}><Ico.close /></button>
        </div>
        <div className="scroll-y flex-1 space-y-2">
          {ACHIEVEMENTS.map((d) => {
            const a = save.achievements[d.id];
            const ready = a.unlocked && !a.claimed;
            return (
              <div key={d.id} className={cn("card flex items-center gap-3 p-3", !a.unlocked && "opacity-70")}>
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/5">
                  <Ico.star size={18} className={a.unlocked ? "text-amber-300" : "text-slate-500"} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{d.name}</div>
                  <div className="text-[11px] text-slate-400">{d.desc}</div>
                  <ProgressBar value={Math.min(a.progress, d.target)} max={d.target} />
                  <div className="mt-0.5 text-[10px] text-slate-500">{Math.min(a.progress, d.target)}/{d.target} · +{d.coins} coins</div>
                </div>
                {a.claimed
                  ? <span className="text-[11px] text-emerald-300">Claimed</span>
                  : <Btn variant={ready ? "gold" : "ghost"} disabled={!ready} onClick={() => { claimAchievement(d.id); sfx.claim(); }}>Claim</Btn>
                }
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

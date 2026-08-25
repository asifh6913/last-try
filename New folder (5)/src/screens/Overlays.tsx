import { useState, type ReactNode } from "react";
import { Ico } from "../components/icons";
import { Btn } from "../components/ui";
import { SKINS, WORLDS } from "../game/content";
import { haptic, sfx } from "../game/audio";
import { useGame } from "../game/store";
import { Preview } from "./Skins";

export function SettingsOverlay() {
  const { save, setSetting, setOverlay } = useGame();
  const s = save.settings;
  return (
    <div className="modal-back absolute inset-0 z-50 grid place-items-end p-4 sm:place-items-center">
      <div className="modal-panel max-h-[86%] w-full max-w-sm overflow-y-auto rounded-[28px] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-xl font-extrabold">Settings</h3>
          <button onClick={() => setOverlay(null)}>
            <Ico.close />
          </button>
        </div>
        <Group title="Audio">
          <Toggle label="Sound Effects" on={s.sfx} onChange={(v) => setSetting("sfx", v)} />
          <Toggle label="Music" on={s.music} onChange={(v) => setSetting("music", v)} />
        </Group>
        <Group title="Feel">
          <Toggle label="Haptic Feedback" on={s.haptics} onChange={(v) => setSetting("haptics", v)} />
          <Toggle label="Reduced Effects" on={s.reducedFx} onChange={(v) => setSetting("reducedFx", v)} />
          <Toggle label="Reduced Motion" on={s.reducedMotion} onChange={(v) => setSetting("reducedMotion", v)} />
        </Group>
        <Group title="Other">
          <div className="flex items-center justify-between py-2 text-sm">
            <span>Language</span>
            <span className="text-slate-400">English</span>
          </div>
          <div className="flex items-center justify-between py-2 text-sm">
            <span>About</span>
            <span className="text-slate-400">Arrow Logic 1.0</span>
          </div>
        </Group>
        <Btn
          variant="danger"
          className="mt-4 w-full"
          onClick={() =>
            setOverlay({
              type: "confirm",
              title: "Reset progress?",
              body: "All levels, coins, and cosmetics return to a new game.",
              yes: "Reset",
              danger: true,
              action: "reset",
            })
          }
        >
          Reset Progress
        </Btn>
        <div className="mt-3 text-center text-[10px] text-slate-600">Look · Think · Fly · Clear</div>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-3">
      <div className="mb-1 text-[11px] font-bold tracking-widest text-slate-400 uppercase">{title}</div>
      <div className="rounded-2xl bg-white/5 px-3">{children}</div>
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      className="flex w-full items-center justify-between py-3"
      onClick={() => {
        sfx.click();
        onChange(!on);
      }}
    >
      <span className="text-sm">{label}</span>
      <span className={on ? "toggle on" : "toggle"}>
        <i />
      </span>
    </button>
  );
}

export function ShopOverlay({ focus }: { focus?: "coins" | "gems" }) {
  const { save, buyPack, setOverlay, toastMsg } = useGame();
  const featured = SKINS.filter((s) => !save.ownedSkins.includes(s.id)).slice(0, 3);
  return (
    <div className="modal-back absolute inset-0 z-50 grid place-items-end p-4 sm:place-items-center">
      <div className="modal-panel max-h-[88%] w-full max-w-sm overflow-y-auto rounded-[28px] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-xl font-extrabold">{focus === "gems" ? "Gems" : "Shop"}</h3>
          <button onClick={() => setOverlay(null)}>
            <Ico.close />
          </button>
        </div>
        <div className="mb-3 flex gap-2 text-sm">
          <div className="hud-pill">
            <Ico.coin size={14} className="text-amber-300" /> {save.coins}
          </div>
          <div className="hud-pill">
            <Ico.gem size={14} className="text-cyan-300" /> {save.gems}
          </div>
        </div>
        <div className="space-y-2">
          <Pack
            title="Hint Pack"
            sub="3 solver hints"
            price="120 coins"
            onClick={() => {
              if (!buyPack("hints", "coins")) toastMsg("Not enough coins");
              else {
                sfx.coin();
                toastMsg("+3 hints");
              }
            }}
          />
          <Pack
            title="Hint Pack"
            sub="3 solver hints"
            price="3 gems"
            onClick={() => {
              if (!buyPack("hints", "gems")) toastMsg("Not enough gems");
              else {
                sfx.coin();
                toastMsg("+3 hints");
              }
            }}
          />
          <Pack
            title="Coin Cache"
            sub="400 coins"
            price="5 gems"
            onClick={() => {
              if (!buyPack("coins", "gems")) toastMsg("Not enough gems");
              else {
                sfx.coin();
                toastMsg("+400 coins");
              }
            }}
          />
        </div>
        {featured.length > 0 && (
          <>
            <div className="mt-4 mb-2 text-[11px] font-bold tracking-widest text-slate-400 uppercase">Featured</div>
            <div className="grid grid-cols-3 gap-2">
              {featured.map((f) => (
                <button key={f.id} onClick={() => setOverlay({ type: "skinPreview", id: f.id })} className="card p-2">
                  <div className="grid h-12 place-items-center">
                    <Preview id={f.id} />
                  </div>
                  <div className="truncate text-[10px] font-bold">{f.name}</div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Pack({ title, sub, price, onClick }: { title: string; sub: string; price: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card flex w-full items-center gap-3 p-3 text-left">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
        <Ico.gift size={18} />
      </div>
      <div className="flex-1">
        <div className="font-bold">{title}</div>
        <div className="text-xs text-slate-400">{sub}</div>
      </div>
      <div className="text-xs font-bold text-amber-200">{price}</div>
    </button>
  );
}

export function ConfirmOverlay() {
  const { overlay, setOverlay, setView, setTab, resetProgress } = useGame();
  if (overlay?.type !== "confirm") return null;
  const go = () => {
    const a = overlay.action;
    setOverlay(null);
    if (a === "leave-level") {
      setView({ type: "main" });
      setTab("home");
    }
    if (a === "reset") {
      resetProgress();
      setView({ type: "main" });
      setTab("home");
    }
    if (a === "start-rush") setView({ type: "play", mode: "rush" });
    if (a === "start-hardcore") setView({ type: "play", mode: "hardcore" });
    if (a === "start-endless") setView({ type: "play", mode: "endless" });
  };
  return (
    <div className="modal-back absolute inset-0 z-[55] grid place-items-center p-6">
      <div className="modal-panel w-full max-w-sm rounded-[28px] p-5 text-center">
        <div className="font-display text-xl font-extrabold">{overlay.title}</div>
        <p className="mt-2 text-sm text-slate-400">{overlay.body}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Btn variant="ghost" onClick={() => setOverlay(null)}>
            Cancel
          </Btn>
          <Btn variant={overlay.danger ? "danger" : "primary"} onClick={go}>
            {overlay.yes}
          </Btn>
        </div>
      </div>
    </div>
  );
}

export function ChestOverlay() {
  const { overlay, setOverlay } = useGame();
  if (overlay?.type !== "chest") return null;
  return (
    <div className="modal-back absolute inset-0 z-[55] grid place-items-center p-6">
      <div className="modal-panel w-full max-w-sm rounded-[28px] p-5 text-center">
        <div className="mx-auto mb-2 grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-amber-300 to-orange-500 text-amber-950">
          <Ico.gift size={36} />
        </div>
        <div className="font-display text-2xl font-extrabold">{overlay.title}</div>
        <div className="mt-3 space-y-1 font-bold">
          {overlay.coins > 0 && <div className="text-amber-300">+{overlay.coins} coins</div>}
          {overlay.gems > 0 && <div className="text-cyan-300">+{overlay.gems} gems</div>}
          {overlay.hints > 0 && <div className="text-indigo-200">+{overlay.hints} hints</div>}
        </div>
        <Btn className="mt-5 w-full" onClick={() => setOverlay(null)}>
          Nice
        </Btn>
      </div>
    </div>
  );
}

export function LevelUpOverlay() {
  const { overlay, setOverlay } = useGame();
  if (overlay?.type !== "levelUp") return null;
  return (
    <div className="modal-back absolute inset-0 z-[55] grid place-items-center p-6">
      <div className="modal-panel w-full max-w-sm rounded-[28px] p-5 text-center">
        <div className="text-[11px] tracking-[0.3em] text-cyan-300">LEVEL UP</div>
        <div className="font-display text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-violet-300">
          {overlay.level}
        </div>
        <div className="mt-2 text-sm text-slate-300">
          +{overlay.rewards.coins} coins · +{overlay.rewards.hints} hint
        </div>
        <Btn className="mt-5 w-full" onClick={() => { sfx.win(); haptic(20); setOverlay(null); }}>
          Continue
        </Btn>
      </div>
    </div>
  );
}

export function WorldCompleteOverlay() {
  const { overlay, setOverlay, setView, setTab, worldProgress } = useGame();
  if (overlay?.type !== "worldComplete") return null;
  const w = WORLDS.find((x) => x.id === overlay.world);
  if (!w) return null;
  const p = worldProgress(w.id);
  return (
    <div className="modal-back absolute inset-0 z-[55] grid place-items-center p-6">
      <div className="modal-panel w-full max-w-sm overflow-hidden rounded-[28px]">
        <img src={w.image} alt="" className="h-28 w-full object-cover" />
        <div className="p-5 text-center">
          <div className="text-[11px] tracking-[0.3em] text-amber-300">WORLD COMPLETE</div>
          <div className="font-display text-2xl font-extrabold">{w.name}</div>
          <div className="mt-1 text-sm text-slate-400">
            {p.done}/{p.total} levels · {p.stars} stars
          </div>
          <div className="mt-3 text-amber-300 font-bold">+200 coins · New world unlocked</div>
          <div className="mt-5 flex flex-col gap-2">
            <Btn onClick={() => { setOverlay(null); setView({ type: "main" }); setTab("journey"); }}>Continue</Btn>
            <Btn variant="ghost" onClick={() => { setOverlay(null); setView({ type: "levels", world: w.id }); }}>
              Journey
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NameEdit() {
  const { save, rename, setOverlay } = useGame();
  const [v, setV] = useState(save.playerName);
  return (
    <div className="modal-back absolute inset-0 z-50 grid place-items-center p-6">
      <div className="modal-panel w-full max-w-sm rounded-[28px] p-5">
        <h3 className="font-display text-xl font-extrabold">Player Name</h3>
        <input
          value={v}
          maxLength={16}
          onChange={(e) => setV(e.target.value)}
          className="mt-3 w-full rounded-2xl bg-black/30 px-3 py-3 outline-none ring-1 ring-white/10"
        />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Btn variant="ghost" onClick={() => setOverlay(null)}>
            Cancel
          </Btn>
          <Btn
            onClick={() => {
              rename(v);
              setOverlay(null);
            }}
          >
            Save
          </Btn>
        </div>
      </div>
    </div>
  );
}

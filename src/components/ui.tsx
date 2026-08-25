import { useEffect, useState, type ReactNode } from "react";
import { Ico } from "./icons";
import { useGame } from "../game/store";
import { haptic, sfx } from "../game/audio";
import { cn } from "../utils/cn";
import { todayStr, type Tab } from "../game/types";

export function Atmosphere({ skin }: { skin?: string }) {
  const overlay =
    skin === "bg-aurora"
      ? "from-emerald-500/20 via-indigo-900/20 to-fuchsia-700/20"
      : skin === "bg-nebula"
        ? "from-fuchsia-600/20 via-indigo-800/25 to-cyan-500/10"
        : skin === "bg-ember"
          ? "from-orange-500/20 via-rose-900/20 to-amber-600/10"
          : skin === "bg-ocean"
            ? "from-cyan-400/18 via-blue-900/25 to-teal-500/12"
            : "from-indigo-500/10 via-transparent to-fuchsia-500/10";
  return (
    <div className="al-bg pointer-events-none absolute inset-0 overflow-hidden">
      <div className={cn("absolute inset-0 bg-gradient-to-br", overlay)} />
      <div className="orb left-[-40px] top-[80px] h-44 w-44 bg-indigo-500/40" />
      <div className="orb right-[-30px] top-[220px] h-36 w-36 bg-fuchsia-500/30" style={{ animationDelay: "1.6s" }} />
      <div className="orb bottom-[80px] left-[30%] h-28 w-28 bg-cyan-400/20" style={{ animationDelay: "3s" }} />
    </div>
  );
}

export function LogoMark({ size = 72 }: { size?: number }) {
  return (
    <div
      className="relative grid place-items-center"
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 rounded-[22%] bg-gradient-to-br from-indigo-400 via-indigo-600 to-violet-800 shadow-[0_12px_30px_rgba(79,70,229,0.45)]" />
      <div className="absolute inset-[7%] rounded-[20%] bg-gradient-to-br from-white/20 to-transparent" />
      <svg viewBox="0 0 64 64" width={size * 0.62} height={size * 0.62} className="relative">
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e0f2fe" />
            <stop offset="0.5" stopColor="#67e8f9" />
            <stop offset="1" stopColor="#818cf8" />
          </linearGradient>
        </defs>
        <path
          d="M14 36 L32 12 L50 36 L40 36 L40 50 L24 50 L24 36 Z"
          fill="url(#ag)"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="1.4"
        />
      </svg>
    </div>
  );
}

export function Btn({
  children,
  className,
  variant = "primary",
  onClick,
  disabled,
  large,
}: {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "play" | "gold" | "ghost" | "danger";
  onClick?: () => void;
  disabled?: boolean;
  large?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      onClick={() => {
        sfx.tap();
        haptic(8);
        onClick?.();
      }}
      className={cn(
        "btn",
        variant === "primary" && "btn-primary",
        variant === "play" && "btn-play",
        variant === "gold" && "btn-gold",
        variant === "ghost" && "btn-ghost",
        variant === "danger" && "btn-danger",
        large ? "h-14 px-6 text-lg" : "h-11 px-4 text-[15px]",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function TopHud({ onSettings, onShop, showLives }: { onSettings: () => void; onShop: (f?: "coins" | "gems") => void; showLives?: boolean }) {
  const { save, setTab } = useGame();
  return (
    <div className="flex items-center justify-between px-4 pt-[max(12px,var(--safe-top))]">
      <button
        onClick={() => {
          sfx.click();
          setTab("profile");
        }}
        className="flex items-center gap-2 rounded-full bg-white/5 py-1 pl-1 pr-3 ring-1 ring-white/10"
      >
        <Avatar size={32} />
        <div className="text-left">
          <div className="text-[11px] leading-none text-slate-400">Lv {save.playerLevel}</div>
          <div className="max-w-[88px] truncate text-xs font-semibold">{save.playerName}</div>
        </div>
      </button>
      <div className="flex items-center gap-2">
        {showLives && (
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i} className={i < save.lives ? "text-rose-400" : "text-slate-700"}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </span>
            ))}
          </div>
        )}
        <button className="hud-pill" onClick={() => onShop("coins")}>
          <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-400/20 text-amber-300">
            <Ico.coin size={14} />
          </span>
          <span className="text-sm font-bold tabular-nums">{save.coins}</span>
          <Ico.plus size={14} className="text-slate-400" />
        </button>
        <button className="hud-pill" onClick={() => onShop("gems")}>
          <span className="grid h-6 w-6 place-items-center rounded-full bg-cyan-400/20 text-cyan-300">
            <Ico.gem size={14} />
          </span>
          <span className="text-sm font-bold tabular-nums">{save.gems}</span>
        </button>
        <button
          onClick={onSettings}
          className="grid h-10 w-10 place-items-center rounded-full bg-white/5 ring-1 ring-white/10"
        >
          <Ico.cog size={18} />
        </button>
      </div>
    </div>
  );
}

export function Avatar({ size = 64 }: { size?: number }) {
  return (
    <div
      className="relative overflow-hidden rounded-full ring-2 ring-indigo-300/40"
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-300 via-indigo-500 to-violet-800" />
      <svg viewBox="0 0 80 80" width={size} height={size} className="relative">
        <circle cx="40" cy="32" r="12" fill="#fde68a" />
        <path d="M22 70c2-16 10-24 18-24s16 8 18 24" fill="#312e81" />
        <path d="M26 30c4-14 28-14 30 2-8-6-22-6-30-2z" fill="#1e1b4b" />
        <path d="M28 30c8-4 20-4 26 1" stroke="#67e8f9" strokeWidth="1.4" fill="none" />
      </svg>
    </div>
  );
}

export function BottomNav() {
  const { tab, setTab, save } = useGame();
  const items: { id: Tab; label: string; icon: typeof Ico.home; dot?: boolean }[] = [
    { id: "home", label: "Home", icon: Ico.home },
    { id: "journey", label: "Journey", icon: Ico.map },
    { id: "skins", label: "Skins", icon: Ico.brush, dot: save.seenNew.skins },
    { id: "rewards", label: "Rewards", icon: Ico.gift, dot: save.giftClaimedOn !== todayStr() },
    { id: "profile", label: "Profile", icon: Ico.user },
  ];
  return (
    <div className="absolute inset-x-3 bottom-[max(66px,calc(var(--safe-bot)+66px))] z-30">
      <div className="nav-dock grid grid-cols-5 rounded-[22px] px-1 py-1.5">
        {items.map((it) => {
          const on = tab === it.id;
          return (
            <button
              key={it.id}
              onClick={() => {
                sfx.click();
                setTab(it.id);
              }}
              className={cn("nav-item relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5", on && "active bg-white/8")}
            >
              <span className={cn("nav-ico", on ? "text-indigo-300" : "text-slate-400")}>
                <it.icon size={20} />
              </span>
              <span className={cn("text-[10px] font-semibold", on ? "text-white" : "text-slate-500")}>{it.label}</span>
              {it.dot && <span className="absolute right-3 top-1 h-1.5 w-1.5 rounded-full bg-rose-400" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StarsRow({ n, size = 22, animate }: { n: number; size?: number; animate?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn(i <= n ? "text-amber-300 star" : "text-slate-600")}
          style={animate && i <= n ? { animationDelay: `${i * 0.16}s` } : undefined}
        >
          {i <= n ? <Ico.star size={size} /> : <Ico.starEmpty size={size} />}
        </span>
      ))}
    </div>
  );
}

export function Modal({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return (
    <div className="modal-back absolute inset-0 z-50 grid place-items-end p-4 sm:place-items-center" onClick={onClose}>
      <div className="modal-panel w-full max-w-[400px] rounded-[28px] p-5" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function Toast({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[max(18px,var(--safe-top))] z-[60] flex justify-center px-6">
      <div className="pop-in rounded-full bg-indigo-500/90 px-4 py-2 text-sm font-semibold shadow-lg shadow-indigo-900/40 ring-1 ring-white/20">
        {text}
      </div>
    </div>
  );
}

export function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(value);
  useEffect(() => {
    const from = n;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 420);
      setN(Math.round(from + (value - from) * p));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span className="tabular-nums">{n}</span>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-2 flex items-end justify-between px-1">
      <h3 className="font-display text-sm font-bold tracking-wide text-slate-300 uppercase">{children}</h3>
      {right}
    </div>
  );
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  const p = max <= 0 ? 0 : Math.min(100, (value / max) * 100);
  return (
    <div className="bar">
      <i style={{ width: `${p}%` }} />
    </div>
  );
}

export function ArrowGlyph({
  dir,
  skin,
  size = 28,
}: {
  dir: "up" | "down" | "left" | "right";
  skin?: string;
  size?: number;
}) {
  const rot = { up: 0, right: 90, down: 180, left: 270 }[dir];
  const fill =
    skin === "arrow-crystal"
      ? "url(#skCrystal)"
      : skin === "arrow-ember"
        ? "url(#skEmber)"
        : skin === "arrow-shadow"
          ? "url(#skShadow)"
          : skin === "arrow-neon"
            ? "url(#skNeon)"
            : skin === "arrow-gold"
              ? "url(#skGold)"
              : skin === "arrow-aurora"
                ? "url(#skAurora)"
                : "url(#skClassic)";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ transform: `rotate(${rot}deg)` }}>
      <defs>
        <linearGradient id="skClassic" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0f2fe" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id="skCrystal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#67e8f9" />
        </linearGradient>
        <linearGradient id="skEmber" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fed7aa" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id="skShadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset="1" stopColor="#1e1b4b" />
        </linearGradient>
        <linearGradient id="skNeon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0abfc" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="skGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fef3c7" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="skAurora" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#86efac" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <path d="M32 8 L52 36 H40 V54 H24 V36 H12 Z" fill={fill} stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
    </svg>
  );
}

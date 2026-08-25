import { createContext, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import { ACHIEVEMENTS, DEFAULT_OWNED, MILESTONES, SKINS, TOTAL_CAMPAIGN, WORLDS } from "./content";
import { setAudioFlags, unlockAudio } from "./audio";
import { initializeAdSdk, loadRewardedAd } from "./ads";
import {
  Overlay,
  PlayMode,
  SaveData,
  SkinCat,
  Tab,
  View,
  rankForLevel,
  todayStr,
  xpForLevel,
} from "./types";

const SAVE_KEY = "arrow-logic-save-v1";

export interface RunResult {
  mode: PlayMode;
  world?: number;
  level?: number;
  moves: number;
  mistakes: number;
  hintsUsed: number;
  stars: number;
  coins: number;
  xp: number;
  gems: number;
  firstClear: boolean;
  improved: boolean;
  timeMs: number;
  score?: number;
  combo?: number;
}

export interface GameState {
  save: SaveData;
  tab: Tab;
  view: View;
  overlay: Overlay | null;
  toast: string | null;
  result: RunResult | null;
  pendingAction: string | null;
}

function blankAch() {
  const a: SaveData["achievements"] = {};
  for (const d of ACHIEVEMENTS) a[d.id] = { progress: 0, unlocked: false, claimed: false };
  return a;
}

export function defaultSave(): SaveData {
  return {
    coins: 250,
    gems: 8,
    xp: 0,
    playerLevel: 1,
    playerName: "Pathfinder",
    levels: {},
    currentWorld: 1,
    currentLevel: 1,
    ownedSkins: [...DEFAULT_OWNED],
    equipped: { arrows: "arrow-classic", boards: "board-midnight", backgrounds: "bg-void", effects: "fx-none" },
    achievements: blankAch(),
    dailyDate: todayStr(),
    dailyCompleted: false,
    dailyClaimed: false,
    dailyStars: 0,
    dailyMoves: 0,
    dailyStreak: 0,
    lastDailyWin: "",
    giftDay: 1,
    giftClaimedOn: "",
    lastLogin: todayStr(),
    hints: 3,
    lives: 3,
    doubledCoins: {},
    stats: {
      completed: 0,
      totalStars: 0,
      totalMoves: 0,
      launches: 0,
      blocked: 0,
      perfects: 0,
      rushBest: 0,
      rushBestCombo: 0,
      endlessBest: 0,
      hardcoreBest: 0,
      dailyWins: 0,
      playTime: 0,
    },
    claimedMilestones: [],
    seenNew: { skins: false, rewards: true },
    settings: { sfx: true, music: true, haptics: true, reducedFx: false, reducedMotion: false },
    rushScores: [],
    endlessScores: [],
  };
}

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    const parsed = { ...defaultSave(), ...JSON.parse(raw) } as SaveData;
    parsed.achievements = { ...blankAch(), ...parsed.achievements };
    parsed.settings = { ...defaultSave().settings, ...parsed.settings };
    parsed.stats = { ...defaultSave().stats, ...parsed.stats };
    parsed.equipped = { ...defaultSave().equipped, ...parsed.equipped };
    parsed.lives = parsed.lives ?? 3;
    parsed.doubledCoins = parsed.doubledCoins ?? {};
    const t = todayStr();
    if (parsed.dailyDate !== t) {
      parsed.dailyDate = t;
      parsed.dailyCompleted = false;
      parsed.dailyClaimed = false;
      parsed.dailyStars = 0;
      parsed.dailyMoves = 0;
    }
    if (parsed.lastLogin !== t) {
      const prev = new Date(parsed.lastLogin);
      const now = new Date(t);
      const diff = Math.round((now.getTime() - prev.getTime()) / 86400000);
      if (parsed.giftClaimedOn === parsed.lastLogin && diff === 1) {
        /* streak continues after claim */
      } else if (diff > 1) {
        parsed.giftDay = 1;
      }
      parsed.lastLogin = t;
      parsed.seenNew.rewards = parsed.giftClaimedOn !== t;
    }
    return parsed;
  } catch {
    return defaultSave();
  }
}

function persist(s: SaveData) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

type Action =
  | { type: "setTab"; tab: Tab }
  | { type: "setView"; view: View }
  | { type: "setOverlay"; overlay: Overlay | null }
  | { type: "toast"; text: string | null }
  | { type: "patch"; fn: (s: SaveData) => SaveData }
  | { type: "result"; result: RunResult | null }
  | { type: "pending"; action: string | null }
  | { type: "hydrate"; save: SaveData };

function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "setTab":
      return { ...state, tab: action.tab, view: { type: "main" }, overlay: null };
    case "setView":
      return { ...state, view: action.view };
    case "setOverlay":
      return { ...state, overlay: action.overlay };
    case "toast":
      return { ...state, toast: action.text };
    case "result":
      return { ...state, result: action.result };
    case "pending":
      return { ...state, pendingAction: action.action };
    case "hydrate":
      return { ...state, save: action.save };
    case "patch": {
      const save = action.fn(state.save);
      persist(save);
      return { ...state, save };
    }
    default:
      return state;
  }
}

function applyXp(save: SaveData, amount: number) {
  save.xp += amount;
  let gained = 0;
  while (save.xp >= xpForLevel(save.playerLevel)) {
    save.xp -= xpForLevel(save.playerLevel);
    save.playerLevel += 1;
    gained += 1;
    save.coins += 80;
    save.hints += 1;
  }
  return gained;
}

function bumpAch(save: SaveData, id: string, value: number, absolute = true) {
  const a = save.achievements[id];
  if (!a) return;
  a.progress = absolute ? Math.max(a.progress, value) : a.progress + value;
  const def = ACHIEVEMENTS.find((d) => d.id === id);
  if (def && a.progress >= def.target && !a.unlocked) {
    a.unlocked = true;
    save.seenNew.rewards = true;
  }
}

function refreshAchs(save: SaveData) {
  bumpAch(save, "first", save.stats.completed);
  bumpAch(save, "ten", save.stats.completed);
  bumpAch(save, "fifty", save.stats.completed);
  bumpAch(save, "hundred", save.stats.completed);
  bumpAch(save, "twofifty", save.stats.completed);
  bumpAch(save, "perfects", save.stats.perfects);
  bumpAch(save, "stars100", save.stats.totalStars);
  bumpAch(save, "stars300", save.stats.totalStars);
  bumpAch(save, "clean", save.stats.perfects);
  bumpAch(save, "daily3", save.stats.dailyWins);
  bumpAch(save, "daily7", save.dailyStreak);
  bumpAch(save, "rush500", save.stats.rushBest);
  bumpAch(save, "rush1500", save.stats.rushBest);
  bumpAch(save, "endless8", save.stats.endlessBest);
  bumpAch(save, "hard5", save.stats.hardcoreBest);
  bumpAch(save, "skins4", save.ownedSkins.length);
  bumpAch(save, "launches", save.stats.launches);
  const w1 = WORLDS[0];
  const done = Array.from({ length: w1.levels }, (_, i) => save.levels[`1-${i + 1}`]?.completed).filter(Boolean).length;
  if (done >= w1.levels) bumpAch(save, "world1", 1);
}

const Ctx = createContext<{
  state: GameState;
  tab: Tab;
  view: View;
  save: SaveData;
  overlay: Overlay | null;
  toast: string | null;
  result: RunResult | null;
  setTab: (t: Tab) => void;
  setView: (v: View) => void;
  setOverlay: (o: Overlay | null) => void;
  toastMsg: (t: string) => void;
  applyResult: (r: RunResult) => { levelUps: number };
  claimAchievement: (id: string) => void;
  claimGift: () => void;
  claimMilestone: (id: string) => void;
  buySkin: (id: string) => boolean;
  equipSkin: (id: string) => void;
  setSetting: <K extends keyof SaveData["settings"]>(k: K, v: SaveData["settings"][K]) => void;
  rename: (name: string) => void;
  spendHint: () => boolean;
  addHints: (n: number) => void;
  buyPack: (kind: "hints" | "coins" | "gems", pay: "coins" | "gems") => boolean;
  worldUnlocked: (id: number) => boolean;
  worldProgress: (id: number) => { done: number; stars: number; total: number };
  continueTarget: () => { world: number; level: number };
  campaignDone: () => number;
  resetProgress: () => void;
  loseLife: () => number;
  refillLives: () => void;
  claim2xCoins: (key: string) => void;
  is2xClaimed: (key: string) => boolean;
  add2xBonus: (bonus: number) => void;
  claimGemsFromAd: (amount: number) => void;
  claimHintsFromAd: (amount: number) => void;
  lastAdReward: { text: string; coins: number; gems: number; hints: number } | null;
  clearLastAdReward: () => void;
} | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduce, undefined, () => ({
    save: loadSave(),
    tab: "home" as Tab,
    view: { type: "splash" } as View,
    overlay: null,
    toast: null,
    result: null,
    pendingAction: null,
  }));
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    setAudioFlags(state.save.settings.sfx, state.save.settings.music);
  }, [state.save.settings.sfx, state.save.settings.music]);

  const lastAdReward = useRef<{ text: string; coins: number; gems: number; hints: number } | null>(null);

  const api = useMemo(() => {
    const toastMsg = (text: string) => {
      dispatch({ type: "toast", text });
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => dispatch({ type: "toast", text: null }), 2200);
    };

    const worldProgress = (id: number) => {
      const w = WORLDS.find((x) => x.id === id)!;
      let done = 0;
      let stars = 0;
      for (let i = 1; i <= w.levels; i++) {
        const rec = state.save.levels[`${id}-${i}`];
        if (rec?.completed) done++;
        stars += rec?.stars ?? 0;
      }
      return { done, stars, total: w.levels };
    };

    const worldUnlocked = (id: number) => {
      if (id <= 1) return true;
      const prev = WORLDS.find((w) => w.id === id - 1);
      if (!prev) return false;
      return worldProgress(prev.id).done >= prev.unlockNeed || worldProgress(prev.id).done >= Math.ceil(prev.levels * 0.55);
    };

    const campaignDone = () => WORLDS.reduce((s, w) => s + worldProgress(w.id).done, 0);

    const continueTarget = () => {
      for (const w of WORLDS) {
        if (!worldUnlocked(w.id)) break;
        for (let i = 1; i <= w.levels; i++) {
          if (!state.save.levels[`${w.id}-${i}`]?.completed) return { world: w.id, level: i };
        }
      }
      return { world: state.save.currentWorld, level: state.save.currentLevel };
    };

    return {
      state,
      tab: state.tab,
      view: state.view,
      save: state.save,
      overlay: state.overlay,
      toast: state.toast,
      result: state.result,
      setTab: (tab: Tab) => dispatch({ type: "setTab", tab }),
      setView: (view: View) => dispatch({ type: "setView", view }),
      setOverlay: (overlay: Overlay | null) => dispatch({ type: "setOverlay", overlay }),
      toastMsg,
      applyResult: (r: RunResult) => {
        let levelUps = 0;
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            const skipPay = r.mode === "daily" && s.dailyClaimed;
            if (!skipPay) {
              s.coins += r.coins;
              s.gems += r.gems;
            }
            s.stats.totalMoves += r.moves;
            s.stats.launches += r.moves;
            s.stats.blocked += r.mistakes;
            s.stats.playTime += Math.round(r.timeMs / 1000);
            if (r.mode === "classic" && r.world && r.level) {
              const key = `${r.world}-${r.level}`;
              const prev = s.levels[key];
              const stars = Math.max(prev?.stars ?? 0, r.stars);
              s.levels[key] = {
                stars,
                bestMoves: prev ? Math.min(prev.bestMoves, r.moves) : r.moves,
                bestMistakes: prev ? Math.min(prev.bestMistakes, r.mistakes) : r.mistakes,
                completed: true,
                plays: (prev?.plays ?? 0) + 1,
              };
              if (r.firstClear) s.stats.completed += 1;
              const before = prev?.stars ?? 0;
              s.stats.totalStars += Math.max(0, stars - before);
              if (r.stars === 3 && r.mistakes === 0) s.stats.perfects += 1;
              s.lives = 3;
              s.currentWorld = r.world;
              s.currentLevel = r.level;
              const w = WORLDS.find((x) => x.id === r.world);
              if (w && r.level < w.levels && !s.levels[`${r.world}-${r.level + 1}`]?.completed) {
                s.currentLevel = r.level + 1;
              } else if (w && r.level >= w.levels) {
                if (r.firstClear) s.coins += 200;
                const nw = WORLDS.find((x) => x.id === r.world! + 1);
                if (nw) {
                  s.currentWorld = nw.id;
                  s.currentLevel = 1;
                }
              }
            }
            if (r.mode === "daily") {
              s.dailyCompleted = true;
              s.dailyStars = Math.max(s.dailyStars, r.stars);
              s.dailyMoves = s.dailyMoves ? Math.min(s.dailyMoves, r.moves) : r.moves;
              if (!s.dailyClaimed) {
                s.dailyClaimed = true;
                s.stats.dailyWins += 1;
                if (s.lastDailyWin) {
                  const prev = new Date(s.lastDailyWin);
                  const now = new Date(todayStr());
                  const diff = Math.round((now.getTime() - prev.getTime()) / 86400000);
                  s.dailyStreak = diff === 1 ? s.dailyStreak + 1 : 1;
                } else s.dailyStreak = Math.max(1, s.dailyStreak);
                s.lastDailyWin = todayStr();
              }
            }
            if (r.mode === "rush" && r.score != null) {
              s.stats.rushBest = Math.max(s.stats.rushBest, r.score);
              s.stats.rushBestCombo = Math.max(s.stats.rushBestCombo, r.combo ?? 0);
              s.rushScores = [r.score, ...s.rushScores].slice(0, 8);
            }
            if (r.mode === "endless" && r.score != null) {
              s.stats.endlessBest = Math.max(s.stats.endlessBest, r.score);
              s.endlessScores = [r.score, ...s.endlessScores].slice(0, 8);
            }
            if (r.mode === "hardcore" && r.score != null) {
              s.stats.hardcoreBest = Math.max(s.stats.hardcoreBest, r.score);
            }
            if (!skipPay) levelUps = applyXp(s, r.xp);
            refreshAchs(s);
            return s;
          },
        });
        dispatch({ type: "result", result: r });
        return { levelUps };
      },
      claimAchievement: (id: string) => {
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            const a = s.achievements[id];
            const d = ACHIEVEMENTS.find((x) => x.id === id);
            if (!a || !d || !a.unlocked || a.claimed) return s;
            a.claimed = true;
            s.coins += d.coins;
            s.gems += d.gems ?? 0;
            applyXp(s, d.xp);
            return s;
          },
        });
      },
      claimGift: () => {
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            const t = todayStr();
            if (s.giftClaimedOn === t) return s;
            const gift = [60, 80, 40, 120, 50, 160, 220];
            const gems = [0, 0, 0, 0, 4, 0, 8];
            const hints = [0, 0, 1, 0, 0, 1, 2];
            const i = Math.max(0, Math.min(6, s.giftDay - 1));
            s.coins += gift[i];
            s.gems += gems[i];
            s.hints += hints[i];
            s.giftClaimedOn = t;
            s.giftDay = s.giftDay >= 7 ? 1 : s.giftDay + 1;
            s.seenNew.rewards = false;
            return s;
          },
        });
      },
      claimMilestone: (id: string) => {
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            const m = MILESTONES.find((x) => x.id === id);
            if (!m || s.claimedMilestones.includes(id)) return s;
            const done = WORLDS.reduce((acc, w) => {
              let n = 0;
              for (let i = 1; i <= w.levels; i++) if (raw.levels[`${w.id}-${i}`]?.completed) n++;
              return acc + n;
            }, 0);
            if (done < m.need) return s;
            s.claimedMilestones.push(id);
            s.coins += m.coins;
            s.gems += m.gems;
            s.hints += m.hints;
            return s;
          },
        });
      },
      buySkin: (id: string) => {
        const item = SKINS.find((x) => x.id === id);
        if (!item) return false;
        if (state.save.ownedSkins.includes(id)) return false;
        if (item.coins && state.save.coins < item.coins) return false;
        if (item.gems && state.save.gems < item.gems) return false;
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            if (s.ownedSkins.includes(id)) return s;
            if (item.coins) {
              if (s.coins < item.coins) return s;
              s.coins -= item.coins;
            }
            if (item.gems) {
              if (s.gems < item.gems) return s;
              s.gems -= item.gems;
            }
            s.ownedSkins.push(id);
            refreshAchs(s);
            return s;
          },
        });
        return true;
      },
      equipSkin: (id: string) => {
        const item = SKINS.find((x) => x.id === id);
        if (!item || !state.save.ownedSkins.includes(id)) return;
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            s.equipped[item.cat as SkinCat] = id;
            return s;
          },
        });
      },
      setSetting: <K extends keyof SaveData["settings"]>(k: K, v: SaveData["settings"][K]) => {
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            s.settings = { ...s.settings, [k]: v };
            return s;
          },
        });
      },
      rename: (name: string) => {
        dispatch({
          type: "patch",
          fn: (raw) => ({ ...raw, playerName: name.slice(0, 16) || "Pathfinder" }),
        });
      },
      spendHint: () => {
        if (state.save.hints <= 0) return false;
        dispatch({ type: "patch", fn: (raw) => ({ ...raw, hints: Math.max(0, raw.hints - 1) }) });
        return true;
      },
      addHints: (n: number) => {
        dispatch({ type: "patch", fn: (raw) => ({ ...raw, hints: raw.hints + n }) });
      },
      buyPack: (kind: "hints" | "coins" | "gems", pay: "coins" | "gems") => {
        const prices: Record<string, { coins: number; gems: number; give: () => { hints?: number; coins?: number; gems?: number } }> = {
          hints: { coins: 120, gems: 3, give: () => ({ hints: 3 }) },
          coins: { coins: 0, gems: 5, give: () => ({ coins: 400 }) },
          gems: { coins: 0, gems: 0, give: () => ({ gems: 0 }) },
        };
        const p = prices[kind];
        if (pay === "coins" && (p.coins <= 0 || state.save.coins < p.coins)) return false;
        if (pay === "gems" && (p.gems <= 0 || state.save.gems < p.gems)) return false;
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            if (pay === "coins") s.coins -= p.coins;
            else s.gems -= p.gems;
            const g = p.give();
            if ("hints" in g) s.hints += g.hints as number;
            if ("coins" in g) s.coins += g.coins as number;
            return s;
          },
        });
        return true;
      },
      loseLife: () => {
        const remaining = Math.max(0, state.save.lives - 1);
        dispatch({
          type: "patch",
          fn: (raw) => ({ ...raw, lives: remaining }),
        });
        return remaining;
      },
      refillLives: () => {
        dispatch({
          type: "patch",
          fn: (raw) => ({ ...raw, lives: 3 }),
        });
      },
      claim2xCoins: (key: string) => {
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            if (s.doubledCoins[key]) return s;
            s.doubledCoins[key] = true;
            return s;
          },
        });
      },
      add2xBonus: (bonus: number) => {
        dispatch({
          type: "patch",
          fn: (raw) => {
            const s = structuredClone(raw);
            s.coins += bonus;
            return s;
          },
        });
      },
      is2xClaimed: (key: string) => {
        return state.save.doubledCoins[key] === true;
      },
      claimGemsFromAd: (amount: number) => {
        lastAdReward.current = { text: `+${amount} gems`, coins: 0, gems: amount, hints: 0 };
        dispatch({
          type: "patch",
          fn: (raw) => ({ ...raw, gems: raw.gems + amount }),
        });
      },
      claimHintsFromAd: (amount: number) => {
        lastAdReward.current = { text: `+${amount} hints`, coins: 0, gems: 0, hints: amount };
        dispatch({
          type: "patch",
          fn: (raw) => ({ ...raw, hints: raw.hints + amount }),
        });
      },
      lastAdReward: lastAdReward.current,
      clearLastAdReward: () => { lastAdReward.current = null; },
      worldUnlocked,
      worldProgress,
      continueTarget,
      campaignDone,
      resetProgress: () => {
        const fresh = defaultSave();
        persist(fresh);
        dispatch({ type: "hydrate", save: fresh });
      },
    };
  }, [state]);

  useEffect(() => {
    initializeAdSdk();
    loadRewardedAd();
  }, []);
  useEffect(() => {
    const boot = () => unlockAudio();
    window.addEventListener("pointerdown", boot, { once: true });
    return () => window.removeEventListener("pointerdown", boot);
  }, []);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useGame() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useGame");
  return v;
}

export function useLives() {
  const { save } = useGame();
  return save.lives;
}

export function useRank() {
  const { save } = useGame();
  return rankForLevel(save.playerLevel);
}

export { TOTAL_CAMPAIGN };

export type Dir = "up" | "down" | "left" | "right";
export type ArrowKind = "normal" | "rotate";
export type Tab = "home" | "journey" | "skins" | "rewards" | "profile";
export type PlayMode = "classic" | "daily" | "rush" | "hardcore" | "endless";
export type Rarity = "common" | "rare" | "epic" | "legend";
export type SkinCat = "arrows" | "boards" | "backgrounds" | "effects";

export interface Arrow {
  id: number;
  r: number;
  c: number;
  dir: Dir;
  kind: ArrowKind;
}

export interface LevelData {
  id: string;
  world: number;
  index: number;
  name?: string;
  rows: number;
  cols: number;
  arrows: Arrow[];
  blockers: { r: number; c: number }[];
  ice: { r: number; c: number }[];
  optimal: number;
  difficulty: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  mechanic?: string;
  tutorial?: string;
  milestone?: boolean;
}

export interface WorldDef {
  id: number;
  name: string;
  subtitle: string;
  theme: string;
  accent: string;
  image: string;
  levels: number;
  unlockNeed: number;
}

export interface LevelRecord {
  stars: number;
  bestMoves: number;
  bestMistakes: number;
  completed: boolean;
  plays: number;
}

export interface SkinItem {
  id: string;
  cat: SkinCat;
  name: string;
  rarity: Rarity;
  coins?: number;
  gems?: number;
  desc: string;
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  target: number;
  coins: number;
  gems?: number;
  xp: number;
}

export interface Settings {
  sfx: boolean;
  music: boolean;
  haptics: boolean;
  reducedFx: boolean;
  reducedMotion: boolean;
}

export interface SaveData {
  coins: number;
  gems: number;
  xp: number;
  playerLevel: number;
  playerName: string;
  levels: Record<string, LevelRecord>;
  currentWorld: number;
  currentLevel: number;
  ownedSkins: string[];
  equipped: Record<SkinCat, string>;
  achievements: Record<string, { progress: number; unlocked: boolean; claimed: boolean }>;
  dailyDate: string;
  dailyCompleted: boolean;
  dailyClaimed: boolean;
  dailyStars: number;
  dailyMoves: number;
  dailyStreak: number;
  lastDailyWin: string;
  giftDay: number;
  giftClaimedOn: string;
  lastLogin: string;
  hints: number;
  /** Journey lives (max 3). Refills on level complete or world change. */
  lives: number;
  /** Keyed by "world-level" — true when the player claimed the 2X coin bonus for that completion */
  doubledCoins: Record<string, boolean>;
  stats: {
    completed: number;
    totalStars: number;
    totalMoves: number;
    launches: number;
    blocked: number;
    perfects: number;
    rushBest: number;
    rushBestCombo: number;
    endlessBest: number;
    hardcoreBest: number;
    dailyWins: number;
    playTime: number;
  };
  claimedMilestones: string[];
  seenNew: { skins: boolean; rewards: boolean };
  settings: Settings;
  rushScores: number[];
  endlessScores: number[];
}

export type View =
  | { type: "splash" }
  | { type: "main" }
  | { type: "levels"; world: number }
  | {
      type: "play";
      mode: PlayMode;
      world?: number;
      level?: number;
    };

export type Overlay =
  | { type: "settings" }
  | { type: "pause" }
  | { type: "results" }
  | { type: "worldComplete"; world: number }
  | { type: "skinPreview"; id: string }
  | { type: "shop"; focus?: "coins" | "gems" }
  | { type: "confirm"; title: string; body: string; yes: string; danger?: boolean; action: string }
  | { type: "levelUp"; level: number; rewards: { coins: number; hints: number } }
  | { type: "chest"; title: string; coins: number; gems: number; hints: number }
  | { type: "dailyGift" }
  | { type: "achievements" }
  | { type: "nameEdit" }
  | { type: "toast"; text: string }
  | { type: "loss"; coins: number }
  | { type: "noLives" };

export const DIRS: Record<Dir, [number, number]> = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

export const DIR_LIST: Dir[] = ["up", "right", "down", "left"];

export function keyOf(r: number, c: number) {
  return `${r},${c}`;
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function xpForLevel(lv: number) {
  return 70 + lv * 50;
}

export function rankForLevel(lv: number) {
  if (lv >= 55) return "Grand Pathfinder";
  if (lv >= 40) return "Arrow Master";
  if (lv >= 28) return "Puzzle Master";
  if (lv >= 18) return "Strategist";
  if (lv >= 10) return "Pathfinder";
  if (lv >= 5) return "Explorer";
  return "Novice";
}

export function starsFromRun(mistakes: number, hintsUsed: number) {
  if (hintsUsed === 0 && mistakes === 0) return 3;
  if (hintsUsed === 0 && mistakes <= 2) return 3;
  if (hintsUsed <= 1 && mistakes <= 5) return 2;
  return 1;
}

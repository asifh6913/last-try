import { WORLDS } from "./content";
import { BoardState, cloneLevel, hashStr, mulberry32, pathCells, solve } from "./engine";
import { Arrow, DIR_LIST, Dir, LevelData, keyOf } from "./types";

interface GenCfg {
  rows: number;
  cols: number;
  arrows: number;
  blockers: number;
  ice: number;
  rotate: number;
  difficulty: LevelData["difficulty"];
}

function cfgFor(world: number, index: number): GenCfg {
  const t = index / Math.max(1, (WORLDS[world - 1]?.levels ?? 40) - 1);
  const lerp = (a: number, b: number) => Math.round(a + (b - a) * t);
  if (world === 1) {
    return {
      rows: index < 10 ? 4 : 5,
      cols: index < 10 ? 4 : 5,
      arrows: lerp(3, 7),
      blockers: index < 8 ? 0 : lerp(0, 2),
      ice: 0,
      rotate: 0,
      difficulty: index < 8 ? 1 : index < 22 ? 2 : 3,
    };
  }
  if (world === 2) {
    return { rows: 5, cols: 5, arrows: lerp(5, 9), blockers: lerp(0, 2), ice: 0, rotate: 0, difficulty: t < 0.5 ? 2 : 3 };
  }
  if (world === 3) {
    return { rows: 5, cols: 5, arrows: lerp(7, 11), blockers: lerp(1, 4), ice: lerp(0, 3), rotate: 0, difficulty: t < 0.4 ? 3 : 4 };
  }
  if (world === 4) {
    return { rows: 6, cols: 6, arrows: lerp(8, 13), blockers: lerp(2, 5), ice: lerp(0, 2), rotate: 0, difficulty: t < 0.3 ? 3 : 4 };
  }
  if (world === 5) {
    return { rows: 6, cols: 6, arrows: lerp(10, 14), blockers: lerp(3, 6), ice: lerp(1, 4), rotate: index > 30 ? 1 : 0, difficulty: t < 0.4 ? 4 : 5 };
  }
  if (world === 6) {
    return { rows: 7, cols: 7, arrows: lerp(11, 16), blockers: lerp(4, 7), ice: lerp(2, 5), rotate: lerp(0, 2), difficulty: t < 0.3 ? 5 : 6 };
  }
  if (world === 7) {
    return { rows: 7, cols: 7, arrows: lerp(12, 16), blockers: lerp(5, 8), ice: lerp(1, 3), rotate: lerp(1, 2), difficulty: 6 };
  }
  return { rows: 7, cols: 7, arrows: lerp(13, 16), blockers: lerp(6, 9), ice: lerp(2, 4), rotate: lerp(1, 3), difficulty: 7 };
}

function shuffle<T>(rng: () => number, arr: T[]) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function tryGenerate(seed: number, world: number, index: number): LevelData | null {
  const rng = mulberry32(seed);
  const cfg = cfgFor(world, index);
  const { rows, cols } = cfg;
  const occupied = new Set<string>();
  const blockers: { r: number; c: number }[] = [];
  const ice: { r: number; c: number }[] = [];

  let guard = 0;
  while (blockers.length < cfg.blockers && guard++ < 200) {
    const r = Math.floor(rng() * rows);
    const c = Math.floor(rng() * cols);
    const k = keyOf(r, c);
    if (occupied.has(k)) continue;
    occupied.add(k);
    blockers.push({ r, c });
  }
  guard = 0;
  while (ice.length < cfg.ice && guard++ < 200) {
    const r = Math.floor(rng() * rows);
    const c = Math.floor(rng() * cols);
    const k = keyOf(r, c);
    if (occupied.has(k)) continue;
    occupied.add(k);
    ice.push({ r, c });
  }

  const arrows: Arrow[] = [];
  const blockSet = new Set(blockers.map((b) => keyOf(b.r, b.c)));
  const iceSet = new Set(ice.map((b) => keyOf(b.r, b.c)));

  const proto = (list: Arrow[]): BoardState => ({
    rows,
    cols,
    arrows: list.map((a) => ({ ...a })),
    blockers: blockSet,
    ice: iceSet,
  });

  for (let i = 0; i < cfg.arrows; i++) {
    const cells: { r: number; c: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = keyOf(r, c);
        if (blockSet.has(k)) continue;
        if (arrows.some((a) => a.r === r && a.c === c)) continue;
        cells.push({ r, c });
      }
    }
    let placed: Arrow | null = null;
    for (const cell of shuffle(rng, cells)) {
      for (const dir of shuffle(rng, DIR_LIST)) {
        const candidate: Arrow = { id: i, r: cell.r, c: cell.c, dir, kind: "normal" };
        const st = proto([...arrows, candidate]);
        if (pathCells(st, candidate).clear) {
          placed = candidate;
          break;
        }
      }
      if (placed) break;
    }
    if (!placed) return null;
    arrows.push(placed);
  }

  const rotateN = Math.min(cfg.rotate, arrows.length);
  const picks = shuffle(rng, arrows.map((_, i) => i)).slice(0, rotateN);
  for (const i of picks) arrows[i].kind = "rotate";

  const level: LevelData = {
    id: `${world}-${index}`,
    world,
    index,
    rows,
    cols,
    arrows: arrows.map((a, i) => ({ ...a, id: i })),
    blockers,
    ice,
    optimal: arrows.length,
    difficulty: cfg.difficulty,
    milestone: index % 10 === 0,
    mechanic: rotateN ? "rotate" : ice.length ? "ice" : blockers.length ? "blocker" : undefined,
  };

  const sol = solve(cloneLevel(level), 50000);
  if (!sol) return null;
  level.optimal = sol.filter((s) => s > 0).length + sol.filter((s) => s < 0).length;
  return level;
}

const cache = new Map<string, LevelData>();

function handcrafted(world: number, index: number): LevelData | null {
  if (world !== 1) return null;
  const A = (id: number, r: number, c: number, dir: Dir, kind: Arrow["kind"] = "normal"): Arrow => ({
    id, r, c, dir, kind,
  });
  const base = {
    world: 1,
    blockers: [] as { r: number; c: number }[],
    ice: [] as { r: number; c: number }[],
    difficulty: 1 as const,
  };
  if (index === 1) {
    return {
      ...base,
      id: "1-1",
      index: 1,
      name: "The First Arrow",
      rows: 3,
      cols: 3,
      arrows: [A(0, 1, 1, "right")],
      optimal: 1,
      tutorial: "Tap an arrow when the path in its direction is empty. It flies off the board.",
    };
  }
  if (index === 2) {
    return {
      ...base,
      id: "1-2",
      index: 2,
      name: "One Blocks Another",
      rows: 3,
      cols: 3,
      arrows: [A(0, 1, 0, "right"), A(1, 1, 2, "right")],
      optimal: 2,
      tutorial: "The left arrow is blocked. Clear the right one first.",
    };
  }
  if (index === 3) {
    return {
      ...base,
      id: "1-3",
      index: 3,
      name: "Look Both Ways",
      rows: 4,
      cols: 4,
      arrows: [A(0, 0, 1, "down"), A(1, 3, 1, "right"), A(2, 1, 3, "left")],
      optimal: 3,
      tutorial: "Scan every path. Only a clear shot leaves the board.",
    };
  }
  if (index === 4) {
    return {
      ...base,
      id: "1-4",
      index: 4,
      name: "The Cross",
      rows: 4,
      cols: 4,
      arrows: [A(0, 0, 0, "down"), A(1, 2, 0, "right"), A(2, 2, 3, "down")],
      optimal: 3,
      tutorial: "A blocked tap never counts as a move. Think, then fire.",
    };
  }
  if (index === 5) {
    return {
      ...base,
      id: "1-5",
      index: 5,
      name: "Stone in the Road",
      rows: 4,
      cols: 4,
      arrows: [A(0, 0, 0, "down"), A(1, 1, 3, "down"), A(2, 3, 3, "left")],
      blockers: [{ r: 0, c: 2 }],
      optimal: 3,
      mechanic: "blocker",
      tutorial: "Dark stones never move. Find another way around.",
    };
  }
  if (index === 6) {
    return {
      ...base,
      id: "1-6",
      index: 6,
      name: "Three in Line",
      rows: 4,
      cols: 4,
      arrows: [A(0, 2, 0, "right"), A(1, 2, 1, "right"), A(2, 2, 3, "up")],
      optimal: 3,
    };
  }
  if (index === 7) {
    return {
      ...base,
      id: "1-7",
      index: 7,
      name: "Corner Dance",
      rows: 4,
      cols: 4,
      arrows: [A(0, 0, 0, "right"), A(1, 0, 3, "right"), A(2, 3, 3, "left"), A(3, 3, 0, "up")],
      optimal: 4,
    };
  }
  if (index === 8) {
    return {
      ...base,
      id: "1-8",
      index: 8,
      name: "Ice is Open",
      rows: 4,
      cols: 4,
      arrows: [A(0, 1, 0, "right"), A(1, 1, 3, "down")],
      ice: [{ r: 1, c: 1 }, { r: 1, c: 2 }],
      blockers: [{ r: 0, c: 2 }],
      mechanic: "ice",
      tutorial: "Ice tiles are walkable. Arrows fly straight across them.",
      optimal: 2,
    };
  }
  return null;
}

export function getLevel(world: number, index: number): LevelData {
  const id = `${world}-${index}`;
  const hit = cache.get(id);
  if (hit) return hit;
  const crafted = handcrafted(world, index);
  if (crafted) {
    cache.set(id, crafted);
    return crafted;
  }
  let level: LevelData | null = null;
  for (let n = 0; n < 18; n++) {
    level = tryGenerate(hashStr(`al-${world}-${index}-${n}`), world, index);
    if (level) break;
  }
  if (!level) {
    level = {
      id,
      world,
      index,
      rows: 4,
      cols: 4,
      arrows: [
        { id: 0, r: 0, c: 1, dir: "down", kind: "normal" },
        { id: 1, r: 3, c: 1, dir: "right", kind: "normal" },
        { id: 2, r: 3, c: 3, dir: "up", kind: "normal" },
      ],
      blockers: [],
      ice: [],
      optimal: 3,
      difficulty: 2,
    };
  }
  cache.set(id, level);
  return level;
}

export function getDailyLevel(date: string): LevelData {
  const id = `daily-${date}`;
  const hit = cache.get(id);
  if (hit) return hit;
  let level: LevelData | null = null;
  for (let n = 0; n < 20; n++) {
    level = tryGenerate(hashStr(`daily-${date}-${n}`), 4, 20 + (n % 10));
    if (level) break;
  }
  if (!level) level = getLevel(3, 12);
  const daily: LevelData = { ...level, id, world: 0, index: 0, name: "Daily Challenge", difficulty: 4 };
  cache.set(id, daily);
  return daily;
}

export function getModeLevel(mode: "rush" | "hardcore" | "endless", n: number, extra = 0): LevelData {
  const world = mode === "rush" ? (n < 4 ? 2 : n < 8 ? 3 : 4) : mode === "endless" ? Math.min(8, 2 + Math.floor(n / 3)) : Math.min(8, 4 + Math.floor(n / 2));
  const index = 8 + ((n * 7 + extra) % 40);
  const lv = getLevel(world, Math.max(1, index));
  return { ...lv, id: `${mode}-${n}-${extra}`, name: mode.toUpperCase() };
}

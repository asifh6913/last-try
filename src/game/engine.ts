import { Arrow, DIR_LIST, DIRS, Dir, LevelData, keyOf } from "./types";

export interface BoardState {
  rows: number;
  cols: number;
  arrows: Arrow[];
  blockers: Set<string>;
  ice: Set<string>;
}

export function cloneLevel(level: LevelData): BoardState {
  return {
    rows: level.rows,
    cols: level.cols,
    arrows: level.arrows.map((a) => ({ ...a })),
    blockers: new Set(level.blockers.map((b) => keyOf(b.r, b.c))),
    ice: new Set(level.ice.map((b) => keyOf(b.r, b.c))),
  };
}

export function arrowAt(state: BoardState, r: number, c: number) {
  return state.arrows.find((a) => a.r === r && a.c === c);
}

export function inBounds(state: Pick<BoardState, "rows" | "cols">, r: number, c: number) {
  return r >= 0 && c >= 0 && r < state.rows && c < state.cols;
}

export function pathCells(state: BoardState, arrow: Arrow) {
  const [dr, dc] = DIRS[arrow.dir];
  const cells: { r: number; c: number; hit?: "arrow" | "blocker" }[] = [];
  let r = arrow.r + dr;
  let c = arrow.c + dc;
  while (inBounds(state, r, c)) {
    const k = keyOf(r, c);
    if (state.blockers.has(k)) {
      cells.push({ r, c, hit: "blocker" });
      return { clear: false, cells };
    }
    if (arrowAt(state, r, c)) {
      cells.push({ r, c, hit: "arrow" });
      return { clear: false, cells };
    }
    cells.push({ r, c });
    r += dr;
    c += dc;
  }
  return { clear: true, cells };
}

export function canExit(state: BoardState, arrow: Arrow) {
  return pathCells(state, arrow).clear;
}

export function validMoves(state: BoardState) {
  return state.arrows.filter((a) => canExit(state, a));
}

export function launch(state: BoardState, id: number): BoardState {
  return { ...state, arrows: state.arrows.filter((a) => a.id !== id) };
}

export function rotateArrow(state: BoardState, id: number): BoardState {
  return {
    ...state,
    arrows: state.arrows.map((a) => {
      if (a.id !== id) return a;
      const i = DIR_LIST.indexOf(a.dir);
      return { ...a, dir: DIR_LIST[(i + 1) % 4] };
    }),
  };
}

function pack(state: BoardState) {
  return state.arrows
    .map((a) => `${a.id}:${a.r},${a.c},${a.dir}`)
    .sort()
    .join("|");
}

export function solve(state: BoardState, limit = 80000): number[] | null {
  if (state.arrows.length === 0) return [];
  const start = pack(state);
  const q: { s: BoardState; path: number[] }[] = [{ s: state, path: [] }];
  const seen = new Set<string>([start]);
  let steps = 0;
  while (q.length && steps < limit) {
    const cur = q.shift()!;
    steps++;
    const moves = validMoves(cur.s);
    if (moves.length === 0) {
      const rot = cur.s.arrows.filter((a) => a.kind === "rotate");
      for (const a of rot) {
        const ns = rotateArrow(cur.s, a.id);
        const k = pack(ns);
        if (seen.has(k)) continue;
        seen.add(k);
        q.push({ s: ns, path: [...cur.path, -a.id] });
      }
      continue;
    }
    for (const a of moves) {
      const ns = launch(cur.s, a.id);
      if (ns.arrows.length === 0) return [...cur.path, a.id];
      const k = pack(ns);
      if (seen.has(k)) continue;
      seen.add(k);
      q.push({ s: ns, path: [...cur.path, a.id] });
    }
  }
  return null;
}

export function hintId(state: BoardState) {
  const sol = solve(state);
  if (!sol || sol.length === 0) {
    const v = validMoves(state);
    return v[0]?.id ?? null;
  }
  const step = sol[0];
  return Math.abs(step);
}

export function launchDelta(dir: Dir, span: number) {
  const px = span * 1.15;
  if (dir === "up") return { x: 0, y: -px };
  if (dir === "down") return { x: 0, y: px };
  if (dir === "left") return { x: -px, y: 0 };
  return { x: px, y: 0 };
}

export function mulberry32(a: number) {
  return function rand() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

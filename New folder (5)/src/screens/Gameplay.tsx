import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ico } from "../components/icons";
import { ArrowGlyph, Btn } from "../components/ui";
import { DIFF_LABEL, WORLDS } from "../game/content";
import {
  BoardState,
  arrowAt,
  canExit,
  cloneLevel,
  hintId as solveHint,
  launch,
  launchDelta,
  pathCells,
  rotateArrow,
} from "../game/engine";
import { getDailyLevel, getLevel, getModeLevel } from "../game/generator";
import { haptic, sfx } from "../game/audio";
import { RunResult, useGame } from "../game/store";
import { LevelData, PlayMode, starsFromRun, todayStr } from "../game/types";
import { cn } from "../utils/cn";
import { isRewardedReady, isRewardedShowing, loadRewardedAd, showRewardedAd } from "../game/ads";

interface Spark {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

function loadPuzzle(mode: PlayMode, world?: number, level?: number, seq = 0): LevelData {
  if (mode === "daily") return getDailyLevel(todayStr());
  if (mode === "rush") return getModeLevel("rush", seq);
  if (mode === "hardcore") return getModeLevel("hardcore", seq);
  if (mode === "endless") return getModeLevel("endless", seq);
  return getLevel(world ?? 1, level ?? 1);
}

export function Gameplay() {
  const game = useGame();
  const { view, save, setView, setOverlay, applyResult, spendHint, setTab, claim2xCoins, is2xClaimed, add2xBonus, refillLives, toastMsg } = game;
  const play = view.type === "play" ? view : null;
  const mode: PlayMode = play?.mode ?? "classic";
  const [seq, setSeq] = useState(0);
  const [level, setLevel] = useState<LevelData>(() => loadPuzzle(mode, play?.world, play?.level, 0));
  const [board, setBoard] = useState<BoardState>(() => cloneLevel(level));
  const [hist, setHist] = useState<BoardState[]>([]);
  const [moves, setMoves] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hint, setHint] = useState<number | null>(null);
  const [pathHi, setPathHi] = useState<{ r: number; c: number; ok: boolean }[]>([]);
  const [launching, setLaunching] = useState<number | null>(null);
  const [shakeId, setShakeId] = useState<number | null>(null);
  const [shakeScreen, setShakeScreen] = useState(false);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [runScore, setRunScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [timeLeft, setTimeLeft] = useState(mode === "rush" ? 60 : 0);
  const [lives, setLives] = useState(mode === "endless" ? 5 : mode === "hardcore" ? 1 : 99);
  const [undosLeft, setUndosLeft] = useState(mode === "hardcore" ? 2 : 99);
  const [busy, setBusy] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [started] = useState(() => performance.now());
  const ended = useRef(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const fx = save.equipped.effects;
  const arrowSkin = save.equipped.arrows;
  const boardSkin = save.equipped.boards;

  /** For classic mode: campaign lives shown in HUD */
  const [, setJourneyLives] = useState(() => save.lives);

  const resetBoard = useCallback((lv: LevelData) => {
    setLevel(lv);
    setBoard(cloneLevel(lv));
    setHist([]);
    setMoves(0);
    setMistakes(0);
    setHintsUsed(0);
    setHint(null);
    setPathHi([]);
    setLaunching(null);
    setSelected(null);
    setBusy(false);
    if (mode === "hardcore") setUndosLeft(2);
  }, [mode]);

  const resetForLevel = useCallback((lv: LevelData) => {
    resetBoard(lv);
    setCleared(0);
    setRunScore(0);
    setCombo(0);
    if (mode === "classic" || mode === "daily") {
      setLives(99);
    } else if (mode === "rush") {
      setTimeLeft(60);
    } else if (mode === "endless") {
      setLives(5);
    }
  }, [mode, resetBoard]);

  useEffect(() => {
    ended.current = false;
    setAdBusy(false);
    const lv = loadPuzzle(mode, play?.world, play?.level, 0);
    resetForLevel(lv);
    setSeq(0);
    setJourneyLives(save.lives);
    loadRewardedAd();
  }, [mode, play?.world, play?.level, resetForLevel, save.lives]);

  /* ─── timer (rush only) ─── */
  useEffect(() => {
    if (mode !== "rush" || ended.current) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          finishRun(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, seq]);

  /* ─── classic win ─── */
  const finishClassic = useCallback(
    (bMoves: number, bMistakes: number, bHints: number) => {
      if (ended.current) return;
      ended.current = true;
      const stars = starsFromRun(bMistakes, bHints);
      const key = `${level.world}-${level.index}`;
      const prev = save.levels[key];
      const firstClear = !prev?.completed;
      const coins = (firstClear ? 40 : 12) + stars * 18 + (bMistakes === 0 ? 15 : 0);
      const xp = (firstClear ? 22 : 8) + stars * 8;
      const gems = firstClear && level.milestone ? 1 : firstClear && stars === 3 && level.index % 15 === 0 ? 1 : 0;
      const result: RunResult = {
        mode: "classic",
        world: level.world,
        level: level.index,
        moves: bMoves,
        mistakes: bMistakes,
        hintsUsed: bHints,
        stars,
        coins,
        xp,
        gems,
        firstClear,
        improved: !prev || stars > prev.stars || bMistakes < prev.bestMistakes,
        timeMs: performance.now() - started,
      };
      const { levelUps } = applyResult(result);
      setTimeout(() => {
        const w = WORLDS.find((x) => x.id === level.world);
        const worldDone = w && level.index >= w.levels && firstClear;
        setOverlay({ type: "results" });
        if (worldDone) {
          setTimeout(() => setOverlay({ type: "worldComplete", world: level.world }), 80);
        }
        if (levelUps) {
          setTimeout(() => setOverlay({ type: "levelUp", level: save.playerLevel + levelUps, rewards: { coins: 80 * levelUps, hints: levelUps } }), 120);
        }
      }, 420);
    },
    [applyResult, level, save.levels, save.playerLevel, setOverlay, started],
  );

  /* ─── mode run end ─── */
  const finishRun = useCallback(
    (fromTimer = false) => {
      if (ended.current && !fromTimer) return;
      ended.current = true;
      const score =
        mode === "rush"
          ? runScore + Math.max(0, timeLeft) * 8 + combo * 20
          : cleared;
      const coins = 20 + cleared * 18 + Math.floor(score / 80);
      const xp = 12 + cleared * 10;
      const stars = cleared >= 8 ? 3 : cleared >= 4 ? 2 : cleared >= 1 ? 1 : 0;
      applyResult({
        mode,
        moves,
        mistakes,
        hintsUsed,
        stars,
        coins,
        xp,
        gems: cleared >= 6 ? 1 : 0,
        firstClear: true,
        improved: true,
        timeMs: performance.now() - started,
        score,
        combo,
      });
      setOverlay({ type: "results" });
    },
    [applyResult, cleared, combo, hintsUsed, mistakes, mode, moves, runScore, setOverlay, started, timeLeft],
  );

  /* ─── next puzzle in endless/rush/hardcore ─── */
  const nextModePuzzle = useCallback(() => {
    const n = seq + 1;
    setSeq(n);
    setCleared((c) => c + 1);
    if (mode === "rush") {
      setRunScore((s) => s + 120 + combo * 25);
      setCombo((c) => c + 1);
      setTimeLeft((t) => Math.min(75, t + 4));
    }
    if (mode === "hardcore" && n >= 5) {
      setTimeout(() => finishRun(), 200);
      return;
    }
    resetForLevel(loadPuzzle(mode, play?.world, play?.level, n));
  }, [combo, finishRun, mode, play?.level, play?.world, resetForLevel, seq]);

  /* ─── classic/daily board clear ─── */
  const onWinBoard = useCallback(
    (bMoves: number, bMistakes: number, bHints: number) => {
      sfx.win();
      haptic(30);
      if (mode === "classic") {
        finishClassic(bMoves, bMistakes, bHints);
        return;
      }
      if (mode === "daily") {
        if (ended.current) return;
        ended.current = true;
        const stars = starsFromRun(bMistakes, bHints);
        applyResult({
          mode: "daily",
          moves: bMoves,
          mistakes: bMistakes,
          hintsUsed: bHints,
          stars,
          coins: 80 + stars * 20,
          xp: 40 + stars * 10,
          gems: stars === 3 ? 2 : 0,
          firstClear: !save.dailyCompleted,
          improved: true,
          timeMs: performance.now() - started,
        });
        setTimeout(() => setOverlay({ type: "results" }), 400);
        return;
      }
      setTimeout(() => nextModePuzzle(), 380);
    },
    [applyResult, finishClassic, mode, nextModePuzzle, save.dailyCompleted, setOverlay, started],
  );

  /* ─── classic loss (out of campaign lives) ─── */
  const onClassicLoss = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    setOverlay({ type: "loss", coins: moves * 2 + 5 });
  }, [moves, setOverlay]);

  /* ─── fire arrow ─── */
  const fire = useCallback(
    (id: number) => {
      if (busy || launching != null || ended.current) return;
      const arrow = board.arrows.find((a) => a.id === id);
      if (!arrow) return;
      const path = pathCells(board, arrow);
      if (!path.clear) {
        sfx.blocked();
        if (save.settings.haptics) haptic(22);
        setShakeId(id);
        setShakeScreen(true);
        setPathHi(path.cells.map((c) => ({ r: c.r, c: c.c, ok: false })));
        setMistakes((m) => m + 1);
        setCombo(0);
        setTimeout(() => {
          setShakeId(null);
          setShakeScreen(false);
          setPathHi([]);
        }, 360);
        /* ─── lives logic ─── */
        if (mode === "endless") {
          setLives((L) => {
            const n = L - 1;
            if (n <= 0) setTimeout(() => finishRun(), 280);
            return n;
          });
        }
        if (mode === "hardcore") {
          setLives(0);
          setTimeout(() => finishRun(), 360);
        }
        /* Classic: track mistakes → when 3 mistakes show loss overlay */
        if (mode === "classic") {
          const newM = mistakes + 1;
          if (newM >= 3) {
            setJourneyLives(0);
            setTimeout(() => onClassicLoss(), 420);
          }
        }
        return;
      }
      sfx.launch();
      if (save.settings.haptics) haptic(10);
      setBusy(true);
      setLaunching(id);
      setHint(null);
      setPathHi(path.cells.map((c) => ({ r: c.r, c: c.c, ok: true })));
      setHist((h) => [...h, board]);
      const cell = 56;
      const d = launchDelta(arrow.dir, cell * Math.max(level.rows, level.cols));
      const root = boardRef.current?.getBoundingClientRect();
      if (root && fx !== "fx-none" && !save.settings.reducedFx) {
        const colors = ["#67e8f9", "#818cf8", "#f0abfc", "#fbbf24"];
        const bunch: Spark[] = Array.from({ length: fx === "fx-sparkle" ? 10 : 6 }, (_, i) => ({
          id: Date.now() + i,
          x: ((arrow.c + 0.5) / level.cols) * (root.width - 16) + 8,
          y: ((arrow.r + 0.5) / level.rows) * (root.height - 16) + 8,
          dx: d.x * 0.15 + (Math.random() - 0.5) * 70,
          dy: d.y * 0.15 + (Math.random() - 0.5) * 70,
          color: colors[i % colors.length],
        }));
        setSparks((s) => [...s, ...bunch]);
        setTimeout(() => setSparks((s) => s.filter((x) => !bunch.includes(x))), 700);
      }
      setTimeout(() => {
        const next = launch(board, id);
        setBoard(next);
        setMoves((m) => m + 1);
        setLaunching(null);
        setPathHi([]);
        setBusy(false);
        if (next.arrows.length === 0) onWinBoard(moves + 1, mistakes, hintsUsed);
      }, 300);
    },
    [board, busy, finishRun, fx, hintsUsed, launching, level.cols, level.rows, mistakes, mode, moves, onClassicLoss, onWinBoard, save.settings.haptics, save.settings.reducedFx],
  );

  const onRotate = (id: number) => {
    const a = board.arrows.find((x) => x.id === id);
    if (!a || a.kind !== "rotate" || canExit(board, a)) return;
    setHist((h) => [...h, board]);
    setBoard(rotateArrow(board, id));
    setMoves((m) => m + 1);
    sfx.click();
  };

  const onUndo = () => {
    if (!hist.length || (mode === "hardcore" && undosLeft <= 0)) return;
    const prev = hist[hist.length - 1];
    setBoard(prev);
    setHist((h) => h.slice(0, -1));
    setMoves((m) => Math.max(0, m - 1));
    if (mode === "hardcore") setUndosLeft((u) => u - 1);
    sfx.click();
  };

  const onRestart = () => {
    resetForLevel(level);
    setJourneyLives(save.lives);
    sfx.click();
  };

  const onHint = () => {
    if (mode === "hardcore") return;
    if (hintsUsed === 0 && save.hints <= 0) {
      setOverlay({ type: "shop", focus: "coins" });
      return;
    }
    if (hintsUsed === 0) spendHint();
    const id = solveHint(board);
    setHint(id);
    setHintsUsed((h) => h + 1);
    sfx.claim();
  };

  /* ─── keyboard ─── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ended.current) return;
      if (e.key === "Escape") { setOverlay({ type: "pause" }); return; }
      if (e.key === "z" || e.key === "Z") onUndo();
      if (e.key === "r" || e.key === "R") onRestart();
      if (e.key === "h" || e.key === "H") onHint();
      const dirs = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"] as const;
      if (dirs.includes(e.key as (typeof dirs)[number])) {
        e.preventDefault();
        const order = [...board.arrows].sort((a, b) => a.r - b.r || a.c - b.c);
        if (!order.length) return;
        const i = Math.max(0, order.findIndex((a) => a.id === selected));
        const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % order.length : (i - 1 + order.length) % order.length;
        setSelected(order[next].id);
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const id = selected ?? board.arrows[0]?.id;
        if (id != null) fire(id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const title = useMemo(() => {
    if (mode === "daily") return "Daily";
    if (mode === "rush") return `Rush  ${cleared}`;
    if (mode === "hardcore") return `Hard  ${Math.min(seq + 1, 5)}/5`;
    if (mode === "endless") return `∞  ${cleared}`;
    return `Level ${level.index}`;
  }, [cleared, level.index, mode, seq]);

  const world = WORLDS.find((w) => w.id === level.world);

  /* ─── lives display ─── */
  const livesDisplay = useMemo(() => {
    if (mode === "classic") {
      const m = mistakes;
      return Array.from({ length: 3 }, (_, i) => i < 3 - m ? "full" : "empty");
    }
    return null;
  }, [mistakes, mode]);

  /* ─── 2X handler ─── */
  const handle2xCoins = useCallback(() => {
    const key = `${level.world}-${level.index}`;
    if (is2xClaimed(key)) return;
    if (isRewardedShowing()) return;
    if (!isRewardedReady()) {
      toastMsg("Ads available on Android only");
      return;
    }
    setAdBusy(true);
    showRewardedAd({
      onCompleted: () => {
        claim2xCoins(key);
        const base = game.result?.coins ?? 0;
        add2xBonus(base);
        setAdBusy(false);
        sfx.win();
        haptic(20);
      },
      onFailed: () => {
        setAdBusy(false);
        toastMsg("Ad failed to load");
      },
      onDismissed: () => { setAdBusy(false); },
    });
  }, [add2xBonus, claim2xCoins, game.result, is2xClaimed, level.index, level.world, setOverlay, toastMsg]);

  /* ─── continue handler ─── */
  const handleContinue = useCallback(() => {
    if (isRewardedShowing()) return;
    if (!isRewardedReady()) {
      toastMsg("Ads available on Android only");
      return;
    }
    setAdBusy(true);
    showRewardedAd({
      onCompleted: () => {
        refillLives();
        setJourneyLives(3);
        setMistakes(0);
        setAdBusy(false);
        sfx.claim();
        haptic(16);
        setOverlay(null);
        ended.current = false;
      },
      onFailed: () => {
        setAdBusy(false);
        toastMsg("Ad failed to load");
      },
      onDismissed: () => { setAdBusy(false); },
    });
  }, [refillLives, setOverlay, toastMsg]);

  return (
    <div className={cn("absolute inset-0 z-20 flex flex-col", shakeScreen && "shake-screen")}>
      {/* ─── TOP HUD ─── */}
      <div className="flex items-center justify-between px-3 pt-[max(10px,var(--safe-top))]">
        <button
          onClick={() => setOverlay({ type: "pause" })}
          className="grid h-10 w-10 place-items-center rounded-2xl bg-white/6 ring-1 ring-white/10"
        >
          <Ico.pause size={18} />
        </button>
        <div className="text-center">
          <div className="font-display text-base font-bold">{title}</div>
          <div className="text-[10px] tracking-widest text-slate-400 uppercase">
            {mode === "classic" ? world?.name : DIFF_LABEL[level.difficulty]} · {board.arrows.length} left
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Campaign lives HUD */}
          {mode === "classic" && livesDisplay && (
            <div className="flex items-center gap-0.5">
              {livesDisplay.map((s, i) => (
                <span key={i} className={cn(s === "full" ? "text-rose-400" : "text-slate-700", "transition-all duration-300")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </span>
              ))}
            </div>
          )}
          <div className="hud-pill min-w-[64px] justify-center">
            <span className="text-[10px] text-slate-400">MOVES</span>
            <span className="font-bold tabular-nums">{moves}</span>
          </div>
        </div>
      </div>

      {/* Mode info bar */}
      {(mode === "rush" || mode === "endless" || mode === "hardcore") && (
        <div className="mt-2 flex items-center justify-center gap-3 px-4 text-xs">
          {mode === "rush" && (
            <div className={cn("rounded-full px-3 py-1 font-bold", timeLeft <= 10 ? "bg-rose-500/20 text-rose-300" : "bg-cyan-400/15 text-cyan-300")}>
              {timeLeft}s
            </div>
          )}
          <div className="rounded-full bg-white/6 px-3 py-1">Score {runScore || cleared}</div>
          {combo > 1 && <div className="rounded-full bg-amber-400/20 px-3 py-1 text-amber-300">x{combo} combo</div>}
          {mode === "endless" && <div className="rounded-full bg-rose-400/15 px-3 py-1 text-rose-200">{lives} lives</div>}
        </div>
      )}

      {level.tutorial && (
        <div className="mx-4 mt-3 rounded-2xl bg-indigo-400/10 px-3 py-2 text-center text-xs leading-relaxed text-indigo-100 ring-1 ring-indigo-300/20">
          {level.tutorial}
        </div>
      )}

      {/* ─── BOARD ─── */}
      <div className="flex flex-1 items-center justify-center px-3 py-3">
        <div
          ref={boardRef}
          className={cn(
            "board-frame relative aspect-square w-full max-w-[400px] rounded-[28px] p-2",
            boardSkin === "board-marble" && "from-slate-200/10",
            boardSkin === "board-circuit" && "ring-cyan-400/30",
            boardSkin === "board-frost" && "ring-cyan-200/25",
            boardSkin === "board-ember" && "ring-orange-400/25",
          )}
        >
          <div
            className="relative grid h-full w-full gap-1"
            style={{ gridTemplateColumns: `repeat(${level.cols}, 1fr)`, gridTemplateRows: `repeat(${level.rows}, 1fr)` }}
          >
            {Array.from({ length: level.rows * level.cols }, (_, i) => {
              const r = Math.floor(i / level.cols);
              const c = i % level.cols;
              const blocked = board.blockers.has(`${r},${c}`);
              const ice = board.ice.has(`${r},${c}`);
              const hi = pathHi.find((p) => p.r === r && p.c === c);
              const a = arrowAt(board, r, c);
              return (
                <div
                  key={i}
                  className={cn(
                    "cell relative overflow-hidden rounded-[14px]",
                    ice && "bg-cyan-300/10 ring-1 ring-cyan-200/20",
                    blocked && "bg-slate-950/70",
                    hi?.ok && "path-ok",
                    hi && !hi.ok && "path-bad",
                  )}
                >
                  {blocked && (
                    <div className="absolute inset-[18%] rounded-md bg-gradient-to-br from-slate-600 to-slate-900 ring-1 ring-white/10" />
                  )}
                  {ice && !blocked && <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent_40%,rgba(165,243,252,0.18)_42%,transparent_44%)]" />}
                  {a && (
                    <button
                      onClick={() => {
                        setSelected(a.id);
                        if (a.kind === "rotate" && !canExit(board, a)) onRotate(a.id);
                        else fire(a.id);
                      }}
                      className={cn(
                        "arrow-tile absolute inset-[6%] grid place-items-center rounded-[12px]",
                        `arrow-${a.dir}`,
                        hint === a.id && "hint-glow",
                        selected === a.id && "ring-2 ring-white/50",
                        shakeId === a.id && "blocked-shake",
                        launching === a.id && "launch-fly",
                      )}
                      style={
                        launching === a.id
                          ? ({
                              "--lx": `${launchDelta(a.dir, 220).x}px`,
                              "--ly": `${launchDelta(a.dir, 220).y}px`,
                            } as React.CSSProperties)
                          : { background: `linear-gradient(160deg, color-mix(in oklab, var(--ac) 70%, white), var(--ac2))` }
                      }
                    >
                      <ArrowGlyph dir={a.dir} skin={arrowSkin} size={Math.max(18, 34 - level.cols)} />
                      {a.kind === "rotate" && (
                        <span className="absolute bottom-0.5 right-1 text-[8px] font-bold text-white/80">↻</span>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {sparks.map((s) => (
            <span
              key={s.id}
              className="spark"
              style={{ left: s.x, top: s.y, background: s.color, ["--dx" as string]: `${s.dx}px`, ["--dy" as string]: `${s.dy}px` }}
            />
          ))}
        </div>
      </div>

      {/* ─── CONTROLS ─── */}
      <div className="grid grid-cols-3 gap-2 px-4 pb-[max(80px,calc(var(--safe-bot)+80px))]">
        <Btn variant="ghost" onClick={onUndo} disabled={!hist.length || (mode === "hardcore" && undosLeft <= 0)}>
          <Ico.undo size={18} />
          Undo{mode === "hardcore" ? ` ${undosLeft}` : ""}
        </Btn>
        <Btn variant="ghost" onClick={onHint} disabled={mode === "hardcore"}>
          <Ico.hint size={18} />
          Hint {save.hints}
        </Btn>
        <Btn variant="ghost" onClick={onRestart}>
          <Ico.restart size={18} />
          Restart
        </Btn>
      </div>

      {/* ─── PAUSE ─── */}
      {game.overlay?.type === "pause" && (
        <div className="modal-back absolute inset-0 z-40 grid place-items-center p-6">
          <div className="modal-panel w-full max-w-sm rounded-[28px] p-5 text-center">
            <div className="font-display text-2xl font-extrabold">Paused</div>
            <p className="mt-1 text-sm text-slate-400">The board is frozen.</p>
            <div className="mt-5 flex flex-col gap-2">
              <Btn large className="w-full" onClick={() => setOverlay(null)}>Resume</Btn>
              <Btn variant="ghost" className="w-full" onClick={() => { setOverlay(null); onRestart(); }}>Restart</Btn>
              <Btn variant="ghost" className="w-full" onClick={() => setOverlay({ type: "settings" })}>Settings</Btn>
              <Btn
                variant="danger"
                className="w-full"
                onClick={() => setOverlay({
                  type: "confirm",
                  title: "Leave level?",
                  body: "Current progress on this board will be lost.",
                  yes: "Leave",
                  danger: true,
                  action: "leave-level",
                })}
              >
                Exit Level
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* ─── RESULTS (win) ─── */}
      {game.overlay?.type === "results" && game.result && (
        <Results
          livesLeft={Math.max(0, 3 - mistakes)}
          onNext={() => {
            setOverlay(null);
            if (mode === "classic" && play?.world && play.level) {
              const w = WORLDS.find((x) => x.id === play.world)!;
              if (play.level < w.levels) {
                ended.current = false;
                setView({ type: "play", mode: "classic", world: play.world, level: play.level + 1 });
                resetForLevel(getLevel(play.world, play.level + 1));
                return;
              }
              setView({ type: "levels", world: play.world });
              return;
            }
            setView({ type: "main" });
            setTab("home");
          }}
          onReplay={() => { setOverlay(null); ended.current = false; resetForLevel(level); }}
          onJourney={() => {
            setOverlay(null);
            if (mode === "classic" && play?.world) setView({ type: "levels", world: play.world });
            else { setView({ type: "main" }); setTab("journey"); }
          }}
          onHome={() => { setOverlay(null); setView({ type: "main" }); setTab("home"); }}
          on2x={handle2xCoins}
          adBusy={adBusy}
        />
      )}

      {/* ─── LOSS (classic 3 mistakes) ─── */}
      {game.overlay?.type === "loss" && (
        <LossOverlay
          onContinue={handleContinue}
          onRestart={() => {
            setOverlay(null);
            ended.current = false;
            resetForLevel(level);
            setJourneyLives(save.lives);
          }}
          onJourney={() => {
            setOverlay(null);
            setView({ type: "levels", world: play?.world ?? 1 });
          }}
          adBusy={adBusy}
        />
      )}

    </div>
  );
}

/* ─── RESULTS (with 2X Coins) ─── */
function Results({
  onNext, onReplay, onJourney, onHome, on2x, adBusy, livesLeft,
}: {
  onNext: () => void;
  onReplay: () => void;
  onJourney: () => void;
  onHome: () => void;
  on2x: () => void;
  adBusy: boolean;
  livesLeft: number;
}) {
  const { result, is2xClaimed } = useGame();
  if (!result) return null;
  const key = result.world && result.level ? `${result.world}-${result.level}` : "";
  const claimed = key ? is2xClaimed(key) : true;
  const isClassic = result.mode === "classic" || result.mode === "daily";
  return (
    <div className="modal-back absolute inset-0 z-50 grid place-items-end p-4 sm:place-items-center">
      <div className="modal-panel w-full max-w-sm rounded-[28px] p-5 text-center">
        <div className="text-[11px] font-bold tracking-[0.3em] text-cyan-300">
          {result.mode === "classic" ? "LEVEL COMPLETE" : result.mode.toUpperCase() + " CLEAR"}
        </div>
        <div className="font-display mt-1 text-3xl font-extrabold">
          {result.mode === "rush" ? result.score : "Well played"}
        </div>

        {/* Lives remaining display */}
        {isClassic && livesLeft > 0 && (
          <div className="mt-2 flex justify-center gap-1">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i} className={i < livesLeft ? "text-rose-400" : "text-slate-700"}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </span>
            ))}
            <span className="ml-1 text-xs text-slate-400 self-center">+{livesLeft * 5} coins</span>
          </div>
        )}

        <div className="mt-3"><StarsRowAnim n={result.stars} /></div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <Stat k="Moves" v={result.moves} />
          <Stat k="Mistakes" v={result.mistakes} />
          {result.score != null && <Stat k="Score" v={result.score} />}
          {result.combo != null && <Stat k="Combo" v={result.combo} />}
        </div>
        <div className="mt-3 flex justify-center gap-3 text-sm font-bold">
          <span className="text-amber-300">+{result.coins} coins</span>
          <span className="text-violet-300">+{result.xp} XP</span>
          {result.gems > 0 && <span className="text-cyan-300">+{result.gems} gems</span>}
        </div>

        {/* ─── 2X COINS BUTTON ─── */}
        {isClassic && !claimed && (
          <div className="mt-4">
            <Btn variant="gold" large className="w-full" onClick={on2x} disabled={adBusy}>
              {adBusy ? "Loading…" : (<>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                2× COINS
              </>)}
            </Btn>
            <div className="mt-1 text-[10px] text-slate-500">Watch a short ad to double your reward</div>
          </div>
        )}
        {claimed && isClassic && (
          <div className="mt-3 text-xs text-emerald-400">✓ Reward doubled</div>
        )}

        <div className="mt-4 flex flex-col gap-2">
          <Btn large className="w-full" onClick={onNext}>{isClassic ? "Next Level" : "Done"}</Btn>
          <div className="grid grid-cols-3 gap-2">
            <Btn variant="ghost" onClick={onReplay}>Replay</Btn>
            <Btn variant="ghost" onClick={onJourney}>Journey</Btn>
            <Btn variant="ghost" onClick={onHome}>Home</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── LOSS OVERLAY ─── */
function LossOverlay({
  onContinue, onRestart, onJourney, adBusy,
}: {
  onContinue: () => void;
  onRestart: () => void;
  onJourney: () => void;
  adBusy: boolean;
}) {
  return (
    <div className="modal-back absolute inset-0 z-[55] grid place-items-center p-6">
      <div className="modal-panel w-full max-w-sm rounded-[28px] p-5 text-center">
        <div className="font-display text-2xl font-extrabold text-rose-400">Game Over</div>
        <div className="mt-3 flex justify-center gap-1.5">
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} className="text-slate-700">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </span>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-400">All lives lost. Try again or continue with a reward?</p>
        <div className="mt-5 flex flex-col gap-2">
          <Btn variant="gold" large className="w-full" onClick={onContinue} disabled={adBusy}>
            {adBusy ? "Loading…" : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
                ▶ CONTINUE
              </>
            )}
          </Btn>
          <Btn variant="ghost" className="w-full" onClick={onRestart}>Restart Level</Btn>
          <Btn variant="ghost" className="w-full" onClick={onJourney}>Back to Journey</Btn>
        </div>
      </div>
    </div>
  );
}

/* ─── Star animation ─── */
function StarsRowAnim({ n }: { n: number }) {
  const [show, setShow] = useState(0);
  useEffect(() => {
    setShow(0);
    const ts: number[] = [];
    for (let i = 1; i <= n; i++) {
      ts.push(window.setTimeout(() => { setShow(i); sfx.star(); }, i * 220));
    }
    return () => ts.forEach((t) => clearTimeout(t));
  }, [n]);
  return (
    <div className="flex justify-center gap-2">
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= show ? "text-amber-300 star" : "text-slate-600"}>
          {i <= show ? <Ico.star size={34} /> : <Ico.starEmpty size={34} />}
        </span>
      ))}
    </div>
  );
}

function Stat({ k, v }: { k: string; v: number }) {
  return (
    <div className="rounded-2xl bg-white/5 py-2">
      <div className="text-[10px] tracking-wider text-slate-400 uppercase">{k}</div>
      <div className="font-display text-lg font-bold tabular-nums">{v}</div>
    </div>
  );
}

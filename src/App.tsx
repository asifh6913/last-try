import { Atmosphere, BottomNav, Toast, Btn } from "./components/ui";
import { showBanner } from "./game/ads";
import { useEffect } from "react";
import { GameProvider, useGame } from "./game/store";
import { Gameplay } from "./screens/Gameplay";
import { Home } from "./screens/Home";
import { Journey, LevelSelect } from "./screens/Journey";
import {
  ChestOverlay,
  ConfirmOverlay,
  LevelUpOverlay,
  NameEdit,
  SettingsOverlay,
  ShopOverlay,
  WorldCompleteOverlay,
} from "./screens/Overlays";
import { Profile } from "./screens/Profile";
import { Achievements, Rewards } from "./screens/Rewards";
import { SkinPreview, Skins } from "./screens/Skins";
import { Splash } from "./screens/Splash";
import { cn } from "./utils/cn";

export default function App() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  );
}

function Shell() {
  const { view, tab, overlay, toast, save, setView } = useGame();
  const playing = view.type === "play";
  const showNav = view.type === "main";

  useEffect(() => {
    if (showNav) showBanner("banner-global");
    return () => {
      const el = document.getElementById("banner-global");
      if (el) el.innerHTML = "";
    };
  }, [showNav]);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div
        className={cn(
          "phone-shell",
          save.settings.reducedMotion && "reduced",
        )}
      >
        <Atmosphere skin={save.equipped.backgrounds} />
        <div className="relative h-full">
          {view.type === "splash" && <Splash onDone={() => setView({ type: "main" })} />}

          {view.type === "main" && tab === "home" && <Home />}
          {view.type === "main" && tab === "journey" && <Journey />}
          {view.type === "main" && tab === "skins" && <Skins />}
          {view.type === "main" && tab === "rewards" && <Rewards />}
          {view.type === "main" && tab === "profile" && <Profile />}

          {view.type === "levels" && <LevelSelect worldId={view.world} />}
          {playing && <Gameplay />}

          {showNav && <BottomNav />}

          {/* Banner ad — absolute bottom, below nav */}
          {showNav && (
            <div id="banner-global" data-ad-banner className="absolute left-0 right-0 z-10 px-2" style={{ bottom: "var(--safe-bot)" }} />
          )}

          {overlay?.type === "settings" && <SettingsOverlay />}
          {overlay?.type === "shop" && <ShopOverlay focus={overlay.focus} />}
          {overlay?.type === "confirm" && <ConfirmOverlay />}
          {overlay?.type === "chest" && <ChestOverlay />}
          {overlay?.type === "levelUp" && <LevelUpOverlay />}
          {overlay?.type === "worldComplete" && <WorldCompleteOverlay />}
          {overlay?.type === "skinPreview" && <SkinPreview id={overlay.id} />}
          {overlay?.type === "achievements" && <Achievements />}
          {overlay?.type === "nameEdit" && <NameEdit />}
          {overlay?.type === "noLives" && <NoLivesOverlay />}

          {toast && <Toast text={toast} />}
        </div>
      </div>
    </div>
  );
}

function NoLivesOverlay() {
  const { setOverlay, setView, setTab } = useGame();
  return (
    <div className="modal-back absolute inset-0 z-[55] grid place-items-center p-6">
      <div className="modal-panel w-full max-w-sm rounded-[28px] p-5 text-center">
        <div className="font-display text-2xl font-extrabold text-rose-400">No Lives</div>
        <div className="mt-3 flex justify-center gap-1.5">
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} className="text-slate-700">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </span>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-400">You've run out of lives. Complete other levels or modes to earn more.</p>
        <div className="mt-5 flex flex-col gap-2">
          <Btn onClick={() => { setOverlay(null); setView({ type: "main" }); setTab("home"); }}>Back to Home</Btn>
          <Btn variant="ghost" onClick={() => { setOverlay(null); setView({ type: "main" }); setTab("journey"); }}>
            Journey Map
          </Btn>
        </div>
      </div>
    </div>
  );
}

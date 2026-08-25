import { useEffect, useState } from "react";
import { LogoMark } from "../components/ui";
import { Atmosphere } from "../components/ui";

export function Splash({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const n = Math.min(100, ((t - t0) / 1600) * 100);
      setP(n);
      if (n >= 100) onDone();
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <div className="absolute inset-0 z-40 overflow-hidden">
      <Atmosphere />
      <div className="relative flex h-full flex-col items-center justify-center px-8">
        <div className="bob">
          <LogoMark size={108} />
        </div>
        <h1 className="font-display mt-6 text-4xl font-extrabold tracking-tight">
          ARROW <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-300">LOGIC</span>
        </h1>
        <p className="mt-2 text-sm tracking-[0.28em] text-slate-400 uppercase">Look · Think · Fly</p>
        <div className="mt-10 w-44">
          <div className="bar h-1.5">
            <i style={{ width: `${p}%` }} />
          </div>
          <div className="mt-2 text-center text-[11px] tracking-widest text-slate-500">LOADING</div>
        </div>
      </div>
    </div>
  );
}

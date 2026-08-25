import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function S({ size = 22, children, ...p }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...p}>
      {children}
    </svg>
  );
}

export const Ico = {
  home: (p: P) => (
    <S {...p}>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5z" />
    </S>
  ),
  map: (p: P) => (
    <S {...p}>
      <path d="M9 4 4 6v14l5-2 6 2 5-2V4l-5 2-6-2z" />
      <path d="M9 4v14M15 6v14" />
    </S>
  ),
  brush: (p: P) => (
    <S {...p}>
      <path d="M14.5 4.5l5 5-8.2 8.2a3.2 3.2 0 0 1-4.5-4.5L14.5 4.5z" />
      <path d="M5 19c.5-2 2-3 4-3" />
    </S>
  ),
  gift: (p: P) => (
    <S {...p}>
      <rect x="4" y="11" width="16" height="9" rx="1.5" />
      <path d="M4 11h16V8H4v3zM12 8v12" />
      <path d="M12 8c-2.2 0-4-1.3-4-3s3-2 4 1c1-3 4-2.2 4-1s-1.8 3-4 3z" />
    </S>
  ),
  user: (p: P) => (
    <S {...p}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 19.2c.8-3.2 3.3-5 7-5s6.2 1.8 7 5" />
    </S>
  ),
  cog: (p: P) => (
    <S {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M4.8 6.5l1.6 1.6M17.6 15.9l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.8 17.5l1.6-1.6M17.6 8.1l1.6-1.6" />
    </S>
  ),
  coin: (p: P) => (
    <S {...p}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5v9M9.5 9.2c.6-1 2.8-1.4 3.6.2.6 1.2-.4 1.8-1.6 2.1 1.4.2 2.5.8 1.8 2.2-.7 1.4-3 1.2-3.8.1" />
    </S>
  ),
  gem: (p: P) => (
    <S {...p}>
      <path d="M7 4h10l4 6-9 10L3 10l4-6z" />
      <path d="M3 10h18M7 4l5 6 5-6M12 10v10" />
    </S>
  ),
  star: (p: P) => (
    <S {...p} fill="currentColor" stroke="none">
      <path d="M12 3.2l2.2 5.1 5.5.5-4.2 3.7 1.3 5.4L12 15.4 7.2 17.9l1.3-5.4-4.2-3.7 5.5-.5L12 3.2z" />
    </S>
  ),
  starEmpty: (p: P) => (
    <S {...p}>
      <path d="M12 3.6l2 4.7 5.1.5-3.9 3.4 1.2 5-4.4-2.6-4.4 2.6 1.2-5-3.9-3.4 5.1-.5L12 3.6z" />
    </S>
  ),
  play: (p: P) => (
    <S {...p} fill="currentColor" stroke="none">
      <path d="M9 6.8v10.4L18 12 9 6.8z" />
    </S>
  ),
  pause: (p: P) => (
    <S {...p}>
      <rect x="7" y="5" width="3.4" height="14" rx="1" fill="currentColor" stroke="none" />
      <rect x="13.6" y="5" width="3.4" height="14" rx="1" fill="currentColor" stroke="none" />
    </S>
  ),
  undo: (p: P) => (
    <S {...p}>
      <path d="M8 8H4v4" />
      <path d="M4 12a8 8 0 1 0-1-4.2" />
    </S>
  ),
  hint: (p: P) => (
    <S {...p}>
      <path d="M9 18h6M10 21h4" />
      <path d="M8 14.5A5.5 5.5 0 1 1 16 10c0 2-1 3-2.2 4.2-.7.7-1.3 1.6-1.3 2.8h-1" />
    </S>
  ),
  restart: (p: P) => (
    <S {...p}>
      <path d="M20 12a8 8 0 1 1-2.2-5.5" />
      <path d="M20 5v5h-5" />
    </S>
  ),
  lock: (p: P) => (
    <S {...p}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </S>
  ),
  back: (p: P) => (
    <S {...p}>
      <path d="M15 5l-7 7 7 7" />
    </S>
  ),
  close: (p: P) => (
    <S {...p}>
      <path d="M6 6l12 12M18 6L6 18" />
    </S>
  ),
  check: (p: P) => (
    <S {...p}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </S>
  ),
  bolt: (p: P) => (
    <S {...p} fill="currentColor" stroke="none">
      <path d="M13 2 4 14h7l-1 8 10-13h-7l0-7z" />
    </S>
  ),
  fire: (p: P) => (
    <S {...p}>
      <path d="M12 3s5 5 5 9a5 5 0 1 1-10 0c0-2 2-5 3-6 0 2 2 3 2 3 0-2 0-4 0-6z" />
    </S>
  ),
  skull: (p: P) => (
    <S {...p}>
      <path d="M8 20h8M9 20v-2h6v2" />
      <path d="M6 10a6 6 0 1 1 12 0c0 2.4-1.2 3.6-2 5H8c-.8-1.4-2-2.6-2-5z" />
      <circle cx="9.2" cy="10.2" r=".8" fill="currentColor" />
      <circle cx="14.8" cy="10.2" r=".8" fill="currentColor" />
    </S>
  ),
  sun: (p: P) => (
    <S {...p}>
      <circle cx="12" cy="12" r="3.4" />
      <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6" />
    </S>
  ),
  inf: (p: P) => (
    <S {...p}>
      <path d="M6 12c0-2 1.4-3.5 3.2-3.5 3.4 0 5.4 7 8.6 7 1.8 0 3.2-1.5 3.2-3.5S19.6 8.5 17.8 8.5c-3.2 0-5.2 7-8.6 7C7.4 15.5 6 14 6 12z" />
    </S>
  ),
  crown: (p: P) => (
    <S {...p}>
      <path d="M4 16.5 6.5 8 10 12l2-6 2 6 3.5-4 2.5 8.5H4z" />
      <path d="M5 19h14" />
    </S>
  ),
  flag: (p: P) => (
    <S {...p}>
      <path d="M6 3v18" />
      <path d="M6 4h11l-2.2 3.5L17 11H6" />
    </S>
  ),
  shield: (p: P) => (
    <S {...p}>
      <path d="M12 3 5 6v6c0 4.5 3 7.2 7 9 4-1.8 7-4.5 7-9V6l-7-3z" />
    </S>
  ),
  spark: (p: P) => (
    <S {...p}>
      <path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3.2 3.2M14.8 14.8 18 18M18 6l-3.2 3.2M9.2 14.8 6 18" />
    </S>
  ),
  globe: (p: P) => (
    <S {...p}>
      <circle cx="12" cy="12" r="8" />
      <path d="M4 12h16M12 4c2.4 2.4 3.6 5.2 3.6 8s-1.2 5.6-3.6 8c-2.4-2.4-3.6-5.2-3.6-8S9.6 6.4 12 4z" />
    </S>
  ),
  zap: (p: P) => (
    <S {...p}>
      <path d="M13 3 6 13h6l-1 8 8-11h-6l0-7z" />
    </S>
  ),
  arrow: (p: P) => (
    <S {...p}>
      <path d="M5 12h12" />
      <path d="M13 6l6 6-6 6" />
    </S>
  ),
  plus: (p: P) => (
    <S {...p}>
      <path d="M12 5v14M5 12h14" />
    </S>
  ),
  chevR: (p: P) => (
    <S {...p}>
      <path d="M9 5l7 7-7 7" />
    </S>
  ),
  trophy: (p: P) => (
    <S {...p}>
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M7 6H5a3 3 0 0 0 3 5M17 6h2a3 3 0 0 1-3 5" />
    </S>
  ),
};

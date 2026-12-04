import React from "react";
import { C } from "./palette";

/*
 * Cave extras (character bible v1.1 "EXTRAS"): plain prisoners and faceless object-carriers.
 * Prisoners: same stick style; short straight dark-brown hair, no beard, undyed grey-brown tunic (#8C7B66),
 * shackles; usually seen from behind or in profile, seated, facing the wall. They must never resemble the
 * Seeker or the Philosopher. Same 600 x 1000 unit space as the main rigs (seated, base at y ≈ 985).
 */
const P = { tunic: "#8C7B66", tunicDark: "#6F604E", hair: "#3A2A1E", skin: "#E7AE7A", chain: "#5B5A58" };

/** Seated prisoner. view "back" = seen from behind facing the wall; "profile" = facing viewer's left. */
export const Prisoner: React.FC<{ view: "back" | "profile"; light?: number; bob?: number; blink?: number; mouthOpen?: number }> = ({ view, light = 1, bob = 0, blink = 0, mouthOpen = 0 }) => (
  <g style={{ filter: `brightness(${light})` }}>
    <ellipse cx={300} cy={985} rx={170} ry={12} fill="#000" opacity={0.18} />
    {view === "back" ? (
      <g>
        <path d="M 236 660 C 200 700 176 820 168 960 Q 300 990 432 960 C 424 820 400 700 364 660 Q 300 640 236 660 Z" fill={P.tunic} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
        <path d="M 300 680 L 300 970 M 250 760 Q 240 860 236 960 M 350 760 Q 360 860 364 960" fill="none" stroke={P.tunicDark} strokeWidth={4} opacity={0.8} />
        <line x1={300} y1={600 + bob} x2={300} y2={662} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
        <g transform={`translate(0 ${bob})`}>
          <ellipse cx={226} cy={548} rx={13} ry={20} fill={P.skin} stroke={C.ink} strokeWidth={5} />
          <ellipse cx={374} cy={548} rx={13} ry={20} fill={P.skin} stroke={C.ink} strokeWidth={5} />
          <path d="M 228 540 C 226 470 260 440 300 440 C 340 440 374 470 372 540 C 372 590 340 612 300 612 C 260 612 228 590 228 540 Z" fill={P.hair} stroke={C.ink} strokeWidth={6} />
          <path d="M 262 470 q 20 -10 40 -6 M 312 466 q 20 2 34 14" stroke="#5A4434" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </g>
        <path d="M 180 972 Q 300 1000 420 972" fill="none" stroke={P.chain} strokeWidth={5} strokeDasharray="9 5" />
      </g>
    ) : (
      <g>
        <path d="M 250 660 C 220 700 214 820 230 900 L 160 905 Q 150 965 200 975 L 430 975 C 440 900 420 740 380 666 Q 320 646 250 660 Z" fill={P.tunic} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
        <path d="M 240 900 Q 300 920 400 910" fill="none" stroke={P.tunicDark} strokeWidth={4} />
        <polyline points="292,690 236,800 172,880" fill="none" stroke={C.stick} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={160} y={866} width={26} height={14} rx={3} fill={P.chain} stroke={C.ink} strokeWidth={4} transform="rotate(-40 173 873)" />
        <line x1={306} y1={604 + bob} x2={306} y2={664} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
        <g transform={`translate(0 ${bob})`}>
          <path d="M 352 470 C 380 500 384 560 360 600 C 336 628 290 630 258 612 C 246 600 240 584 244 572 L 230 566 L 240 548 C 236 520 246 488 270 470 Z" fill={P.skin} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 268 470 C 290 440 340 436 366 462 C 386 486 388 520 380 548 C 366 520 340 500 300 492 C 286 490 272 484 268 470 Z" fill={P.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={334} cy={548} rx={12} ry={18} fill={P.skin} stroke={C.ink} strokeWidth={5} />
          <ellipse cx={268} cy={530} rx={6.5} ry={11 * Math.max(0.1, 1 - blink)} fill={C.stick} />
          {mouthOpen > 0 ? <ellipse cx={256} cy={590} rx={7} ry={4 + mouthOpen * 6} fill={C.mouth} stroke={C.ink} strokeWidth={3} /> : <path d="M 248 588 L 264 590" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />}
        </g>
      </g>
    )}
  </g>
);

/** Faceless silhouette walking along the low wall, holding an object up (Republic 514b–515a). */
export const Carrier: React.FC<{ object: "vase" | "horse" | "statue"; step: number }> = ({ object, step }) => {
  const sw = Math.sin(step) * 8;
  const obj = {
    vase: <path d="M -26 -40 C -40 -10 -36 20 -16 36 L 16 36 C 36 20 40 -10 26 -40 C 18 -46 18 -56 24 -62 L -24 -62 C -18 -56 -18 -46 -26 -40 Z" />,
    horse: <path d="M -60 10 L -40 -20 L 20 -24 L 40 -60 L 62 -54 L 50 -20 L 56 30 L 44 30 L 38 0 L -30 4 L -40 34 L -52 34 Z" />,
    statue: <path d="M -10 -70 a 14 14 0 1 1 20 0 L 18 -10 L 30 40 L -30 40 L -18 -10 Z" />,
  }[object];
  return (
    <g fill="#140A05">
      <circle cx={0} cy={-210} r={34} />
      <path d="M -40 -170 C -60 -100 -60 0 -50 120 L 50 120 C 60 0 60 -100 40 -170 Z" />
      <path d={`M 26 -150 L 60 ${-250 + sw} L 70 ${-260 + sw}`} stroke="#140A05" strokeWidth={18} strokeLinecap="round" fill="none" />
      <g transform={`translate(64 ${-320 + sw})`}>{obj}</g>
    </g>
  );
};

/** Soft shadow-shapes on the cave wall (blurred, dark, semi-transparent). */
export const WallShadows: React.FC<{ t: number; items: ("horse" | "vase" | "statue" | "phone")[]; opacity?: number; y?: number }> = ({ t, items, opacity = 0.55, y = 900 }) => {
  const shapes: Record<string, React.ReactNode> = {
    horse: <path d="M -150 20 L -100 -50 L 50 -60 L 100 -150 L 155 -135 L 125 -50 L 140 75 L 110 75 L 95 0 L -75 10 L -100 85 L -130 85 Z" />,
    vase: <path d="M -60 -100 C -100 -25 -90 50 -40 90 L 40 90 C 90 50 100 -25 60 -100 C 45 -115 45 -140 60 -155 L -60 -155 C -45 -140 -45 -115 -60 -100 Z" />,
    statue: <path d="M -25 -175 a 35 35 0 1 1 50 0 L 45 -25 L 75 100 L -75 100 L -45 -25 Z" />,
    phone: <rect x={-62} y={-120} width={124} height={240} rx={22} />,
  };
  return (
    <g opacity={opacity} fill="#1A0D06" style={{ filter: "blur(9px)" }}>
      {items.map((k, i) => {
        const x = ((t * 70 + i * 330) % 1400) - 160;
        return <g key={k + i} transform={`translate(${x} ${y + Math.sin(t * 1.4 + i) * 16 + (i % 2) * 220 - 110}) scale(1.2)`}>{shapes[k]}</g>;
      })}
    </g>
  );
};

import React from "react";
import { PaintDefs, Grain } from "./Backgrounds";
import { Seeker, SEEKER_POSES } from "../rig/Seeker";

/*
 * Ancient harbour (video 10, "The Ship of Theseus") + the ship itself + the Seeker's childhood photo.
 * Background rules as in Backgrounds.tsx: painterly, soft brush texture, no ink outlines, less detail than characters.
 * The ship is a story object, so it gets thin dark-brown outlines like the characters.
 */
const W = 1080, H = 1920;
type Time = "day" | "sunset" | "night";

const PAL: Record<Time, { sky: [string, string, string]; sea: [string, string]; hill: string; hill2: string; town: string; dock: string; dockTop: string; light: number }> = {
  day: { sky: ["#8FBCDD", "#C9DDE6", "#F3E2BC"], sea: ["#6FA3BF", "#3F6F8C"], hill: "#9FAE86", hill2: "#7F9474", town: "#F1E6D0", dock: "#A38E72", dockTop: "#C2AE8E", light: 1 },
  sunset: { sky: ["#6D5A8C", "#E98A5B", "#FFD49A"], sea: ["#C98564", "#5D4A62"], hill: "#8C6A6A", hill2: "#6E5260", town: "#F3C9A0", dock: "#8A6A5A", dockTop: "#B48A70", light: 0.8 },
  night: { sky: ["#0F1530", "#1E2A4C", "#36466E"], sea: ["#22345A", "#111B33"], hill: "#29324D", hill2: "#1E263C", town: "#5D6A8C", dock: "#3C3F52", dockTop: "#53586E", light: 0.35 },
};

/** Harbour of ancient Athens: sky, distant hills with a white town and a small temple, open sea, optional stone quay. */
export const BgHarbour: React.FC<{ frame?: number; time?: Time; dock?: boolean }> = ({ frame = 0, time = "day", dock = true }) => {
  const p = PAL[time];
  const id = `h-${time}`;
  const shimmer = (i: number) => Math.sin(frame * 0.06 + i * 1.7) * 30;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <PaintDefs />
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.sky[0]} />
          <stop offset="40%" stopColor={p.sky[1]} />
          <stop offset="58%" stopColor={p.sky[2]} />
        </linearGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.sea[0]} />
          <stop offset="100%" stopColor={p.sea[1]} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {time === "day" && <circle cx={820} cy={430} r={70} fill="#FFF6DC" opacity={0.9} />}
      {time === "day" && <circle cx={820} cy={430} r={200} fill="#FFF1C8" opacity={0.35} filter="url(#verySoft)" />}
      {time === "sunset" && <circle cx={560} cy={1030} r={120} fill="#FFC27A" />}
      {time === "sunset" && <circle cx={560} cy={1030} r={320} fill="#FFB067" opacity={0.4} filter="url(#verySoft)" />}
      {time === "night" && (
        <g>
          <circle cx={800} cy={380} r={56} fill="#F2EBD6" />
          <circle cx={800} cy={380} r={170} fill="#C9D2F0" opacity={0.18} filter="url(#verySoft)" />
          {[[120, 220], [300, 140], [470, 300], [640, 180], [960, 260], [200, 520], [560, 520], [1000, 600], [90, 760], [700, 700]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3 + (i % 3)} fill="#FFF8E0" opacity={0.5 + Math.sin(frame * 0.15 + i) * 0.3} />
          ))}
        </g>
      )}
      {/* soft clouds */}
      {time !== "night" && (
        <g opacity={0.55} filter="url(#verySoft)">
          <ellipse cx={240 + Math.sin(frame * 0.01) * 20} cy={620} rx={220} ry={50} fill="#FFFFFF" />
          <ellipse cx={760 + Math.sin(frame * 0.012) * 20} cy={760} rx={260} ry={46} fill="#FFFFFF" />
        </g>
      )}
      <g filter="url(#brush)">
        {/* distant hills, white town and a small temple on the hill (left) */}
        <path d="M 0 1010 C 120 900 260 880 380 930 C 470 960 520 1000 600 990 C 720 975 860 940 1080 990 L 1080 1110 L 0 1110 Z" fill={p.hill} />
        <path d="M 0 1060 C 200 1020 420 1050 640 1040 C 820 1030 960 1050 1080 1040 L 1080 1110 L 0 1110 Z" fill={p.hill2} />
        <g fill={p.town}>
          <rect x={190} y={866} width={150} height={44} />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={198 + i * 25} y={872} width={9} height={36} fill={p.hill2} opacity={0.5} />)}
          <path d="M 180 870 L 265 836 L 350 870 Z" />
          <rect x={60} y={1010} width={60} height={40} /><rect x={130} y={1020} width={46} height={32} /><rect x={420} y={1000} width={52} height={40} />
          <rect x={700} y={1000} width={58} height={36} /><rect x={770} y={1012} width={40} height={30} /><rect x={880} y={1005} width={66} height={38} />
        </g>
        {/* sea */}
        <rect x={0} y={1100} width={W} height={H - 1100} fill={`url(#${id}-sea)`} />
      </g>
      {/* light on the water */}
      <g opacity={0.5 * p.light + 0.15}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <path key={i} d={`M ${120 + ((i * 263) % 840) + shimmer(i)} ${1150 + i * 52} q 40 -6 80 0`} stroke={time === "night" ? "#C9D2F0" : "#FFF4DA"} strokeWidth={4} fill="none" strokeLinecap="round" />
        ))}
      </g>
      {time === "sunset" && <path d="M 470 1110 L 650 1110 L 720 1600 L 400 1600 Z" fill="#FFC27A" opacity={0.25} filter="url(#verySoft)" />}
      {time === "night" && <path d="M 740 1110 L 860 1110 L 920 1600 L 680 1600 Z" fill="#E8E4F4" opacity={0.12} filter="url(#verySoft)" />}
      {dock && (
        <g filter="url(#brush)">
          {/* stone quay in the foreground: the characters stand on it */}
          <path d="M 0 1600 L 1080 1580 L 1080 1920 L 0 1920 Z" fill={p.dock} />
          <path d="M 0 1600 L 1080 1580 L 1080 1640 L 0 1662 Z" fill={p.dockTop} />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${i * 190 + 60} 1650 L ${i * 190 + 50} 1920`} stroke="#000" strokeOpacity={0.12} strokeWidth={6} />)}
          <path d="M 0 1760 L 1080 1745" stroke="#000" strokeOpacity={0.1} strokeWidth={6} />
          {/* mooring post */}
          <rect x={960} y={1480} width={44} height={130} rx={10} fill="#5E4632" />
          <ellipse cx={982} cy={1482} rx={26} ry={10} fill="#7A5C42" />
        </g>
      )}
      <Grain />
    </svg>
  );
};

// ------------------------------------------------------------------ the ship of Theseus
const OLD = ["#6B5946", "#5F4F3F", "#736050"], NEW = ["#E0A868", "#D29657", "#E8B57A"];
const mix = (a: string, b: string, k: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
};
const ROWS = 4, COLS = 8, X0 = -440, X1 = 450, Y0 = -150, Y1 = 46;
// deterministic "random" replacement order, so every plank is swapped at a different moment
const ORDER: number[] = (() => {
  const n = ROWS * (COLS + 1);
  const keys = Array.from({ length: n }, (_, i) => ({ i, k: Math.sin(i * 12.9898 + 4.1) * 43758.5453 % 1 }));
  keys.sort((a, b) => Math.abs(a.k) - Math.abs(b.k));
  const o = new Array(n).fill(0); keys.forEach((e, r) => (o[e.i] = r / n)); return o;
})();
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const HULL = "M -440 -236 Q -410 -164 -340 -152 L 340 -152 Q 418 -162 452 -262 C 440 -100 384 26 300 46 L -300 46 C -386 26 -430 -100 -440 -236 Z";

/**
 * Side view of Theseus's thirty-oared ship (simplified: 8 oars shown). Waterline at y = 0, centre x = 0, about 900 units long.
 * progress: 0 = all planks old (weathered), 1 = all renewed. built: 0..1 assembles the ship plank by plank (Hobbes's rebuilt ship).
 * sail: 0 furled .. 1 full. weathered: old grey sail. water: colour of the band that hides the keel.
 */
export const Ship: React.FC<{ frame: number; progress?: number; built?: number; sail?: number; weathered?: boolean; water?: string; rowing?: boolean; flashNew?: boolean }> = ({
  frame, progress = 1, built = 1, sail = 0, weathered = false, water = "#5F90AD", rowing = false, flashNew = true,
}) => {
  const ph = rowing ? Math.sin(frame * 0.22) : 0;
  const rig = clamp01((built - 0.85) / 0.15);
  const planks: React.ReactNode[] = [];
  const pw = (X1 - X0) / COLS, rh = (Y1 - Y0) / ROWS;
  for (let r = 0; r < ROWS; r++) {
    const off = r % 2 ? -pw / 2 : 0;
    for (let c = 0; c <= COLS; c++) {
      const i = r * (COLS + 1) + c;
      const o = ORDER[i];
      const nw = clamp01((progress - o) / 0.05);
      const vis = clamp01((built - o * 0.85) / 0.06);
      if (vis <= 0) continue;
      const fresh = flashNew && nw > 0 && nw < 1 ? 0.35 * Math.sin(nw * Math.PI) : 0;
      const fill = mix(mix(OLD[i % 3], NEW[i % 3], nw), "#FFF3C8", fresh);
      const x = X0 + off + c * pw, y = Y0 + r * rh;
      planks.push(
        <g key={i} transform={`translate(0 ${(1 - vis) * 90})`} opacity={vis}>
          <rect x={x + 2} y={y + 2} width={pw - 4} height={rh - 4} rx={5} fill={fill} />
          <path d={`M ${x + 10} ${y + rh * 0.45} q ${pw * 0.3} -6 ${pw * 0.6} 0`} stroke="#000" strokeOpacity={0.13 + (1 - nw) * 0.12} strokeWidth={3} fill="none" />
          {nw < 0.5 && <circle cx={x + pw * 0.75} cy={y + rh * 0.6} r={4} fill="#000" opacity={0.2} />}
        </g>,
      );
    }
  }
  const hullVis = clamp01(built / 0.15);
  const sailCol = weathered ? "#BDB29A" : "#EEE2C2";
  return (
    <g>
      {/* mast, yard and sail */}
      <g opacity={rig}>
        <rect x={-9} y={-740} width={18} height={600} rx={6} fill={weathered ? "#5A4A3A" : "#8A6440"} stroke="#2A1A10" strokeWidth={4} />
        <path d="M -300 -690 Q 0 -706 300 -690" stroke="#2A1A10" strokeWidth={14} fill="none" strokeLinecap="round" />
        {sail > 0.05 ? (
          <g>
            <path d={`M -290 -688 Q 0 -700 290 -688 L ${270 + sail * 30} ${-688 + 360 * sail} Q 0 ${-688 + 400 * sail} ${-270 - sail * 30} ${-688 + 360 * sail} Z`} fill={sailCol} stroke="#2A1A10" strokeWidth={5} strokeLinejoin="round" />
            <path d={`M -150 -690 L ${-160} ${-688 + 380 * sail} M 150 -690 L ${160} ${-688 + 380 * sail}`} stroke="#B98A52" strokeWidth={10} opacity={0.6} />
            {weathered && <path d={`M -120 ${-600 + 120 * sail} l 50 10 l -10 40 l -46 -8 z M 120 ${-560 + 100 * sail} l 40 4 l -4 34 l -38 -6 z`} fill="#A2967E" stroke="#2A1A10" strokeWidth={3} />}
          </g>
        ) : (
          <rect x={-280} y={-694} width={560} height={30} rx={14} fill={sailCol} stroke="#2A1A10" strokeWidth={5} />
        )}
        <path d="M 0 -735 L -430 -250 M 0 -735 L 440 -270" stroke="#2A1A10" strokeWidth={3} opacity={0.7} />
      </g>
      {/* oars (behind the hull) */}
      <g opacity={rig}>
        {[-300, -220, -140, -60, 20, 100, 180, 260].map((x, i) => (
          <line key={i} x1={x} y1={-130} x2={x - 70 + ph * 30} y2={80 - Math.abs(ph) * 18} stroke="#6E4E32" strokeWidth={9} strokeLinecap="round" />
        ))}
      </g>
      {/* hull: dark base, then the planks clipped to the hull shape */}
      <defs><clipPath id="hullClip"><path d={HULL} /></clipPath></defs>
      <path d={HULL} fill="#3B2A1C" opacity={hullVis * 0.9} />
      <g clipPath="url(#hullClip)">{planks}</g>
      <path d={HULL} fill="none" stroke="#2A1A10" strokeWidth={6} strokeLinejoin="round" opacity={hullVis} />
      <g opacity={rig}>
        {/* gunwale rail, oar ports, painted eye on the bow, curled stern */}
        <path d="M -380 -160 L 400 -160" stroke="#2A1A10" strokeWidth={8} />
        {[-300, -220, -140, -60, 20, 100, 180, 260].map((x, i) => <circle key={i} cx={x} cy={-128} r={8} fill="#24170E" />)}
        <ellipse cx={372} cy={-92} rx={26} ry={16} fill="#F4EAD2" stroke="#2A1A10" strokeWidth={4} />
        <circle cx={378} cy={-92} r={8} fill="#2A1A10" />
        <path d="M -440 -236 C -470 -280 -430 -320 -400 -296 C -384 -284 -396 -262 -414 -270" stroke="#2A1A10" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M 452 -262 C 470 -300 500 -300 498 -276" stroke="#2A1A10" strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>
      {/* water band hiding the keel, with a gentle ripple */}
      <defs>
        <linearGradient id={`wb-${water.slice(1)}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={water} stopOpacity={0} /><stop offset="18%" stopColor={water} stopOpacity={0.92} />
          <stop offset="82%" stopColor={water} stopOpacity={0.92} /><stop offset="100%" stopColor={water} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`wv-${water.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" /><stop offset="55%" stopColor="#fff" /><stop offset="100%" stopColor="#000" />
        </linearGradient>
        <mask id={`wm-${water.slice(1)}`}><rect x={-560} y={-20} width={1120} height={110} fill={`url(#wv-${water.slice(1)})`} /></mask>
      </defs>
      <path d={`M -560 ${10 + Math.sin(frame * 0.1) * 4} Q -280 ${-4 + Math.sin(frame * 0.1 + 1) * 5} 0 10 T 560 ${10 + Math.sin(frame * 0.1 + 2) * 4} L 560 90 L -560 90 Z`} fill={`url(#wb-${water.slice(1)})`} mask={`url(#wm-${water.slice(1)})`} />
      <path d={`M -460 ${14 + Math.sin(frame * 0.12) * 3} q 60 -10 120 0 M 120 ${16 + Math.sin(frame * 0.12 + 1) * 3} q 70 -10 140 0`} stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={4} fill="none" />
    </g>
  );
};

/** The Seeker's childhood photo: an old sepia snapshot of him on a beach with a toy boat. Size about 360 x 300 units. */
export const Photo: React.FC<{ frame?: number }> = ({ frame = 0 }) => (
  <g>
    <rect x={-180} y={-160} width={360} height={320} rx={6} fill="#F7F1E3" stroke="#3A2A1E" strokeWidth={4} />
    <g style={{ filter: "sepia(0.85) saturate(0.9)" }}>
      <clipPath id="photoClip"><rect x={-160} y={-140} width={320} height={240} /></clipPath>
      <g clipPath="url(#photoClip)">
        <rect x={-160} y={-140} width={320} height={110} fill="#BFD7E6" />
        <rect x={-160} y={-40} width={320} height={50} fill="#7FA9C0" />
        <rect x={-160} y={10} width={320} height={90} fill="#E8D2A6" />
        <g transform="translate(-40 98) scale(0.21) translate(-300 -985)"><Seeker {...SEEKER_POSES.S5} face="SE4" lookY={0} tilt={0} boilSeed={2} /></g>
        <g transform="translate(70 80) scale(0.09)"><Ship frame={frame} progress={1} sail={1} water="#E8D2A6" /></g>
      </g>
    </g>
    <path d="M -150 126 q 60 -6 120 0" stroke="#6A5A48" strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);

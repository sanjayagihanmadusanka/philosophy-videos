import React from "react";

/*
 * Reusable backgrounds for the channel (character bible §7): painterly 2D, soft brush texture, warm
 * natural light, NO ink outlines, and less detail than the characters so they stay dominant.
 * All backgrounds are 1080 x 1920 (9:16). Each accepts `frame` for gentle light animation.
 * Preview PNGs: /backgrounds/*.png (rendered from the BackgroundSheet / Bg* stills).
 */

const W = 1080, H = 1920;

/** Soft painterly finish: a slight blur on shapes plus paper grain over everything. */
export const PaintDefs: React.FC = () => (
  <defs>
    <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="verySoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22" /></filter>
    <filter id="brush" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={3} seed={7} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={18} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feGaussianBlur in="d" stdDeviation="2.5" />
    </filter>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.09 0" />
    </filter>
  </defs>
);
export const Grain: React.FC = () => <rect width={W} height={H} filter="url(#grain)" />;

/** Animated fire: layered flame tongues, gently flickering (no outlines). */
export const Fire: React.FC<{ x: number; y: number; s?: number; frame: number }> = ({ x, y, s = 1, frame }) => {
  const f = (k: number, a: number) => Math.sin(frame * 0.35 + k) * a;
  const flame = (w: number, h: number, k: number, color: string) => (
    <path d={`M ${-w} 0 C ${-w * 0.9} ${-h * 0.4} ${-w * 0.2 + f(k, 8)} ${-h * 0.6} ${f(k + 1, 10)} ${-h + f(k + 2, 14)} C ${w * 0.2 + f(k, 8)} ${-h * 0.6} ${w * 0.9} ${-h * 0.4} ${w} 0 Z`} fill={color} />
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={-60} rx={260} ry={240} fill="#FFB347" opacity={0.22 + f(5, 0.04)} filter="url(#verySoft)" />
      {flame(70, 200, 0, "#E0541F")}
      {flame(52, 160, 2, "#F58A2C")}
      {flame(34, 115, 4, "#FFC857")}
      {flame(18, 70, 6, "#FFF0B0")}
      <path d="M -90 8 L 90 -4 M -80 -6 L 84 12" stroke="#3B2415" strokeWidth={16} strokeLinecap="round" />
    </g>
  );
};

// ------------------------------------------------------------------ cave wall (hook close-up; shadows fall here)
export const BgCaveWall: React.FC<{ frame?: number }> = ({ frame = 0 }) => {
  const fl = 0.85 + Math.sin(frame * 0.4) * 0.06 + Math.sin(frame * 1.3) * 0.03;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <PaintDefs />
      <defs>
        <radialGradient id="wallLight" cx="50%" cy="62%" r="70%">
          <stop offset="0%" stopColor="#B8774A" stopOpacity={fl} />
          <stop offset="55%" stopColor="#6E4128" />
          <stop offset="100%" stopColor="#241309" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#wallLight)" />
      <g filter="url(#brush)" opacity={0.55}>
        <path d="M 0 300 C 200 260 380 340 600 290 C 800 250 940 320 1080 280 L 1080 0 L 0 0 Z" fill="#2E190D" />
        <path d="M 0 1640 C 240 1600 420 1680 640 1630 C 860 1590 980 1660 1080 1620 L 1080 1920 L 0 1920 Z" fill="#2E190D" />
        <ellipse cx={180} cy={900} rx={160} ry={260} fill="#8A5634" opacity={0.6} />
        <ellipse cx={880} cy={1100} rx={190} ry={300} fill="#5A331E" opacity={0.6} />
        <path d="M 320 520 q 60 120 20 260 M 760 640 q -40 140 10 300 M 520 1300 q 80 60 40 200" stroke="#3A2010" strokeWidth={14} fill="none" opacity={0.6} />
      </g>
      <Grain />
    </svg>
  );
};

// ------------------------------------------------------------------ cave interior, storybook cross-section (wide)
export const BgCaveInterior: React.FC<{ frame?: number; fire?: boolean; dark?: number }> = ({ frame = 0, fire = true, dark = 0 }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <PaintDefs />
    <defs>
      <radialGradient id="caveGlow" cx="72%" cy="58%" r="60%">
        <stop offset="0%" stopColor="#9C5A30" />
        <stop offset="60%" stopColor="#4A2816" />
        <stop offset="100%" stopColor="#1A0D06" />
      </radialGradient>
      <radialGradient id="mouth" cx="86%" cy="10%" r="22%">
        <stop offset="0%" stopColor="#FFF3D0" stopOpacity={0.9} />
        <stop offset="100%" stopColor="#FFF3D0" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#caveGlow)" />
    <rect width={W} height={H} fill="url(#mouth)" />
    <g filter="url(#brush)">
      {/* the wall the prisoners face (left), lit by the fire */}
      <path d="M 0 360 C 120 420 200 700 210 1000 C 220 1260 160 1480 0 1600 Z" fill="#A86A3E" opacity={0.85} />
      {/* rock ceiling arch and floor */}
      <path d="M 0 0 L 1080 0 L 1080 240 C 900 330 640 300 420 360 C 240 410 120 330 0 380 Z" fill="#2B160B" />
      <path d="M 0 1560 C 260 1500 520 1540 760 1500 C 900 1480 1000 1500 1080 1480 L 1080 1920 L 0 1920 Z" fill="#3A2213" />
      {/* the low wall / raised way */}
      <path d="M 430 1230 L 1080 1200 L 1080 1300 L 430 1320 Z" fill="#6B4228" />
    </g>
    {fire ? <Fire x={830} y={1190} s={1.1} frame={frame} /> : null}
    <rect width={W} height={H} fill="#0B0603" opacity={dark} />
    <Grain />
  </svg>
);

// ------------------------------------------------------------------ cave ledge (looking down at the prisoners)
export const BgCaveLedge: React.FC<{ frame?: number }> = ({ frame = 0 }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <PaintDefs />
    <defs>
      <linearGradient id="depth" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#B86A35" stopOpacity={0.85 + Math.sin(frame * 0.4) * 0.08} />
        <stop offset="45%" stopColor="#5A2F18" />
        <stop offset="100%" stopColor="#1E0F07" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#depth)" />
    <g filter="url(#brush)">
      <path d="M 0 0 L 1080 0 L 1080 420 C 820 520 300 480 0 560 Z" fill="#24120A" />
      {/* silhouettes of the seated prisoners far below */}
      {[200, 330, 460, 590].map((x, i) => (
        <g key={i} opacity={0.55}><ellipse cx={x} cy={1500} rx={46} ry={70} fill="#2A160C" /><circle cx={x} cy={1415} r={34} fill="#2A160C" /></g>
      ))}
      {/* the ledge they stand on (foreground) */}
      <path d="M 0 1180 C 260 1140 560 1170 820 1130 C 940 1112 1020 1120 1080 1110 L 1080 1920 L 0 1920 Z" fill="#5C3A22" />
      <path d="M 0 1180 C 260 1140 560 1170 820 1130 C 940 1112 1020 1120 1080 1110 L 1080 1170 C 800 1200 300 1220 0 1240 Z" fill="#8C5E38" />
    </g>
    <Grain />
  </svg>
);

// ------------------------------------------------------------------ the steep ascent towards the light
export const BgCaveAscent: React.FC<{ frame?: number }> = ({ frame = 0 }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <PaintDefs />
    <defs>
      <radialGradient id="opening" cx="70%" cy="8%" r="55%">
        <stop offset="0%" stopColor="#FFFDF3" />
        <stop offset="18%" stopColor="#FFE7A8" />
        <stop offset="55%" stopColor="#8E5C34" />
        <stop offset="100%" stopColor="#2A170C" />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#opening)" />
    <g filter="url(#brush)">
      <path d="M 0 0 L 420 0 C 360 300 260 700 0 980 Z" fill="#2A170C" opacity={0.9} />
      <path d="M 1080 380 C 900 700 860 1100 1080 1400 Z" fill="#3A2213" opacity={0.85} />
      {/* rugged path rising from bottom-left to the opening */}
      <path d="M 0 1920 L 0 1560 C 260 1420 420 1160 560 900 C 640 760 700 520 760 300 L 860 300 C 820 560 760 820 680 1040 C 560 1340 380 1620 340 1920 Z" fill="#9A6A40" />
      <path d="M 120 1700 L 200 1680 M 300 1420 L 380 1400 M 470 1130 L 540 1110 M 600 860 L 660 840 M 700 600 L 750 586" stroke="#6E4628" strokeWidth={14} strokeLinecap="round" />
    </g>
    <ellipse cx={760} cy={150} rx={300 + Math.sin(frame * 0.1) * 10} ry={220} fill="#FFFBEA" opacity={0.6} filter="url(#verySoft)" />
    <Grain />
  </svg>
);

// ------------------------------------------------------------------ sunlit Greek hillside with olive trees and a still pool
export const BgHillside: React.FC<{ frame?: number }> = ({ frame = 0 }) => {
  const sway = Math.sin(frame * 0.08) * 4;
  const olive = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -10 0 C -14 -80 6 -140 -4 -220 L 12 -220 C 20 -150 6 -80 14 0 Z" fill="#6B4E36" />
      <g transform={`rotate(${sway * 0.4} 0 -220)`}>
        <ellipse cx={-60} cy={-250} rx={90} ry={60} fill="#7D8F5A" />
        <ellipse cx={50} cy={-270} rx={100} ry={66} fill="#8FA066" />
        <ellipse cx={-4} cy={-320} rx={92} ry={60} fill="#9DAE73" />
        <ellipse cx={30} cy={-230} rx={70} ry={40} fill="#6E804F" />
      </g>
    </g>
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <PaintDefs />
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8FB8D8" />
          <stop offset="45%" stopColor="#F6D7A4" />
          <stop offset="70%" stopColor="#F4B97C" />
        </linearGradient>
        <linearGradient id="pool" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9EC2D6" />
          <stop offset="100%" stopColor="#6C95AE" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      <circle cx={540} cy={520} r={110} fill="#FFF4D6" />
      <circle cx={540} cy={520} r={260} fill="#FFE6A8" opacity={0.45} filter="url(#verySoft)" />
      <g filter="url(#brush)">
        <path d="M 0 1040 C 220 940 420 980 620 930 C 820 880 960 940 1080 900 L 1080 1920 L 0 1920 Z" fill="#B9A86E" />
        <path d="M 0 1180 C 260 1110 520 1160 760 1100 C 900 1070 1000 1090 1080 1080 L 1080 1920 L 0 1920 Z" fill="#A3A060" />
        <path d="M 0 1420 C 300 1380 640 1420 1080 1370 L 1080 1920 L 0 1920 Z" fill="#8E9452" />
        {/* still pool reflecting the sky */}
        <ellipse cx={560} cy={1640} rx={360} ry={110} fill="url(#pool)" />
        <ellipse cx={420} cy={1630} rx={70} ry={26} fill="#7D8F5A" opacity={0.55} />
      </g>
      {olive(240, 1300, 1.2)}
      {olive(900, 1150, 0.8)}
      <path d={`M ${330 + Math.sin(frame * 0.2) * 20} 1650 q 40 -8 80 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.5} fill="none" />
      <Grain />
    </svg>
  );
};

// ------------------------------------------------------------------ the Seeker's bedroom: night / predawn / sunrise
export const BgBedroom: React.FC<{ frame?: number; time?: "night" | "predawn" | "sunrise"; wallShadows?: number }> = ({ frame = 0, time = "night", wallShadows = 0 }) => {
  const pal = {
    night: { wall: "#3A4560", wall2: "#2A3249", sky1: "#1B2238", sky2: "#2D3A5C", floor: "#2B2A35", light: 0.15 },
    predawn: { wall: "#56637E", wall2: "#44506A", sky1: "#46588A", sky2: "#9FA9C8", floor: "#3F3F4C", light: 0.3 },
    sunrise: { wall: "#E6C49A", wall2: "#D3AD82", sky1: "#F7C98A", sky2: "#FFE7B8", floor: "#B48C68", light: 0.8 },
  }[time];
  const twinkle = (i: number) => 0.5 + Math.sin(frame * 0.2 + i) * 0.3;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <PaintDefs />
      <defs>
        <linearGradient id="win" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.sky1} />
          <stop offset="100%" stopColor={pal.sky2} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={pal.wall} />
      <rect x={0} y={1380} width={W} height={540} fill={pal.floor} />
      <g filter="url(#brush)">
        {/* window with a softened skyline (left) */}
        <rect x={80} y={420} width={420} height={560} fill="url(#win)" />
        {time === "sunrise" && <circle cx={360} cy={760} r={70} fill="#FFF2C4" />}
        <path d="M 80 860 L 140 860 L 140 780 L 200 780 L 200 840 L 260 840 L 260 740 L 330 740 L 330 820 L 400 820 L 400 760 L 450 760 L 450 850 L 500 850 L 500 980 L 80 980 Z" fill={time === "sunrise" ? "#C79A72" : "#1E2436"} />
        {time !== "sunrise" && [150, 220, 290, 360, 420].map((x, i) => <rect key={i} x={x} y={800 + (i % 2) * 30} width={10} height={14} fill="#FFD98A" opacity={twinkle(i)} />)}
        <path d="M 70 410 L 510 410 L 510 990 L 70 990 Z" fill="none" stroke={pal.wall2} strokeWidth={22} />
        {/* door frame (right) for the Philosopher's entrance */}
        <rect x={760} y={560} width={260} height={830} fill={time === "night" ? "#E7B977" : pal.wall2} opacity={time === "night" ? 0.85 : 1} />
        <path d="M 750 550 L 1030 550 L 1030 1390 L 750 1390 Z" fill="none" stroke={pal.wall2} strokeWidth={20} />
        {/* bed (lower left) and bedside table */}
        <path d="M 40 1300 L 640 1300 L 640 1500 L 40 1500 Z" fill={time === "sunrise" ? "#8C6B52" : "#4B3F48"} />
        <path d="M 60 1220 C 200 1190 460 1200 640 1230 L 640 1330 L 60 1330 Z" fill={time === "sunrise" ? "#E9D9C0" : "#6E7894"} />
        <rect x={40} y={1150} width={40} height={350} fill={time === "sunrise" ? "#7A5A42" : "#3A3038"} />
        <rect x={660} y={1250} width={150} height={150} fill={time === "sunrise" ? "#9A7556" : "#3E3540"} />
      </g>
      {/* window light patch and optional moving shadow-shapes from the phone glow */}
      <path d="M 560 1420 L 980 1420 L 1080 1920 L 420 1920 Z" fill="#FFF1C8" opacity={pal.light * 0.35} filter="url(#verySoft)" />
      {wallShadows > 0 && (
        <g opacity={wallShadows * 0.35} filter="url(#soft)">
          <ellipse cx={420 + Math.sin(frame * 0.07) * 60} cy={1080} rx={60} ry={90} fill="#0E1220" />
          <rect x={560 + Math.cos(frame * 0.05) * 50} y={1020} width={46} height={80} rx={8} fill="#0E1220" />
          <path d={`M ${300 + Math.sin(frame * 0.09) * 40} 1160 l 60 -60 l 60 60 z`} fill="#0E1220" />
        </g>
      )}
      <Grain />
    </svg>
  );
};

import React from "react";
import { C } from "./palette";
import { ellipsePts, scallop, scallopVar, smooth, Pt } from "./geometry";

/** Rhubarb Lip Sync mouth shapes (A–H, X). */
export type MouthShape = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "X";
export type EyeMode = "oval" | "wide" | "closedHappy" | "closedCalm" | "sad";
export type MouthMode = "hidden" | "smile" | "calm" | "shout" | "o" | "frown" | "speak";

export type Face = {
  /** brow heights: inner and outer ends, relative to neutral (negative = up) */
  browInner: number;
  browOuter: number;
  browArch?: number;
  eyes: EyeMode;
  mouth: MouthMode;
};

export type HeadProps = {
  face: Face;
  /** Rhubarb mouth cue; overrides face.mouth when face.mouth === "speak" or a cue is given */
  mouthCue?: MouthShape;
  /** -1 (towards viewer's left) .. 1 (towards viewer's right) */
  turn?: number;
  lookX?: number;
  lookY?: number;
  /** 0 = open, 1 = fully closed */
  blink?: number;
};

const CX = 300;

// ---------------------------------------------------------------- hair (fixed shapes, seeded jitter)
// Hair mass: top and sides only, falling to about ear/jaw level (the beard covers the rest)
// (the outline ends low on both sides, behind the beard, so no corners show beside the jaw)
// Hair: wavy, irregular silhouette (master sheet): big volume on top, parted in the middle,
// loose locks at the sides ending around ear level. Alternating radii give uneven waves.
const wavy = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, amp: number[]): Pt[] => {
  const n = amp.length;
  return amp.map((k, i) => {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as Pt;
  });
};
// Hand-placed outline (clockwise from the left lock): big rounded waves on top, smaller locks
// flicking out at ear level; the outline closes behind the beard.
const HAIR_PTS: Pt[] = [
  [214, 264], [194, 238], [198, 200], [184, 162], [204, 118], [244, 84], [292, 64],
  [340, 68], [384, 94], [412, 134], [408, 178], [418, 214], [404, 248], [386, 266],
];
const HAIR_BULGE = [0.58, 0.7, 0.56, 0.74, 0.68, 0.72, 0.64, 0.74, 0.62, 0.7, 0.56, 0.64, 0.58];
const HAIR_BACK_D = scallopVar(HAIR_PTS, HAIR_BULGE, false) + " L 350 240 L 250 240 Z";

const fringe = (t: number): string => {
  const o = t * 6;
  const top = wavy(CX + o, 196, 102, 108, 198, 342, [1.0, 1.05, 1.0, 1.06, 1.01, 1.05, 1.0, 1.06, 1.0, 1.05, 1.0]);
  const hairline: Pt[] = [
    [388 + o, 204], [384 + o, 176], [366 + o, 158], [356 + o, 140], [334 + o, 136], [318 + o, 146], [304 + o, 128],
    [296 + o, 128], [282 + o, 146], [266 + o, 136], [244 + o, 140], [234 + o, 158], [216 + o, 176], [212 + o, 204],
  ];
  return smooth([...top, ...hairline], true, 0.55);
};

/** Wavy side locks falling over the tops of the ears. */
const sideLock = (side: -1 | 1, t: number): string => {
  const x = CX + side * 98 + t * 4;
  return smooth([[x - side * 12, 176], [x + side * 14, 188], [x + side * 18, 220], [x + side * 24, 250], [x + side * 8, 258], [x - side * 2, 236], [x - side * 8, 206]], true, 0.5);
};

// ---------------------------------------------------------------- brows / eyes / mouth
const Brow: React.FC<{ side: -1 | 1; inner: number; outer: number; arch: number; ox: number }> = ({ side, inner, outer, arch, ox }) => {
  const xi = CX + ox + side * 12, xo = CX + ox + side * 50;
  const yi = 176 + inner, yo = 170 + outer;
  const mx = (xi + xo) / 2, my = (yi + yo) / 2 - 7 - arch;
  // tapered: thick at the inner end, thinner at the outer end
  const d = `M ${xi} ${yi - 6} Q ${mx} ${my - 6} ${xo} ${yo - 3} Q ${xo + side * 3} ${yo + 1} ${xo} ${yo + 2}`
    + ` Q ${mx} ${my + 5} ${xi} ${yi + 6} Q ${xi - side * 3} ${yi} ${xi} ${yi - 6} Z`;
  return <path d={d} fill={C.hairDark} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />;
};

const Eye: React.FC<{ x: number; y: number; mode: EyeMode; blink: number; lx: number; ly: number }> = ({ x, y, mode, blink, lx, ly }) => {
  if (mode === "closedHappy")
    return <path d={`M ${x - 11} ${y + 4} Q ${x} ${y - 11} ${x + 11} ${y + 4}`} fill="none" stroke={C.stick} strokeWidth={6} strokeLinecap="round" />;
  if (mode === "closedCalm")
    return <path d={`M ${x - 11} ${y} Q ${x} ${y + 8} ${x + 11} ${y}`} fill="none" stroke={C.stick} strokeWidth={6} strokeLinecap="round" />;
  if (mode === "wide") {
    const s = Math.max(0.08, 1 - blink);
    return (
      <g transform={`translate(${x} ${y}) scale(1 ${s}) translate(${-x} ${-y})`}>
        <ellipse cx={x} cy={y} rx={16} ry={18} fill={C.eyeWhite} stroke={C.ink} strokeWidth={3} />
        <circle cx={x + lx * 4} cy={y + 1 + ly * 4} r={6.5} fill={C.stick} />
      </g>
    );
  }
  const rx = mode === "sad" ? 7.5 : 8.5, ry = mode === "sad" ? 12 : 14;
  const yy = mode === "sad" ? y + 3 : y;
  const s = Math.max(0.08, 1 - blink);
  return <ellipse cx={x + lx * 3} cy={yy + ly * 3} rx={rx} ry={ry * s} fill={C.stick} />;
};

const Mouth: React.FC<{ x: number; y: number; mode: MouthMode; cue?: MouthShape }> = ({ x, y, mode, cue }) => {
  // Shapes sit just under the moustache; most of the time the moustache hides the lips (bible: E1).
  const shape = cue ?? (mode === "speak" ? "X" : undefined);
  const dark = (rx: number, ry: number, dy = 0) => <ellipse cx={x} cy={y + dy} rx={rx} ry={ry} fill={C.mouth} stroke={C.ink} strokeWidth={2} />;
  if (shape) {
    switch (shape) {
      case "A": case "X": return null;
      case "B": return <g>{dark(10, 4)}<rect x={x - 8} y={y - 4} width={16} height={3} fill={C.teeth} /></g>;
      case "C": return <g>{dark(12, 8, 2)}<rect x={x - 9} y={y - 5} width={18} height={4} fill={C.teeth} /></g>;
      case "D": return <g>{dark(15, 12, 4)}<rect x={x - 11} y={y - 6} width={22} height={5} fill={C.teeth} /><ellipse cx={x} cy={y + 11} rx={8} ry={4} fill={C.tongue} /></g>;
      case "E": return dark(9, 8, 2);
      case "F": return dark(6, 5, 1);
      case "G": return <g>{dark(10, 4)}<rect x={x - 8} y={y - 1} width={16} height={4} fill={C.teeth} /></g>;
      case "H": return <g>{dark(12, 9, 2)}<ellipse cx={x} cy={y + 2} rx={6} ry={4} fill={C.tongue} /></g>;
    }
  }
  switch (mode) {
    case "smile":
      return <path d={`M ${x - 20} ${y - 4} Q ${x} ${y + 20} ${x + 20} ${y - 4} Q ${x} ${y + 4} ${x - 20} ${y - 4} Z`} fill={C.teeth} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />;
    case "shout":
      return <g>{dark(18, 15, 6)}<path d={`M ${x - 14} ${y - 3} L ${x + 14} ${y - 3} L ${x + 12} ${y + 3} L ${x - 12} ${y + 3} Z`} fill={C.teeth} /><path d={`M ${x - 10} ${y + 17} L ${x + 10} ${y + 17}`} stroke={C.teeth} strokeWidth={3} /></g>;
    case "o":
      return dark(8, 9, 3);
    case "calm":
      return <path d={`M ${x - 13} ${y + 1} Q ${x} ${y + 10} ${x + 13} ${y + 1}`} fill="none" stroke={C.mouth} strokeWidth={5} strokeLinecap="round" />;
    case "frown":
      return <path d={`M ${x - 9} ${y + 6} Q ${x} ${y - 1} ${x + 9} ${y + 6}`} fill="none" stroke={C.mouth} strokeWidth={5} strokeLinecap="round" />;
    default:
      return null;
  }
};

// ---------------------------------------------------------------- front / three-quarter head
export const PhilosopherHead: React.FC<HeadProps> = ({ face, mouthCue, turn = 0, lookX = 0, lookY = 0, blink = 0 }) => {
  const t = Math.max(-1, Math.min(1, turn));
  const ox = t * 14; // facial features shift with the turn
  const faceD = smooth([
    [CX + t * 4, 100], [CX + 62 + t * 2, 112], [CX + 88 - Math.max(0, t) * 6, 172], [CX + 84, 240],
    [CX + 52 + t * 6, 294], [CX + t * 8, 310], [CX - 52 + t * 6, 294], [CX - 84, 240],
    [CX - 88 + Math.min(0, t) * -6, 172], [CX - 62 + t * 2, 112],
  ]);
  const earL: Pt = [CX - 87 + Math.max(0, t) * 8, 218];
  const earR: Pt = [CX + 87 + Math.min(0, t) * 8, 218];
  const beardOuter: Pt[] = [
    [CX - 86, 200], [CX - 90, 236], [CX - 80, 272], [CX - 58, 302], [CX - 30, 324],
    [CX + t * 9, 342], [CX + 30, 324], [CX + 58, 302], [CX + 80, 272], [CX + 90, 236], [CX + 86, 200],
  ];
  const beardInner: Pt[] = [
    [CX + 74 + ox * 0.3, 208], [CX + 64 + ox * 0.6, 240], [CX + 38 + ox, 256], [CX + ox, 260],
    [CX - 38 + ox, 256], [CX - 64 + ox * 0.6, 240], [CX - 74 + ox * 0.3, 208],
  ];
  const beardD = scallop(beardOuter, 0.75, false)
    + ` L ${beardInner[0][0]} ${beardInner[0][1]}`
    + beardInner.slice(1).map(([x, y]) => ` L ${x.toFixed(1)} ${y.toFixed(1)}`).join("") + " Z";
  const mx = CX + ox, my = 252;
  const moustache = `M ${mx} ${my - 4} C ${mx - 16} ${my - 10} ${mx - 34} ${my - 6} ${mx - 44} ${my + 12}`
    + ` C ${mx - 30} ${my + 6} ${mx - 14} ${my + 6} ${mx} ${my + 4}`
    + ` C ${mx + 14} ${my + 6} ${mx + 30} ${my + 6} ${mx + 44} ${my + 12}`
    + ` C ${mx + 34} ${my - 6} ${mx + 16} ${my - 10} ${mx} ${my - 4} Z`;
  const ex = 28, ey = 200;
  return (
    <g>
      {/* hair behind the head */}
      <path d={HAIR_BACK_D} fill={C.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 204 214 q 10 -14 2 -30 M 396 214 q -10 -14 -2 -30 M 206 252 q 8 -8 6 -22 M 394 252 q -8 -8 -6 -22" fill="none" stroke={C.hairDark} strokeWidth={3.5} strokeLinecap="round" />
      <path d="M 224 156 c -10 10 -6 26 8 26 M 210 224 c -8 8 -4 22 8 22 M 380 166 c 10 10 6 26 -8 26 M 392 230 c 8 8 4 22 -8 22"
        fill="none" stroke={C.hairDark} strokeWidth={4} strokeLinecap="round" />
      <path d="M 232 204 c -6 -10 0 -22 12 -22 M 370 206 c 6 -10 0 -22 -12 -22" fill="none" stroke={C.hairLight} strokeWidth={3.5} strokeLinecap="round" />
      {/* ears */}
      {[earL, earR].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={14} ry={21} fill={C.skin} stroke={C.ink} strokeWidth={5} />
          <path d={`M ${x + (i ? -3 : 3)} ${y - 10} q ${i ? 7 : -7} 10 0 20`} fill="none" stroke={C.skinShade} strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
      {/* face */}
      <path d={faceD} fill={C.skin} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${CX + 60} 150 Q ${CX + 76} 200 ${CX + 62} 240`} fill="none" stroke={C.skinShade} strokeWidth={10} strokeLinecap="round" opacity={0.55} />
      {/* beard, then mouth (between beard and moustache), then moustache */}
      <path d={beardD} fill={C.beard} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${CX - 50} 270 q 10 18 4 34 M ${CX - 20} 286 q 6 16 2 30 M ${CX + 22} 286 q -6 16 -2 30 M ${CX + 50} 270 q -10 18 -4 34 M ${CX - 70} 230 q 6 16 0 30 M ${CX + 70} 230 q -6 16 0 30`}
        fill="none" stroke={C.hairDark} strokeWidth={3} strokeLinecap="round" />
      <path d={`M ${CX - 36} 300 q 6 8 2 16 M ${CX + 8} 306 q 4 8 0 16 M ${CX + 40} 296 q -6 8 -2 14`} fill="none" stroke={C.hairLight} strokeWidth={2.5} strokeLinecap="round" />
      <Mouth x={mx} y={my + 14} mode={face.mouth} cue={mouthCue} />
      <path d={moustache} fill={C.beard} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
      {/* nose */}
      <path d={`M ${CX + ox * 1.3 - 1} 206 Q ${CX + ox * 1.3 + 8} 224 ${CX + ox * 1.3 + 3} 232 Q ${CX + ox * 1.3 - 3} 236 ${CX + ox * 1.3 - 9} 231`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      {/* eyes and brows */}
      <Eye x={CX - ex + ox} y={ey} mode={face.eyes} blink={blink} lx={lookX} ly={lookY} />
      <Eye x={CX + ex + ox} y={ey} mode={face.eyes} blink={blink} lx={lookX} ly={lookY} />
      <Brow side={-1} inner={face.browInner} outer={face.browOuter} arch={face.browArch ?? 0} ox={ox} />
      <Brow side={1} inner={face.browInner} outer={face.browOuter} arch={face.browArch ?? 0} ox={ox} />
      {/* fringe on top */}
      <path d={fringe(t)} fill={C.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${236 + t * 6} 140 q 18 -22 46 -24 M ${318 + t * 6} 116 q 30 2 46 24 M ${222 + t * 6} 176 q 2 -18 14 -28 M ${380 + t * 6} 176 q -2 -18 -14 -28`}
        fill="none" stroke={C.hairLight} strokeWidth={3.5} strokeLinecap="round" />
      <path d={`M ${246 + t * 6} 92 q 24 -18 54 -14 M ${304 + t * 6} 80 q 32 -2 54 18 M ${210 + t * 6} 128 q 6 -14 18 -22 M ${392 + t * 6} 128 q -6 -14 -18 -22`}
        fill="none" stroke={C.hairDark} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
};

// ---------------------------------------------------------------- side profile (facing viewer's right), for walking P6
export const PhilosopherHeadProfile: React.FC<{ face: Face; mouthCue?: MouthShape; blink?: number }> = ({ face, mouthCue, blink = 0 }) => {
  // same hand-placed curls as the front view, seen from the side (volume at the back of the head)
  const hairBack = scallopVar([[266, 266], [236, 244], [216, 208], [208, 166], [226, 124], [262, 92], [306, 76], [348, 82], [378, 108]],
    [0.6, 0.7, 0.58, 0.72, 0.68, 0.72, 0.64, 0.7], false) + " L 340 150 L 300 220 Z";
  const faceD = smooth([
    [318, 104], [352, 114], [376, 150], [382, 186], [386, 204], [404, 226], [392, 236], [388, 252],
    [372, 292], [334, 312], [296, 296], [276, 240], [276, 160],
  ]);
  const beard = scallop([[300, 210], [286, 250], [292, 292], [316, 322], [352, 340], [380, 326], [392, 298], [394, 262]], 0.72, false) + " L 372 256 L 338 240 L 316 214 Z";
  const s = Math.max(0.08, 1 - blink);
  return (
    <g>
      <path d={hairBack} fill={C.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={faceD} fill={C.skin} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={300} cy={218} rx={13} ry={20} fill={C.skin} stroke={C.ink} strokeWidth={5} />
      <path d={scallop([[290, 182], [312, 196], [314, 232], [298, 250], [282, 226]], 0.55)} fill={C.hair} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={beard} fill={C.beard} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {mouthCue && mouthCue !== "A" && mouthCue !== "X" ? <ellipse cx={384} cy={266} rx={6} ry={mouthCue === "D" ? 8 : 5} fill={C.mouth} /> : null}
      <path d="M 398 248 C 386 240 368 244 356 260 C 370 256 384 256 398 258 Z" fill={C.beard} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 392 200 Q 398 222 402 228" fill="none" stroke={C.ink} strokeWidth={0} />
      <ellipse cx={362} cy={196} rx={7.5} ry={13 * s} fill={C.stick} />
      <path d={`M 340 ${170 + face.browInner * 0.4} Q 358 ${162 + face.browOuter * 0.4} 378 ${172 + face.browInner * 0.8}`} fill="none" stroke={C.hairDark} strokeWidth={9} strokeLinecap="round" />
      <path d={scallop([[300, 96], [340, 92], [370, 110], [384, 140], [368, 148], [352, 136], [330, 140], [312, 150]], 0.55)}
        fill={C.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

// ---------------------------------------------------------------- expression presets (character bible E1–E6)
export const EXPRESSIONS: Record<string, Face> = {
  E1: { browInner: 6, browOuter: -2, eyes: "oval", mouth: "hidden" }, // serious / neutral (default)
  E2: { browInner: 12, browOuter: -8, eyes: "oval", mouth: "shout" }, // angry / shouting
  E3: { browInner: -6, browOuter: -4, browArch: 4, eyes: "closedHappy", mouth: "smile" }, // joyful laugh
  E4: { browInner: -18, browOuter: -16, browArch: 6, eyes: "wide", mouth: "o" }, // shocked / surprised
  E5: { browInner: -14, browOuter: 4, eyes: "sad", mouth: "frown" }, // worried / sad
  E6: { browInner: -2, browOuter: 0, browArch: 2, eyes: "closedCalm", mouth: "hidden" }, // contemplative
};

import React from "react";
import { C } from "./palette";
import { Pt, scallopVar, smooth } from "./geometry";
import { Arm, ArmRig, Capsule, InkDefs, Sandal } from "./Philosopher";
import { MouthShape } from "./PhilosopherHead";

/*
 * THE SEEKER: rig v0.1 (pending approval)
 * Source: character bible §5 (provisional) and the "Supporting Characters" panel of the master sheet.
 * Young teenage boy, about 3 heads tall, curly warm-brown hair, round face, big round eyes with whites,
 * no beard, cream knee-length tunic, slate-blue sash over his LEFT shoulder (viewer's right), sandals.
 * Same 600 x 1000 unit space as the Philosopher (feet at y ≈ 985), so they share one scale.
 */

export const S = {
  skin: "#F9B070",
  skinShade: "#E39557",
  hair: "#6B3415",
  hairDark: "#3A1C0B",
  hairLight: "#9A5A2C",
  tunic: "#F4D6A8",
  tunicShade: "#E2BC86",
  sash: "#59627B",
  sashDark: "#4A5165",
  sashLight: "#6E7894",
};

export type SeekerEyes = "open" | "wide" | "happy" | "squint";
export type SeekerMouth = "smile" | "o" | "frown" | "flat" | "grin" | "grimace" | "speak";
export type SeekerFace = { brow: number; browTilt: number; eyes: SeekerEyes; mouth: SeekerMouth };

export const SEEKER_EXPRESSIONS: Record<string, SeekerFace> = {
  SE1: { brow: -2, browTilt: 0, eyes: "open", mouth: "smile" }, // curious (default)
  SE2: { brow: -12, browTilt: 2, eyes: "wide", mouth: "o" }, // surprised
  SE3: { brow: -4, browTilt: 9, eyes: "open", mouth: "frown" }, // worried / sad
  SE4: { brow: -6, browTilt: 0, eyes: "happy", mouth: "grin" }, // delighted
  SE5: { brow: 0, browTilt: -6, eyes: "open", mouth: "flat" }, // confused / sceptical
  SE6: { brow: -10, browTilt: 4, eyes: "wide", mouth: "smile" }, // realisation ("aha")
};

const CX = 300, HY = 330; // head centre

const SeekerMouthShape: React.FC<{ x: number; y: number; mode: SeekerMouth; cue?: MouthShape }> = ({ x, y, mode, cue }) => {
  const dark = (rx: number, ry: number, dy = 0) => <ellipse cx={x} cy={y + dy} rx={rx} ry={ry} fill={C.mouth} stroke={C.ink} strokeWidth={4} />;
  const line = (d: string) => <path d={d} fill="none" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" />;
  if (cue) {
    switch (cue) {
      case "A": return line(`M ${x - 12} ${y} L ${x + 12} ${y}`);
      case "X": return line(`M ${x - 13} ${y} Q ${x} ${y + 4} ${x + 13} ${y}`);
      case "B": return <g>{dark(13, 5)}<rect x={x - 10} y={y - 5} width={20} height={4} fill={C.teeth} /></g>;
      case "C": return <g>{dark(14, 10, 2)}<rect x={x - 10} y={y - 7} width={20} height={5} fill={C.teeth} /></g>;
      case "D": return <g>{dark(17, 15, 5)}<rect x={x - 12} y={y - 9} width={24} height={6} fill={C.teeth} /><ellipse cx={x} cy={y + 13} rx={9} ry={5} fill={C.tongue} /></g>;
      case "E": return dark(10, 10, 2);
      case "F": return dark(7, 6, 1);
      case "G": return <g>{dark(12, 5)}<rect x={x - 9} y={y - 2} width={18} height={5} fill={C.teeth} /></g>;
      case "H": return <g>{dark(14, 11, 2)}<ellipse cx={x} cy={y + 4} rx={7} ry={5} fill={C.tongue} /></g>;
    }
  }
  switch (mode) {
    case "o": return dark(11, 13, 4);
    case "frown": return line(`M ${x - 13} ${y + 6} Q ${x} ${y - 3} ${x + 13} ${y + 6}`);
    case "flat": return line(`M ${x - 12} ${y + 2} L ${x + 10} ${y - 2}`);
    case "grin": return <path d={`M ${x - 22} ${y - 4} Q ${x} ${y + 24} ${x + 22} ${y - 4} Q ${x} ${y + 4} ${x - 22} ${y - 4} Z`} fill={C.teeth} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />;
    case "grimace": return <g><rect x={x - 16} y={y - 6} width={32} height={12} rx={5} fill={C.teeth} stroke={C.ink} strokeWidth={4} /><path d={`M ${x - 14} ${y} L ${x + 14} ${y}`} stroke={C.ink} strokeWidth={2} /></g>;
    case "speak": return line(`M ${x - 13} ${y} Q ${x} ${y + 4} ${x + 13} ${y}`);
    default: return line(`M ${x - 14} ${y - 2} Q ${x} ${y + 9} ${x + 14} ${y - 2}`); // smile
  }
};

export const SeekerHead: React.FC<{ face: SeekerFace; mouthCue?: MouthShape; turn?: number; lookX?: number; lookY?: number; blink?: number }> = ({ face, mouthCue, turn = 0, lookX = 0, lookY = 0, blink = 0 }) => {
  const t = Math.max(-1, Math.min(1, turn));
  const ox = t * 14;
  const hair = scallopVar(
    [[212, 372], [196, 336], [200, 292], [190, 254], [214, 214], [254, 186], [300, 174], [346, 182], [384, 208], [410, 246], [404, 288], [412, 330], [394, 368]],
    [0.62, 0.7, 0.6, 0.74, 0.7, 0.74, 0.66, 0.72, 0.64, 0.7, 0.6, 0.66], false) + " L 340 350 L 260 350 Z";
  const fringe = scallopVar(
    [[214, 300], [220, 252], [252, 220], [300, 206], [348, 220], [382, 252], [388, 300], [366, 276], [340, 262], [318, 272], [298, 256], [276, 270], [252, 262], [232, 280]].map(([x, y]) => [x + t * 6, y] as Pt),
    [0.6, 0.66, 0.62, 0.66, 0.62, 0.6, 0.55, 0.62, 0.55, 0.62, 0.55, 0.62, 0.55, 0.6]);
  const faceD = smooth([[CX + t * 4, 232], [CX + 64, 246], [CX + 92, 300], [CX + 86, 368], [CX + 50, 414], [CX + t * 6, 428], [CX - 50, 414], [CX - 86, 368], [CX - 92, 300], [CX - 64, 246]]);
  const sEye = Math.max(0.08, 1 - blink);
  const eye = (x: number) => {
    if (face.eyes === "happy") return <path d={`M ${x - 13} ${HY + 4} Q ${x} ${HY - 12} ${x + 13} ${HY + 4}`} fill="none" stroke={C.stick} strokeWidth={5} strokeLinecap="round" />;
    if (face.eyes === "squint") return <path d={`M ${x - 14} ${HY - 2} L ${x + 14} ${HY + 2}`} fill="none" stroke={C.stick} strokeWidth={5} strokeLinecap="round" />;
    const ry = face.eyes === "wide" ? 22 : 19, rx = face.eyes === "wide" ? 18 : 16;
    return (
      <g transform={`translate(${x} ${HY}) scale(1 ${sEye}) translate(${-x} ${-HY})`}>
        <ellipse cx={x} cy={HY} rx={rx} ry={ry} fill={C.eyeWhite} stroke={C.ink} strokeWidth={4} />
        <circle cx={x + lookX * 6} cy={HY + 2 + lookY * 6} r={face.eyes === "wide" ? 7 : 8.5} fill={C.stick} />
        <circle cx={x + lookX * 6 - 2.5} cy={HY - 1 + lookY * 6} r={2.2} fill="#fff" />
      </g>
    );
  };
  const brow = (side: -1 | 1) => {
    const xi = CX + ox + side * 14, xo = CX + ox + side * 50;
    const yi = 290 + face.brow - face.browTilt, yo = 286 + face.brow + face.browTilt * 0.3;
    return <path d={`M ${xi} ${yi} Q ${(xi + xo) / 2} ${Math.min(yi, yo) - 8} ${xo} ${yo}`} fill="none" stroke={S.hairDark} strokeWidth={7} strokeLinecap="round" />;
  };
  return (
    <g>
      <path d={hair} fill={S.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {[[210 + Math.max(0, t) * 8, 338], [390 + Math.min(0, t) * 8, 338]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={15} ry={21} fill={S.skin} stroke={C.ink} strokeWidth={5} />
      ))}
      <path d={faceD} fill={S.skin} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${CX + 66} 280 Q ${CX + 84} 330 ${CX + 64} 380`} fill="none" stroke={S.skinShade} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
      {eye(CX - 34 + ox)}
      {eye(CX + 34 + ox)}
      {brow(-1)}
      {brow(1)}
      <path d={`M ${CX + ox * 1.3 - 1} 342 Q ${CX + ox * 1.3 + 8} 360 ${CX + ox * 1.3 + 2} 366 Q ${CX + ox * 1.3 - 4} 369 ${CX + ox * 1.3 - 9} 364`} fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
      <SeekerMouthShape x={CX + ox} y={396} mode={face.mouth} cue={mouthCue} />
      <path d={fringe} fill={S.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${244 + t * 6} 232 q 18 -16 38 -12 M ${324 + t * 6} 222 q 22 2 34 18 M ${228 + t * 6} 262 q 4 -14 16 -20`} fill="none" stroke={S.hairLight} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
};

// ------------------------------------------------------------------ body
export type SeekerPose = {
  L: Arm; R: Arm;
  face?: string | SeekerFace;
  turn?: number; tilt?: number; lookX?: number; lookY?: number;
  lean?: number; // whole-body lean (degrees), e.g. stumbling
  prop?: "phone" | null;
  shackles?: boolean;
  mouthCue?: MouthShape;
  /** draw the arms over the head (hand to mouth, shielding the eyes) */
  armsFront?: boolean;
};
const SL: Pt = [262, 472], SR: Pt = [338, 472];

export const Seeker: React.FC<SeekerPose & { blink?: number; boilSeed?: number; breathe?: number }> = (p) => {
  const face: SeekerFace = typeof p.face === "string" || !p.face ? SEEKER_EXPRESSIONS[(p.face as string) || "SE1"] : p.face;
  const b = p.breathe ?? 0;
  const arms = (
    <g>
      <ArmRig shoulder={SL} arm={p.L} s={1} sleeveFill={S.tunic} cuff={p.shackles} />
      <ArmRig shoulder={SR} arm={p.R} s={-1} sleeveFill={S.tunic} cuff={p.shackles} />
    </g>
  );
  const phoneAt: Pt = [(p.L.wrist[0] + p.R.wrist[0]) / 2, (p.L.wrist[1] + p.R.wrist[1]) / 2 - 18];
  return (
    <g filter="url(#inkWobble)">
      <InkDefs seed={p.boilSeed ?? 3} />
      <ellipse cx={300} cy={988} rx={95} ry={12} fill="#000" opacity={0.12} />
      <g transform={`rotate(${p.lean ?? 0} 300 985)`}>
        <line x1={282} y1={780} x2={278} y2={962} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
        <line x1={318} y1={780} x2={322} y2={962} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
        <Sandal x={274} y={962} /> <Sandal x={326} y={962} />
        {/* tunic */}
        <path d="M 262 458 C 246 468 240 490 238 520 L 224 792 Q 300 810 376 792 L 362 520 C 360 490 354 468 338 458 Q 300 480 262 458 Z" fill={S.tunic} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
        <path d="M 344 520 L 356 792 L 376 792 L 362 520 Z" fill={S.tunicShade} />
        <path d="M 262 700 Q 258 750 254 796 M 300 716 L 300 806" fill="none" stroke={C.tunicFold} strokeWidth={3} opacity={0.7} />
        {/* slate-blue sash: over his left shoulder (viewer's right), across the body to the hip, tail to the hem */}
        <path d="M 322 458 L 354 470 C 330 560 292 640 252 716 L 228 698 C 266 628 300 548 322 458 Z" fill={S.sash} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 228 698 L 252 716 C 248 750 246 772 250 800 L 226 798 C 222 770 224 730 228 698 Z" fill={S.sashDark} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 332 486 C 312 560 284 620 246 690 M 342 494 C 322 570 296 630 258 700" fill="none" stroke={S.sashLight} strokeWidth={3} opacity={0.8} />
        <line x1={300} y1={424} x2={300} y2={462} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
        {p.prop === "phone" ? (
          <g>
            <rect x={phoneAt[0] - 18} y={phoneAt[1] - 30} width={36} height={60} rx={6} fill="#24262E" stroke={C.ink} strokeWidth={4} />
            <rect x={phoneAt[0] - 13} y={phoneAt[1] - 24} width={26} height={46} rx={3} fill="#8FC6F2" />
          </g>
        ) : null}
        {!p.armsFront && arms}
        <g transform={`rotate(${p.tilt ?? 0} 300 440) translate(0 ${-b * 1.2})`}>
          <SeekerHead face={face} mouthCue={p.mouthCue} turn={p.turn} lookX={p.lookX} lookY={p.lookY} blink={p.blink} />
        </g>
        {p.armsFront && arms}
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ pose presets
export const SEEKER_POSES: Record<string, SeekerPose> = {
  S1: { L: { elbow: [238, 600], wrist: [222, 692], hand: "relaxed" }, R: { elbow: [404, 560], wrist: [452, 482], hand: "open", handRot: 160 }, face: { brow: -10, browTilt: 2, eyes: "wide", mouth: "o" }, turn: 0.25, lookX: 0.6 },
  S2: { L: { elbow: [238, 600], wrist: [226, 690], hand: "relaxed" }, R: { elbow: [372, 600], wrist: [320, 430], hand: "fist" }, face: "SE3", turn: 0, armsFront: true },
  S3: { L: { elbow: [236, 600], wrist: [224, 690], hand: "relaxed" }, R: { elbow: [410, 470], wrist: [372, 300], hand: "open" }, face: { brow: 4, browTilt: 6, eyes: "squint", mouth: "grimace" }, turn: 0.1, tilt: -4, armsFront: true },
  S4: { L: { elbow: [206, 546], wrist: [132, 520], hand: "open" }, R: { elbow: [394, 546], wrist: [468, 520], hand: "open" }, face: { brow: 2, browTilt: 5, eyes: "squint", mouth: "o" }, lean: 4 },
  S5: { L: { elbow: [234, 596], wrist: [206, 668], hand: "open" }, R: { elbow: [366, 596], wrist: [394, 668], hand: "open" }, face: { brow: -14, browTilt: 2, eyes: "wide", mouth: "o" }, tilt: -6, lookY: -1 },
  S6: { L: { elbow: [252, 626], wrist: [288, 566], hand: "grip" }, R: { elbow: [348, 626], wrist: [312, 566], hand: "grip" }, face: { brow: -2, browTilt: -2, eyes: "open", mouth: "smile" }, lookY: 0.9, tilt: 4, prop: "phone" },
};

import React from "react";
import { C } from "./palette";
import { Pt, smooth } from "./geometry";
import { Arm, ArmRig, InkDefs } from "./Philosopher";
import { MouthShape } from "./PhilosopherHead";

/*
 * THE CHALLENGER: rig v0.1 (pending approval)
 * Source: character bible §5 (provisional) and the "Supporting Characters" panel of the master sheet.
 * Adult, the Philosopher's height (about 4 heads tall); deep hood, long heavy cloak and belted robe in
 * warm charcoal-brown (not pure black); face visible inside the hood but shaded grey-brown; stern solid
 * black eyes, sharply angled brows, small frown; dark shoes. Same 600 x 1000 unit space.
 */

export const K = {
  robe: "#453533",
  robeMid: "#352724",
  robeDeep: "#211614",
  face: "#94795F",
  faceShade: "#715544",
  shoe: "#1C110F",
  chain: "#5B5A58",
};

export type ChallengerFace = { brow: number; eyes: "oval" | "narrow"; mouth: "frown" | "smirk" | "flat" | "laugh" | "speak"; raise?: number };
export const CHALLENGER_EXPRESSIONS: Record<string, ChallengerFace> = {
  CE1: { brow: 8, eyes: "oval", mouth: "frown" }, // cold, stern (default)
  CE2: { brow: 6, eyes: "narrow", mouth: "smirk" }, // sly half-smile
  CE3: { brow: 6, eyes: "oval", mouth: "flat", raise: -12 }, // sceptical raised brow
  CE4: { brow: 4, eyes: "narrow", mouth: "laugh" }, // mocking laugh
};

const CX = 300;

export const ChallengerHead: React.FC<{ face: ChallengerFace; mouthCue?: MouthShape; turn?: number; blink?: number }> = ({ face, mouthCue, turn = 0, blink = 0 }) => {
  const t = Math.max(-1, Math.min(1, turn)), ox = t * 12;
  const hood = smooth([[CX + t * 8, 58], [CX + 74, 92], [CX + 108, 170], [CX + 112, 262], [CX + 96, 336], [CX + 46, 362], [CX - 46, 362], [CX - 96, 336], [CX - 112, 262], [CX - 108, 170], [CX - 74, 92]]);
  const opening = smooth([[CX + ox * 0.5, 120], [CX + 62, 150], [CX + 78, 230], [CX + 62, 310], [CX + ox * 0.5, 336], [CX - 62, 310], [CX - 78, 230], [CX - 62, 150]]);
  const faceD = smooth([[CX + ox, 150], [CX + 52 + ox * 0.5, 172], [CX + 62, 236], [CX + 48, 296], [CX + ox, 318], [CX - 48, 296], [CX - 62, 236], [CX - 52 + ox * 0.5, 172]]);
  const ey = 226, s = Math.max(0.08, 1 - blink);
  const eye = (x: number) => face.eyes === "narrow"
    ? <path d={`M ${x - 11} ${ey} Q ${x} ${ey - 6} ${x + 11} ${ey + 1}`} fill="none" stroke={C.stick} strokeWidth={6} strokeLinecap="round" />
    : <ellipse cx={x} cy={ey} rx={7.5} ry={12 * s} fill={C.stick} />;
  const brow = (side: -1 | 1) => {
    const lift = side === 1 ? face.raise ?? 0 : 0;
    const xi = CX + ox + side * 10, xo = CX + ox + side * 44;
    return <path d={`M ${xi} ${200 + face.brow + lift} L ${xo} ${190 - face.brow * 0.3 + lift}`} fill="none" stroke={K.robeDeep} strokeWidth={8} strokeLinecap="round" />;
  };
  const mx = CX + ox, my = 282;
  const mouth = () => {
    if (mouthCue && mouthCue !== "A" && mouthCue !== "X") {
      const open: Record<string, number> = { B: 4, C: 7, D: 10, E: 7, F: 5, G: 4, H: 8 };
      return <ellipse cx={mx} cy={my + 2} rx={10} ry={open[mouthCue] ?? 5} fill={C.mouth} stroke={C.ink} strokeWidth={3} />;
    }
    switch (face.mouth) {
      case "smirk": return <path d={`M ${mx - 14} ${my + 2} Q ${mx + 2} ${my + 4} ${mx + 16} ${my - 6}`} fill="none" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" />;
      case "flat": return <path d={`M ${mx - 12} ${my} L ${mx + 12} ${my}`} fill="none" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" />;
      case "laugh": return <path d={`M ${mx - 18} ${my - 4} Q ${mx} ${my + 18} ${mx + 18} ${my - 4} Q ${mx} ${my + 2} ${mx - 18} ${my - 4} Z`} fill={C.mouth} stroke={C.ink} strokeWidth={4} />;
      default: return <path d={`M ${mx - 12} ${my + 5} Q ${mx} ${my - 3} ${mx + 12} ${my + 5}`} fill="none" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" />;
    }
  };
  return (
    <g>
      <path d={hood} fill={K.robe} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
      <path d={opening} fill={K.robeDeep} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={faceD} fill={K.face} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {/* hood shadow across the forehead */}
      <path d={`M ${CX - 54} 176 Q ${CX + ox} 140 ${CX + 54} 176 Q ${CX + ox} 196 ${CX - 54} 176 Z`} fill={K.faceShade} opacity={0.85} />
      {eye(CX - 24 + ox)}
      {eye(CX + 24 + ox)}
      {brow(-1)}
      {brow(1)}
      <path d={`M ${CX + ox * 1.3} 232 Q ${CX + ox * 1.3 + 7} 252 ${CX + ox * 1.3 + 1} 258`} fill="none" stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" />
      {mouth()}
      <path d={`M ${CX - 92} 200 Q ${CX - 70} 260 ${CX - 84} 330 M ${CX + 92} 200 Q ${CX + 70} 260 ${CX + 84} 330`} fill="none" stroke={K.robeDeep} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

export type ChallengerPose = {
  body: "stand" | "sit";
  L: Arm; R: Arm;
  face?: string | ChallengerFace;
  turn?: number; tilt?: number;
  shackles?: boolean;
  mouthCue?: MouthShape;
};
const SL: Pt = [258, 372], SR: Pt = [342, 372];

export const Challenger: React.FC<ChallengerPose & { blink?: number; boilSeed?: number; breathe?: number }> = (p) => {
  const face: ChallengerFace = typeof p.face === "string" || !p.face ? CHALLENGER_EXPRESSIONS[(p.face as string) || "CE1"] : p.face;
  const dy = p.body === "sit" ? 300 : 0;
  const b = p.breathe ?? 0;
  return (
    <g filter="url(#inkWobble)">
      <InkDefs seed={p.boilSeed ?? 3} />
      <ellipse cx={300} cy={988} rx={p.body === "sit" ? 190 : 140} ry={14} fill="#000" opacity={0.14} />
      <g transform={`translate(0 ${dy})`}>
        {/* heavy cloak behind */}
        <path d={`M 236 350 C 168 430 140 ${p.body === "sit" ? 600 : 760} 116 ${p.body === "sit" ? 680 : 950} Q 300 ${p.body === "sit" ? 700 : 975} 484 ${p.body === "sit" ? 680 : 950} C 460 ${p.body === "sit" ? 600 : 760} 432 430 364 350 Z`} fill={K.robeMid} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
        <path d="M 168 560 Q 150 760 140 930 M 432 560 Q 450 760 460 930" fill="none" stroke={K.robeDeep} strokeWidth={6} strokeLinecap="round" opacity={p.body === "sit" ? 0 : 1} />
        {/* robe */}
        {p.body === "stand" ? (
          <g>
            <path d="M 254 352 C 232 370 226 400 224 440 L 206 944 Q 300 962 394 944 L 376 440 C 374 400 368 370 346 352 Q 300 372 254 352 Z" fill={K.robe} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
            <path d="M 262 620 Q 256 790 252 940 M 300 640 L 300 956 M 338 620 Q 344 790 348 940" fill="none" stroke={K.robeDeep} strokeWidth={4} opacity={0.8} />
            <ellipse cx={268} cy={968} rx={26} ry={11} fill={K.shoe} stroke={C.ink} strokeWidth={4} />
            <ellipse cx={332} cy={968} rx={26} ry={11} fill={K.shoe} stroke={C.ink} strokeWidth={4} />
          </g>
        ) : (
          <path d="M 254 352 C 232 370 226 400 224 440 L 216 640 Q 300 660 384 640 L 376 440 C 374 400 368 370 346 352 Q 300 372 254 352 Z" fill={K.robe} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
        )}
        <path d="M 226 556 Q 300 574 374 556 L 375 576 Q 300 594 225 576 Z" fill={K.robeDeep} stroke={C.ink} strokeWidth={4.5} strokeLinejoin="round" />
        <ArmRig shoulder={SL} arm={p.L} s={1} longSleeve={K.robe} cuff={p.shackles} />
        <ArmRig shoulder={SR} arm={p.R} s={-1} longSleeve={K.robe} cuff={p.shackles} />
        {p.shackles ? <path d={`M ${p.L.wrist[0]} ${p.L.wrist[1] + 6} Q ${(p.L.wrist[0] + p.R.wrist[0]) / 2} ${Math.max(p.L.wrist[1], p.R.wrist[1]) + 40} ${p.R.wrist[0]} ${p.R.wrist[1] + 6}`} fill="none" stroke={K.chain} strokeWidth={5} strokeDasharray="9 5" /> : null}
        <g transform={`rotate(${p.tilt ?? 0} 300 340) translate(0 ${-b * 1.2})`}>
          <ChallengerHead face={face} mouthCue={p.mouthCue} turn={p.turn} blink={p.blink} />
        </g>
      </g>
      {p.body === "sit" ? (
        <g>
          <path d="M 168 900 C 176 870 240 866 300 878 C 360 866 424 870 432 900 C 440 930 420 968 380 972 Q 300 986 220 972 C 180 968 160 930 168 900 Z" fill={K.robe} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
          <path d="M 214 920 Q 260 940 300 932 Q 340 940 386 920" fill="none" stroke={K.robeDeep} strokeWidth={4} />
          <ellipse cx={262} cy={958} rx={24} ry={10} fill={K.shoe} stroke={C.ink} strokeWidth={4} />
          <ellipse cx={338} cy={958} rx={24} ry={10} fill={K.shoe} stroke={C.ink} strokeWidth={4} />
        </g>
      ) : null}
    </g>
  );
};

// arms crossed (hands tucked into the sleeves)
const crossed = (): { L: Arm; R: Arm } => ({
  L: { elbow: [228, 492], wrist: [334, 470], hand: "none" },
  R: { elbow: [372, 500], wrist: [266, 484], hand: "none" },
});

export const CHALLENGER_POSES: Record<string, ChallengerPose> = {
  C1: { body: "stand", ...crossed(), face: "CE1", turn: 0 }, // standing, arms crossed (master sheet)
  C2: { body: "sit", ...crossed(), face: "CE1", turn: -0.1, shackles: true }, // seated among the prisoners
  C3: { body: "sit", ...crossed(), face: "CE2", turn: 0.45, tilt: -4, shackles: true }, // turning to the viewer, smirking
};

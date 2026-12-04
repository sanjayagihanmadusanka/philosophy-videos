import React from "react";
import { C } from "./palette";
import { Pt, pointAngle, smooth } from "./geometry";
import { EXPRESSIONS, Face, MouthShape, PhilosopherHead, PhilosopherHeadProfile } from "./PhilosopherHead";

/*
 * THE PHILOSOPHER: rig v0.1 (pending approval)
 * Source of truth: characters/character-bible.md v1.1 (about 4 heads tall, solid black stick limbs,
 * cream tunic + toga, burgundy cloak pinned with a gold brooch at his right shoulder = viewer's left).
 * Coordinate space: 600 x 1000 units, feet on y ≈ 985. Scale with a parent <g transform>.
 */

export type HandShape = "relaxed" | "open" | "point" | "fist" | "grip" | "none";
export type Arm = { elbow: Pt; wrist: Pt; hand: HandShape; handRot?: number };
export type BodyMode = "stand" | "sit" | "cross" | "walk";
export type Pose = {
  body: BodyMode;
  /** viewer-left arm (his right arm) and viewer-right arm (his left arm); upper-body coordinates */
  L: Arm;
  R: Arm;
  turn?: number;
  tilt?: number;
  lookX?: number;
  lookY?: number;
  face?: string | Face;
  mouthCue?: MouthShape;
  showBelt?: boolean;
  prop?: "scroll" | "scrollRead" | null;
};

const SL: Pt = [262, 372];
const SR: Pt = [338, 372];
const DY: Record<BodyMode, number> = { stand: 0, sit: 196, cross: 300, walk: 0 };

// ------------------------------------------------------------------ small drawing helpers
export const Capsule: React.FC<{ a: Pt; b: Pt; w: number; fill?: string; ink?: number }> = ({ a, b, w, fill = C.skin, ink = 6 }) => (
  <g>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.ink} strokeWidth={w + ink} strokeLinecap="round" />
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={fill} strokeWidth={w} strokeLinecap="round" />
  </g>
);

/** Hand drawn pointing "down" from the wrist at (0,0); `s` mirrors the thumb side. */
export const Hand: React.FC<{ shape: HandShape; s: 1 | -1 }> = ({ shape, s }) => {
  const palm = (cy: number, rx: number, ry: number) => <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill={C.skin} stroke={C.ink} strokeWidth={3.5} />;
  switch (shape) {
    case "none":
      return null;
    case "open":
      return (
        <g>
          {[-10, -3.5, 3.5, 10].map((x, i) => <Capsule key={i} a={[x * 0.8, 18]} b={[x * 1.5, 40 - Math.abs(x) * 0.5]} w={7} ink={5} />)}
          <Capsule a={[s * 11, 6]} b={[s * 24, 16]} w={8} ink={5} />
          {palm(15, 15, 12)}
        </g>
      );
    case "point":
      return (
        <g>
          <Capsule a={[s * -3, 18]} b={[s * -3, 50]} w={8.5} ink={5} />
          {palm(14, 13, 12)}
          <Capsule a={[s * 9, 8]} b={[s * 11, 20]} w={7} ink={5} />
          <path d={`M ${s * 3} 22 q 5 2 8 -2`} fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    case "fist":
    case "grip":
      return (
        <g>
          {palm(15, 14, 13)}
          <path d="M -9 20 q 4 4 8 0 M -1 21 q 4 4 8 0" fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />
          <Capsule a={[s * 10, 6]} b={[s * 7, 18]} w={7} ink={5} />
        </g>
      );
    default: // relaxed
      return (
        <g>
          {palm(19, 13, 16)}
          <path d="M -6 30 l 0 4 M 0 31 l 0 5 M 6 30 l 0 4" fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />
          <Capsule a={[s * 9, 8]} b={[s * 14, 20]} w={7} ink={5} />
        </g>
      );
  }
};

export const ArmRig: React.FC<{ shoulder: Pt; arm: Arm; s: 1 | -1; sleeve?: boolean; sleeveFill?: string; longSleeve?: string; cuff?: boolean }> = ({ shoulder, arm, s, sleeve = true, sleeveFill = C.tunic, longSleeve, cuff }) => {
  const { elbow, wrist, hand, handRot = 0 } = arm;
  const len = Math.hypot(elbow[0] - shoulder[0], elbow[1] - shoulder[1]);
  const k = Math.min(1, 30 / Math.max(1, len));
  const sleeveEnd: Pt = [shoulder[0] + (elbow[0] - shoulder[0]) * k, shoulder[1] + (elbow[1] - shoulder[1]) * k];
  return (
    <g>
      {longSleeve ? (
        <g>
          <polyline points={`${shoulder} ${elbow} ${wrist}`} fill="none" stroke={C.ink} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={`${shoulder} ${elbow} ${wrist}`} fill="none" stroke={longSleeve} strokeWidth={27} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : (
        <polyline points={`${shoulder} ${elbow} ${wrist}`} fill="none" stroke={C.stick} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {sleeve && !longSleeve ? <Capsule a={shoulder} b={sleeveEnd} w={24} fill={sleeveFill} ink={6} /> : null}
      {cuff ? <g transform={`translate(${wrist[0]} ${wrist[1]}) rotate(${pointAngle(elbow, wrist)})`}><rect x={-13} y={-10} width={26} height={12} rx={3} fill="#5B5A58" stroke={C.ink} strokeWidth={4} /></g> : null}
      <g transform={`translate(${wrist[0]} ${wrist[1]}) rotate(${pointAngle(elbow, wrist) + handRot}) scale(1.35)`}>
        <Hand shape={hand} s={s} />
      </g>
    </g>
  );
};

export const Sandal: React.FC<{ x: number; y: number; dir?: 1 | -1 | 0 }> = ({ x, y, dir = 0 }) => {
  const off = dir * 10;
  return (
    <g>
      <ellipse cx={x + off} cy={y + 12} rx={dir ? 27 : 24} ry={6} fill={C.strap} stroke={C.ink} strokeWidth={3.5} />
      <ellipse cx={x + off} cy={y + 5} rx={dir ? 24 : 20} ry={9} fill={C.skin} stroke={C.ink} strokeWidth={3.5} />
      <path d={`M ${x - 15 + off} ${y + 2} L ${x + 13 + off} ${y + 9} M ${x - 13 + off} ${y + 9} L ${x + 11 + off} ${y + 1}`} stroke={C.strap} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

const Brooch: React.FC<{ at: Pt }> = ({ at }) => (
  <g>
    <circle cx={at[0]} cy={at[1]} r={13} fill={C.brooch} stroke={C.ink} strokeWidth={3.5} />
    <circle cx={at[0]} cy={at[1]} r={7} fill="none" stroke={C.broochDark} strokeWidth={3} />
    <circle cx={at[0] - 3} cy={at[1] - 4} r={2.5} fill="#F3B865" />
  </g>
);

export const Scroll: React.FC<{ cx: number; cy: number; w: number; h: number; rot?: number }> = ({ cx, cy, w, h, rot = 0 }) => (
  <g transform={`rotate(${rot} ${cx} ${cy})`}>
    <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} fill={C.scroll} stroke={C.ink} strokeWidth={3.5} />
    {[0.22, 0.38, 0.54, 0.7].map((f, i) => (
      <line key={i} x1={cx - w / 2 + 12} x2={cx + w / 2 - 14 - (i % 2) * 14} y1={cy - h / 2 + h * f} y2={cy - h / 2 + h * f} stroke={C.scrollShade} strokeWidth={3} strokeLinecap="round" />
    ))}
    {[-1, 1].map((e) => (
      <g key={e}>
        <rect x={cx - w / 2 - 6} y={cy + (e * h) / 2 - 9} width={w + 12} height={18} rx={9} fill={C.scrollShade} stroke={C.ink} strokeWidth={3.5} />
      </g>
    ))}
  </g>
);

// ------------------------------------------------------------------ body parts (front)
const CloakBack: React.FC<{ len: number }> = ({ len }) => (
  <g>
    <path d={`M 246 352 C 196 392 168 ${len * 0.62} 140 ${len} Q 300 ${len + 26} 458 ${len} C 430 ${len * 0.62} 404 392 354 352 Z`} fill={C.cloakMid} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
    <path d={`M 176 ${len * 0.55} Q 168 ${len * 0.8} 166 ${len - 4} M 424 ${len * 0.55} Q 432 ${len * 0.8} 434 ${len - 4}`} fill="none" stroke={C.cloakDeep} strokeWidth={6} strokeLinecap="round" />
  </g>
);

const TUNIC_FULL = "M 260 354 C 242 366 236 392 234 430 L 204 872 Q 300 894 396 872 L 366 430 C 364 392 358 366 340 354 Q 300 380 260 354 Z";
const TUNIC_TORSO = "M 258 354 C 238 366 232 392 230 430 L 222 640 Q 300 660 378 640 L 370 430 C 368 392 362 366 342 354 Q 300 380 258 354 Z";

const TunicFront: React.FC<{ torsoOnly?: boolean }> = ({ torsoOnly }) => (
  <g>
    <path d={torsoOnly ? TUNIC_TORSO : TUNIC_FULL} fill={C.tunic} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
    <path d={torsoOnly ? "M 352 430 L 360 636 L 376 636 L 370 430 Z" : "M 352 430 L 366 872 L 388 872 L 370 430 Z"} fill={C.tunicShade} opacity={0.9} />
    {!torsoOnly && (
      <path d="M 264 640 Q 256 760 250 866 M 302 660 Q 300 770 298 882 M 336 640 Q 342 760 348 868" fill="none" stroke={C.tunicFold} strokeWidth={3} strokeLinecap="round" opacity={0.75} />
    )}
  </g>
);

const Belt: React.FC = () => <path d="M 230 566 Q 300 582 372 566 L 373 584 Q 300 600 229 584 Z" fill={C.belt} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />;

const TogaDrape: React.FC = () => (
  <g>
    <path d="M 318 356 L 352 366 C 330 470 290 560 252 640 L 226 612 C 262 540 296 452 318 356 Z" fill={C.tunic} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 326 384 C 306 470 280 540 248 610 M 338 396 C 318 480 294 548 262 622" fill="none" stroke={C.tunicFold} strokeWidth={3} strokeLinecap="round" opacity={0.8} />
  </g>
);

const CloakFront: React.FC<{ len: number }> = ({ len }) => (
  <g>
    <path d={`M 250 356 C 238 430 226 ${len * 0.66} 206 ${len} L 248 ${len + 6} C 256 ${len * 0.7} 262 520 278 384 Z`} fill={C.cloak} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
    <path d={`M 252 420 C 244 520 236 ${len * 0.75} 226 ${len - 8}`} fill="none" stroke={C.cloakDeep} strokeWidth={6.5} strokeLinecap="round" />
  </g>
);

// ------------------------------------------------------------------ the full character
/** Subtle displacement so vector lines read as hand-inked (bible: "slightly uneven" outlines). */
export const InkDefs: React.FC<{ seed: number }> = ({ seed }) => (
  <defs>
    <filter id="inkWobble" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={seed} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={2.6} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
);

export type PhilosopherProps = Pose & {
  /** change every few frames for a gentle hand-drawn "line boil" */
  boilSeed?: number;
  blink?: number;
  /** extra rotation of the whole upper body (breathing / sway), degrees */
  sway?: number;
  breathe?: number;
};

export const Philosopher: React.FC<PhilosopherProps> = (p) => {
  const face: Face = typeof p.face === "string" || !p.face ? EXPRESSIONS[(p.face as string) || "E1"] : p.face;
  const dy = DY[p.body];
  const breathe = p.breathe ?? 0;
  const head = (
    <g transform={`rotate(${p.tilt ?? 0} 300 335) translate(0 ${-breathe * 1.5})`}>
      <PhilosopherHead face={face} mouthCue={p.mouthCue} turn={p.turn} lookX={p.lookX} lookY={p.lookY} blink={p.blink} />
    </g>
  );

  if (p.body === "walk") return <g filter="url(#inkWobble)"><InkDefs seed={p.boilSeed ?? 3} /><WalkProfile {...p} face={face} /></g>;

  const upper = (
    <g transform={`translate(0 ${dy}) rotate(${p.sway ?? 0} 300 640)`}>
      <CloakBack len={p.body === "stand" ? 905 : 690} />
      <TunicFront torsoOnly={p.body !== "stand"} />
      {p.showBelt ? <Belt /> : null}
      <TogaDrape />
      <CloakFront len={p.body === "stand" ? 900 : 680} />
      <line x1={300} y1={318} x2={300} y2={356} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
      {p.prop === "scroll" ? <Scroll cx={(p.L.wrist[0] + p.R.wrist[0]) / 2} cy={(p.L.wrist[1] + p.R.wrist[1]) / 2 + 8} w={Math.abs(p.R.wrist[0] - p.L.wrist[0]) + 26} h={150} /> : null}
      {p.prop === "scrollRead" ? <Scroll cx={(p.L.wrist[0] + p.R.wrist[0]) / 2} cy={(p.L.wrist[1] + p.R.wrist[1]) / 2 - 6} w={104} h={136} rot={-10} /> : null}
      <ArmRig shoulder={SL} arm={p.L} s={1} />
      <ArmRig shoulder={SR} arm={p.R} s={-1} />
      <Brooch at={[262, 372]} />
      {head}
    </g>
  );

  return (
    <g filter="url(#inkWobble)">
      <InkDefs seed={p.boilSeed ?? 3} />
      <ellipse cx={300} cy={988} rx={p.body === "cross" ? 190 : 120} ry={14} fill="#000" opacity={0.12} />
      {p.body === "stand" && (
        <g>
          <line x1={282} y1={860} x2={280} y2={962} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
          <line x1={318} y1={860} x2={320} y2={962} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
          <Sandal x={276} y={962} /> <Sandal x={324} y={962} />
        </g>
      )}
      {p.body === "sit" && <SeatedLower />}
      {p.body === "cross" && <CrossLegsBack />}
      {upper}
      {p.body === "sit" && <SeatedLap />}
      {p.body === "cross" && <CrossLegsFront />}
    </g>
  );
};

// ------------------------------------------------------------------ seated (P5)
const SeatedLower: React.FC = () => (
  <g>
    {/* stone block: he sits on its top face (seat height y ≈ 860) */}
    <path d="M 182 878 L 418 878 L 418 978 L 182 978 Z" fill={C.stone} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
    <path d="M 182 878 L 206 856 L 442 856 L 418 878 Z M 418 878 L 442 856 L 442 956 L 418 978 Z" fill={C.stoneShade} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
    <path d="M 200 928 L 290 928 M 250 928 L 250 970 M 330 952 L 404 952" stroke={C.stoneShade} strokeWidth={4} strokeLinecap="round" />
  </g>
);
const SeatedLap: React.FC = () => (
  <g>
    {/* lap: tunic over the thighs, which come towards the viewer */}
    <path d="M 218 824 C 214 846 210 866 208 890 Q 300 906 392 890 C 390 866 386 846 382 824 Q 300 814 218 824 Z" fill={C.tunic} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
    <path d="M 256 834 Q 252 862 250 892 M 300 828 L 300 900 M 344 834 Q 348 862 350 892" fill="none" stroke={C.tunicFold} strokeWidth={3} opacity={0.75} />
    {/* shins hang in front of the block */}
    <line x1={268} y1={896} x2={264} y2={964} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
    <line x1={332} y1={896} x2={338} y2={964} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
    <Sandal x={260} y={962} /> <Sandal x={342} y={962} />
  </g>
);

// ------------------------------------------------------------------ cross-legged (P9)
const CrossLegsBack: React.FC = () => <path d="M 160 960 Q 300 1000 440 960 L 430 930 Q 300 950 170 930 Z" fill={C.cloakMid} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />;
const CrossLegsFront: React.FC = () => (
  <g>
    <path d="M 168 900 C 176 870 240 866 300 878 C 360 866 424 870 432 900 C 440 930 420 968 380 972 Q 300 986 220 972 C 180 968 160 930 168 900 Z" fill={C.tunic} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
    <path d="M 214 920 Q 260 940 300 932 Q 340 940 386 920 M 240 952 Q 300 966 360 952" fill="none" stroke={C.tunicFold} strokeWidth={3} opacity={0.8} />
    <Sandal x={262} y={950} dir={1} /> <Sandal x={338} y={950} dir={-1} />
  </g>
);

// ------------------------------------------------------------------ walking, side profile facing right (P6)
const WalkProfile: React.FC<PhilosopherProps & { face: Face }> = (p) => {
  const back: Arm = { elbow: [272, 488], wrist: [238, 580], hand: "relaxed" };
  const front: Arm = { elbow: [332, 486], wrist: [372, 570], hand: "relaxed" };
  return (
    <g>
      <ellipse cx={300} cy={988} rx={130} ry={14} fill="#000" opacity={0.12} />
      {/* cloak flowing behind */}
      <path d="M 300 356 C 250 380 200 560 128 880 Q 200 900 268 890 C 268 700 280 500 312 372 Z" fill={C.cloakMid} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
      <path d="M 250 470 Q 200 680 158 870" fill="none" stroke={C.cloakDeep} strokeWidth={6} strokeLinecap="round" />
      {/* back arm and back leg */}
      <ArmRig shoulder={[296, 376]} arm={back} s={1} />
      <line x1={292} y1={862} x2={244} y2={958} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
      <Sandal x={232} y={958} dir={1} />
      {/* tunic in profile */}
      <path d={smooth([[280, 354], [262, 420], [256, 600], [246, 872], [300, 884], [352, 872], [342, 640], [336, 470], [330, 380]])} fill={C.tunic} stroke={C.ink} strokeWidth={6.5} strokeLinejoin="round" />
      <path d="M 268 640 Q 262 760 258 864 M 312 650 Q 316 760 320 876" fill="none" stroke={C.tunicFold} strokeWidth={3} opacity={0.75} />
      <path d="M 258 566 Q 300 576 342 566 L 343 584 Q 300 594 257 584 Z" fill={C.belt} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      {/* front leg */}
      <line x1={312} y1={862} x2={366} y2={958} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
      <Sandal x={366} y={958} dir={1} />
      {/* cloak over the shoulder, neck, front arm */}
      <path d="M 282 352 C 300 346 324 350 336 366 C 326 420 300 470 282 520 C 276 470 274 400 282 352 Z" fill={C.cloak} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <line x1={304} y1={316} x2={306} y2={356} stroke={C.stick} strokeWidth={10} strokeLinecap="round" />
      <ArmRig shoulder={[308, 378]} arm={front} s={-1} />
      <Brooch at={[316, 372]} />
      <g transform={`rotate(${p.tilt ?? 0} 300 335)`}>
        <PhilosopherHeadProfile face={p.face} mouthCue={p.mouthCue} blink={p.blink} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ pose presets (character bible P1–P9)
export const POSES: Record<string, Pose> = {
  P1: { body: "stand", L: { elbow: [244, 522], wrist: [376, 530], hand: "fist" }, R: { elbow: [392, 520], wrist: [344, 368], hand: "fist" }, turn: 0.15, tilt: -2, face: "E1" },
  P2: { body: "stand", L: { elbow: [246, 506], wrist: [242, 642], hand: "relaxed" }, R: { elbow: [422, 470], wrist: [508, 438], hand: "open", handRot: -20 }, turn: 0.3, face: "E1", mouthCue: "C" },
  P3: { body: "stand", L: { elbow: [228, 512], wrist: [256, 466], hand: "grip" }, R: { elbow: [372, 512], wrist: [344, 466], hand: "grip" }, turn: 0, face: "E1", prop: "scroll" },
  P4: { body: "stand", L: { elbow: [234, 478], wrist: [334, 456], hand: "fist" }, R: { elbow: [366, 486], wrist: [266, 470], hand: "fist" }, turn: -0.1, face: { browInner: 9, browOuter: -3, eyes: "oval", mouth: "hidden" } },
  P5: { body: "sit", L: { elbow: [232, 540], wrist: [286, 624], hand: "relaxed" }, R: { elbow: [384, 570], wrist: [344, 370], hand: "fist" }, turn: 0.2, tilt: 4, lookY: 0.6, face: { browInner: 2, browOuter: -2, eyes: "oval", mouth: "hidden" } },
  P6: { body: "walk", L: { elbow: [0, 0], wrist: [0, 0], hand: "none" }, R: { elbow: [0, 0], wrist: [0, 0], hand: "none" }, face: "E1" },
  P7: { body: "stand", L: { elbow: [214, 480], wrist: [256, 568], hand: "fist" }, R: { elbow: [424, 392], wrist: [508, 378], hand: "point" }, turn: 0.35, lookX: 0.6, face: { browInner: 10, browOuter: -4, eyes: "oval", mouth: "hidden" }, showBelt: true },
  P8: { body: "stand", L: { elbow: [252, 522], wrist: [322, 446], hand: "grip" }, R: { elbow: [434, 506], wrist: [404, 430], hand: "grip" }, turn: 0.35, tilt: 6, lookX: 0.6, lookY: 0.7, face: { browInner: 10, browOuter: -2, eyes: "oval", mouth: "hidden" }, prop: "scrollRead" },
  P9: { body: "cross", L: { elbow: [222, 520], wrist: [196, 612], hand: "relaxed" }, R: { elbow: [378, 520], wrist: [404, 612], hand: "relaxed" }, turn: 0, face: { browInner: -2, browOuter: 0, browArch: 2, eyes: "closedCalm", mouth: "calm" } },
};

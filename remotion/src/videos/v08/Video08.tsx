import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, Easing } from "remotion";
import timeline from "./timeline.json";
import { Philosopher, POSES, Pose } from "../../rig/Philosopher";
import { Seeker, SEEKER_POSES, SeekerPose } from "../../rig/Seeker";
import { Challenger, CHALLENGER_POSES } from "../../rig/Challenger";
import { Prisoner, Carrier, WallShadows } from "../../rig/Extras";
import { MouthShape } from "../../rig/PhilosopherHead";
import { BgBedroom, BgCaveAscent, BgCaveInterior, BgCaveLedge, BgCaveWall, BgHillside, Fire } from "../../backgrounds/Backgrounds";
import { C } from "../../rig/palette";

/*
 * Video 08 "Shadows on the Wall" (Plato, Republic VII 514a–518d, tr. Jowett).
 * Timing comes from timeline.json (built from the real Kokoro audio by tools/build_timeline_v08.py).
 * Storyboard: videos/08-shadows-on-the-wall/storyboard.md. Deviations are logged in production-notes.md.
 */

type Line = { n: number; who: "P" | "S" | "C"; file: string; start: number; dur: number; cues: [number, number, string][] };
type Cap = { start: number; end: number; text: string; kind: "hook" | "quote" | "sub" | "final" };
const TL = timeline as unknown as { fps: number; total: number; lines: Line[]; scenes: { id: string; start: number; end: number }[]; captions: Cap[] };
export const V08_FRAMES = Math.round(TL.total * 30);
const FPS = 30;

// ------------------------------------------------------------------ helpers
const lineAt = (who: string, t: number) => TL.lines.find((l) => l.who === who && t >= l.start && t < l.start + l.dur);
const cueOf = (who: string, t: number): MouthShape | undefined => {
  const l = lineAt(who, t);
  if (!l) return undefined;
  const r = t - l.start;
  return (l.cues.find((c) => r >= c[0] && r < c[1])?.[2] ?? "X") as MouthShape;
};
const speaking = (who: string, t: number) => !!lineAt(who, t);
const blinkAt = (t: number, off: number, period = 3.3) => {
  const ph = (t + off) % period;
  return ph < 0.07 ? ph / 0.07 : ph < 0.14 ? (0.14 - ph) / 0.07 : 0;
};
const lineStart = (n: number) => TL.lines.find((l) => l.n === n)!.start;
const ease = Easing.inOut(Easing.cubic);
const lin = (v: number, a: number[], b: number[]) => interpolate(v, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Place a 600 x 1000 rig: centre-x, baseline y (feet), scale. */
const At: React.FC<{ cx: number; by: number; s: number; flip?: boolean; children: React.ReactNode }> = ({ cx, by, s, flip, children }) => (
  <g transform={`translate(${cx} ${by}) scale(${flip ? -s : s} ${s}) translate(-300 -985)`}>{children}</g>
);
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill><svg width={1080} height={1920} viewBox="0 0 1080 1920">{children}</svg></AbsoluteFill>
);
const Camera: React.FC<{ scale?: number; x?: number; y?: number; origin?: string; children: React.ReactNode }> = ({ scale = 1, x = 0, y = 0, origin = "50% 50%", children }) => (
  <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${scale})`, transformOrigin: origin }}>{children}</AbsoluteFill>
);

// ------------------------------------------------------------------ scenes (t = global seconds, ts = seconds into the scene)
type SceneProps = { t: number; ts: number; d: number; frame: number };
const boilOf = (frame: number) => (Math.floor(frame / 4) % 3) + 1;

const Sc1: React.FC<SceneProps> = ({ t, ts, d, frame }) => (
  <Camera scale={lin(ts, [0, d], [1.0, 1.07])}>
    <BgCaveWall frame={frame} />
    <Layer><WallShadows t={t + 2} items={["horse", "vase", "phone"]} opacity={0.6} y={960} /></Layer>
  </Camera>
);

const Sc2: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const s6 = SEEKER_POSES.S6;
  return (
    <Camera scale={lin(ts, [0, d], [1.0, 1.06])} x={lin(t, [lineStart(3) - 0.3, lineStart(3) + 0.6], [0, -50])}>
      <BgBedroom time="night" wallShadows={1} frame={frame} />
      <Layer>
        <At cx={890} by={1392} s={0.74}>
          <Philosopher {...POSES.P2} mouthCue={cueOf("P", t)} blink={blinkAt(t, 0.4)} boilSeed={boilOf(frame)} face={{ browInner: 6 + lin(t, [lineStart(3), lineStart(3) + 0.5], [0, -6]), browOuter: -2, eyes: "oval", mouth: "hidden" }} turn={-0.3} lookX={-0.6} />
        </At>
        <At cx={380} by={1760} s={1.02}>
          <Seeker {...s6} mouthCue={cueOf("S", t)} blink={blinkAt(t, 1.2)} boilSeed={boilOf(frame)} breathe={Math.sin(t * 1.6)} />
        </At>
      </Layer>
    </Camera>
  );
};

const P7Left: Pose = { ...POSES.P7, L: { elbow: [196, 352], wrist: [116, 300], hand: "point" }, R: { elbow: [372, 506], wrist: [356, 610], hand: "relaxed" }, turn: -0.35, lookX: -0.6, showBelt: false };

const Sc3: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const caps = TL.captions.filter((c) => c.start >= TL.lines[3].start - 0.01 && c.start < TL.lines[3].start + TL.lines[3].dur);
  const cutB = caps[2]?.start ?? t, cutC = caps[4]?.start ?? t; // "Behind them, a fire." / "so all the prisoners ever see"
  if (t < cutB) {
    return (
      <Camera scale={lin(ts, [0, cutB - (t - ts)], [1.04, 1.0])}>
        <BgCaveWall frame={frame} />
        <Layer>
          <WallShadows t={t} items={["vase", "statue"]} opacity={0.35} y={820} />
          {[180, 400, 620].map((x, i) => <At key={i} cx={x} by={1930} s={0.78}><Prisoner view="back" light={0.7} /></At>)}
          <At cx={880} by={1800} s={0.9}><Philosopher {...P7Left} mouthCue={cueOf("P", t)} blink={blinkAt(t, 0.2)} boilSeed={boilOf(frame)} /></At>
        </Layer>
      </Camera>
    );
  }
  if (t < cutC) {
    const k = t - cutB;
    return (
      <Camera scale={1.02}>
        <BgCaveInterior frame={frame} />
        <Layer>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${1180 - ((k * 140 + i * 280) % 900)} 1310) scale(0.75)`}><Carrier object={(["vase", "horse", "statue"] as const)[i]} step={k * 6 + i} /></g>
          ))}
          <path d="M 430 1230 L 1080 1200 L 1080 1300 L 430 1320 Z" fill="#6B4228" />
          {[250, 380].map((x, i) => <At key={i} cx={x} by={1590} s={0.5}><Prisoner view="profile" light={0.85} blink={blinkAt(t, i)} /></At>)}
        </Layer>
      </Camera>
    );
  }
  return (
    <Camera scale={lin(t, [cutC, cutC + 4], [1.0, 1.08])} origin="50% 40%">
      <BgCaveWall frame={frame} />
      <Layer>
        <WallShadows t={t * 1.4} items={["horse", "vase", "statue"]} opacity={0.65} y={860} />
        {[180, 400, 620, 840].map((x, i) => <At key={i} cx={x} by={1930} s={0.78}><Prisoner view="back" light={0.65} /></At>)}
      </Layer>
    </Camera>
  );
};

const Sc4: React.FC<SceneProps> = ({ t, ts, d, frame }) => (
  <Camera x={lin(ts, [0, d], [40, -40])}>
    <BgCaveWall frame={frame} />
    <Layer>
      <WallShadows t={t} items={["vase", "horse"]} opacity={0.45} y={760} />
      {[260, 600, 940].map((x, i) => <At key={i} cx={x} by={2280} s={1.5}><Prisoner view="profile" light={0.78 + Math.sin(frame * 0.4 + i) * 0.05} blink={blinkAt(t, i * 0.9)} /></At>)}
    </Layer>
  </Camera>
);

const Sc5: React.FC<SceneProps> = ({ t, frame }) => {
  const l7 = lineStart(7);
  const sTalk = speaking("S", t);
  const seekerPose: SeekerPose = sTalk
    ? { ...SEEKER_POSES.S2, armsFront: false, R: { elbow: [366, 606], wrist: [380, 690], hand: "relaxed" }, face: "SE3" }
    : SEEKER_POSES.S2;
  const push = lin(t, [l7 + 0.9, l7 + 1.6], [1, 1.28]);
  return (
    <Camera scale={push} origin="68% 42%">
      <BgCaveLedge frame={frame} />
      <Layer>
        <At cx={330} by={1700} s={1.0}><Seeker {...seekerPose} mouthCue={cueOf("S", t)} blink={blinkAt(t, 0.7)} boilSeed={boilOf(frame)} /></At>
        <At cx={740} by={1700} s={1.0}>
          <Philosopher {...POSES.P4} turn={lin(t, [l7, l7 + 0.8], [-0.4, 0])} lookX={lin(t, [l7, l7 + 0.8], [-0.7, 0])} mouthCue={cueOf("P", t)} blink={blinkAt(t, 1.6)} boilSeed={boilOf(frame)}
            face={{ browInner: lin(t, [l7 + 0.8, l7 + 1.4], [9, 2]), browOuter: -2, eyes: "oval", mouth: "hidden" }} />
        </At>
      </Layer>
    </Camera>
  );
};

const Sc6: React.FC<SceneProps> = ({ t, ts, d, frame }) => (
  <Camera scale={lin(ts, [0, d], [1.0, 1.05])}>
    <BgCaveWall frame={frame} />
    <Layer>
      <WallShadows t={t} items={["statue", "vase"]} opacity={0.4} y={760} />
      {[150, 930].map((x, i) => <At key={i} cx={x} by={1930} s={0.78}><Prisoner view="back" light={0.65} /></At>)}
      <At cx={540} by={1660} s={0.98}>
        <Challenger {...CHALLENGER_POSES.C3} turn={lin(ts, [0, 0.8], [-0.5, 0.45])} mouthCue={cueOf("C", t)} blink={blinkAt(t, 0.5)} boilSeed={boilOf(frame)} />
      </At>
    </Layer>
  </Camera>
);

const Sc7a: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const fall = lin(ts, [0.2, 0.9], [0, 1]);
  return (
    <Camera scale={lin(ts, [0, d], [1.0, 1.06])}>
      <BgCaveInterior frame={frame} fire={false} />
      <Layer>
        <Fire x={800} y={1330} s={1.7} frame={frame} />
        {[0, 1].map((i) => (
          <rect key={i} x={300 + i * 110} y={1080 + fall * 560} width={30} height={16} rx={4} fill="#5B5A58" stroke={C.ink} strokeWidth={4} transform={`rotate(${fall * (i ? 140 : -120)} ${315 + i * 110} ${1088 + fall * 560})`} />
        ))}
        <At cx={360} by={1780} s={1.05}><Seeker {...SEEKER_POSES.S3} blink={0} boilSeed={boilOf(frame)} tilt={-4 - Math.sin(frame * 0.5) * 1.5} /></At>
      </Layer>
      <AbsoluteFill style={{ backgroundColor: "#FFD38A", opacity: 0.12 + Math.sin(frame * 0.45) * 0.05, mixBlendMode: "screen" }} />
    </Camera>
  );
};

const Sc7b: React.FC<SceneProps> = ({ ts, d, frame }) => {
  const k = lin(ts, [0, d], [0, 1]);
  return (
    <Camera scale={1.0} y={lin(ts, [0, d], [0, 60])}>
      <BgCaveAscent frame={frame} />
      <Layer>
        <At cx={600 + k * 70} by={1180 - k * 130} s={0.6}><g transform={`translate(0 ${Math.abs(Math.sin(frame * 0.35)) * -10})`}><Philosopher {...POSES.P6} boilSeed={boilOf(frame)} /></g></At>
        <At cx={330 + k * 120} by={1700 - k * 230} s={0.82}><Seeker {...SEEKER_POSES.S3} lean={-8} blink={0} boilSeed={boilOf(frame)} /></At>
      </Layer>
    </Camera>
  );
};

const Sc7c: React.FC<SceneProps> = ({ ts, d, frame }) => {
  const k = lin(ts, [0, d * 0.85], [0, 1]);
  return (
    <Camera scale={1.3} y={interpolate(k, [0, 1], [-250, 330])}>
      <BgHillside frame={frame} />
      <Layer>
        <At cx={600} by={1610} s={0.82}><Seeker {...SEEKER_POSES.S5} blink={blinkAt(ts, 1)} boilSeed={boilOf(frame)} lookY={-1} /></At>
      </Layer>
    </Camera>
  );
};

const Sc8: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const l11 = lineStart(11);
  const laughing = t > l11 + 0.4;
  return (
    <Camera scale={lin(ts, [0, d], [1.02, 1.06])}>
      <BgCaveWall frame={frame} />
      <AbsoluteFill style={{ backgroundColor: "#0B0603", opacity: 0.45 }} />
      <Layer>
        <At cx={330} by={1780} s={1.0}><Seeker {...SEEKER_POSES.S4} lean={4 + Math.sin(frame * 0.25) * 3} blink={blinkAt(t, 0.3, 1.3)} boilSeed={boilOf(frame)} /></At>
        {[640, 1010].map((x, i) => (
          <At key={i} cx={x} by={1960} s={0.75} flip><Prisoner view="profile" light={0.7} bob={laughing ? Math.abs(Math.sin(frame * 0.6 + i)) * -10 : 0} mouthOpen={laughing ? Math.abs(Math.sin(frame * 0.6 + i)) : 0} blink={blinkAt(t, i)} /></At>
        ))}
        <At cx={820} by={1710} s={0.9}><Challenger {...CHALLENGER_POSES.C3} face={laughing ? "CE4" : "CE2"} turn={0.2} mouthCue={cueOf("C", t)} blink={blinkAt(t, 0.9)} boilSeed={boilOf(frame)} /></At>
      </Layer>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: lin(ts, [0, 0.4], [1, 0]) }} />
    </Camera>
  );
};

const Sc9: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const sTalk = speaking("S", t);
  return (
    <Camera scale={lin(ts, [0, d], [1.0, 1.06])} origin="50% 45%">
      <BgBedroom time="predawn" wallShadows={lin(ts, [0, d], [0.7, 0])} frame={frame} />
      <Layer>
        <At cx={360} by={1740} s={1.0}>
          <Seeker {...SEEKER_POSES.S6} face={sTalk ? { brow: -8, browTilt: 6, eyes: "wide", mouth: "speak" } : { brow: -10, browTilt: 4, eyes: "wide", mouth: "o" }} mouthCue={cueOf("S", t)} lookY={sTalk ? 0.2 : 0.9} blink={blinkAt(t, 0.6)} boilSeed={boilOf(frame)} />
        </At>
        <At cx={790} by={1740} s={1.0}>
          <Philosopher {...POSES.P2} turn={-0.25} lookX={-0.5} mouthCue={cueOf("P", t)} blink={blinkAt(t, 1.9)} boilSeed={boilOf(frame)} face={{ browInner: 2, browOuter: -1, eyes: "oval", mouth: "hidden" }} />
        </At>
      </Layer>
    </Camera>
  );
};

const Sc10: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const l15 = lineStart(15);
  return (
    <Camera scale={lin(ts, [0, d], [1.12, 1.0])} origin="50% 60%">
      <BgBedroom time="sunrise" frame={frame} />
      <Layer>
        <rect x={712} y={1236} width={50} height={14} rx={4} fill="#24262E" stroke={C.ink} strokeWidth={3} />
        <At cx={340} by={1760} s={1.0}><Seeker {...SEEKER_POSES.S5} face={{ brow: -10, browTilt: 2, eyes: "wide", mouth: "smile" }} lookY={-0.6} lookX={-0.4} blink={blinkAt(t, 0.8)} boilSeed={boilOf(frame)} /></At>
        <At cx={790} by={1760} s={1.0}>
          <Philosopher {...POSES.P1} mouthCue={cueOf("P", t)} blink={t < l15 ? blinkAt(t, 1.1) : 0} boilSeed={boilOf(frame)}
            face={t >= l15 ? { browInner: -2, browOuter: 0, browArch: 2, eyes: "closedCalm", mouth: "calm" } : "E1"} />
        </At>
      </Layer>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 25% 35%, rgba(255,226,160,0.35), rgba(255,226,160,0) 60%)" }} />
    </Camera>
  );
};

const EndCard: React.FC<SceneProps> = ({ ts }) => (
  <AbsoluteFill style={{ backgroundColor: C.parchment, alignItems: "center", justifyContent: "center", opacity: lin(ts, [0, 0.4], [0, 1]) }}>
    <div style={{ fontFamily: "Georgia, serif", color: C.hairDark, textAlign: "center", width: 900 }}>
      <div style={{ fontSize: 96, fontWeight: 700, marginBottom: 40 }}>What's your cave?</div>
      <div style={{ fontSize: 54, fontStyle: "italic", marginBottom: 80 }}>Shadows on the Wall</div>
      <div style={{ fontSize: 30, opacity: 0.85 }}>Based on Plato, <i>Republic</i> VII 514a–518d · tr. Benjamin Jowett</div>
    </div>
  </AbsoluteFill>
);

const SCENES: Record<string, React.FC<SceneProps>> = { Sc1, Sc2, Sc3, Sc4, Sc5, Sc6, Sc7a, Sc7b, Sc7c, Sc8, Sc9, Sc10, End: EndCard };

// ------------------------------------------------------------------ captions (safe zone: below 15% and above 80% of the height)
const outline = "0 0 6px #2A170F, 3px 3px 0 #2A170F, -3px 3px 0 #2A170F, 3px -3px 0 #2A170F, -3px -3px 0 #2A170F, 0 4px 0 #2A170F";
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const sc = TL.scenes.find((s) => t >= s.start && t < s.end)?.id;
  if (sc === "End") return null;
  if (sc === "Sc1") {
    return (
      <AbsoluteFill style={{ alignItems: "center", top: 430, height: 400 }}>
        <div style={{ width: 900, textAlign: "center", fontFamily: "'Trebuchet MS', Verdana, sans-serif", fontWeight: 700, fontSize: 84, lineHeight: 1.15, color: "#FBEBD2", textShadow: outline, opacity: interpolate(t, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
          What if everything you saw today was a shadow?
        </div>
      </AbsoluteFill>
    );
  }
  if (sc === "Sc4") {
    const s4 = TL.scenes.find((s) => s.id === "Sc4")!;
    return (
      <AbsoluteFill style={{ alignItems: "center", top: 330 }}>
        <div style={{ width: 880, padding: "40px 48px", backgroundColor: "rgba(33,22,14,0.72)", borderRadius: 18, textAlign: "center", opacity: interpolate(t, [s4.start, s4.start + 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
          <div style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: 58, lineHeight: 1.25, color: "#FBEBD2" }}>“To them… the truth would be literally nothing but the shadows of the images.”</div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 32, color: "#E8C99B", marginTop: 26 }}>Plato, <i>Republic</i> 515c (tr. Jowett)</div>
        </div>
      </AbsoluteFill>
    );
  }
  const finalCap = TL.captions.find((c) => c.kind === "final")!;
  if (sc === "Sc10" && t >= finalCap.start) {
    return (
      <AbsoluteFill style={{ alignItems: "center", top: 380 }}>
        <div style={{ width: 920, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 82, lineHeight: 1.15, color: "#FFF6E2", textShadow: outline, opacity: interpolate(t, [finalCap.start, finalCap.start + 0.5], [0, 1], { extrapolateRight: "clamp" }) }}>
          Wisdom begins when you turn around.
        </div>
      </AbsoluteFill>
    );
  }
  const c = TL.captions.find((x) => x.kind === "sub" && t >= x.start && t < x.end + 0.15);
  if (!c) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1395 }}>
      <div style={{ maxWidth: 960, textAlign: "center", fontFamily: "'Trebuchet MS', Verdana, sans-serif", fontWeight: 700, fontSize: 60, lineHeight: 1.15, color: "#FBEBD2", textShadow: outline }}>{c.text}</div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ audio
const isSpeech = (t: number) => TL.lines.some((l) => t >= l.start - 0.15 && t < l.start + l.dur + 0.1);
const sceneT = (id: string) => TL.scenes.find((s) => s.id === id)!;
// Levels measured (QA r1): voice −21.5 LUFS, bed −18.4, gloom −17.3, fire −33.4 → music ≈16 dB under speech.
export const MUSIC_GAIN = { bed: 0.42, duck: 0.105, gloom: 0.2, fire: 0.5, chime: 0.4 };

const SoundTrack: React.FC = () => {
  const total = TL.total;
  const s8 = sceneT("Sc8"), end = sceneT("End");
  const caveFrom = sceneT("Sc3").start, caveTo = sceneT("Sc7a").end;
  return (
    <>
      {TL.lines.map((l) => (
        <Sequence key={l.n} from={Math.round(l.start * FPS)} durationInFrames={Math.ceil(l.dur * FPS) + 2}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
      <Audio
        src={staticFile("v08/peaceful-desolation.mp3")}
        volume={(f) => {
          const t = f / FPS;
          const base = isSpeech(t) ? MUSIC_GAIN.duck : MUSIC_GAIN.bed;
          const fadeIn = interpolate(t, [0, 1.2], [0, 1], { extrapolateRight: "clamp" });
          const fadeOut = interpolate(t, [total - 1.6, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const dipForGloom = interpolate(t, [s8.start - 0.3, s8.start, s8.end, s8.end + 0.4], [1, 0.35, 0.35, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return base * fadeIn * fadeOut * dipForGloom;
        }}
      />
      <Sequence from={Math.round((s8.start - 0.2) * FPS)} durationInFrames={Math.round((s8.end - s8.start + 0.6) * FPS)}>
        <Audio src={staticFile("v08/oppressive-gloom.mp3")} volume={(f) => MUSIC_GAIN.gloom * interpolate(f / FPS, [0, 0.4, s8.end - s8.start, s8.end - s8.start + 0.6], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (isSpeech(s8.start - 0.2 + f / FPS) ? 0.46 : 1)} />
      </Sequence>
      <Sequence from={0} durationInFrames={Math.round(sceneT("Sc1").end * FPS)}><Audio src={staticFile("v08/sfx_fire.wav")} volume={MUSIC_GAIN.fire} /></Sequence>
      <Sequence from={Math.round(caveFrom * FPS)} durationInFrames={Math.round((caveTo - caveFrom) * FPS)}>
        <Audio src={staticFile("v08/sfx_fire.wav")} volume={(f) => MUSIC_GAIN.fire * interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" })} />
      </Sequence>
      <Sequence from={Math.round(end.start * FPS)}><Audio src={staticFile("v08/sfx_chime.wav")} volume={MUSIC_GAIN.chime} /></Sequence>
    </>
  );
};

// ------------------------------------------------------------------ the video
export const Video08: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const sc = TL.scenes.find((s) => t >= s.start && t < s.end) ?? TL.scenes[TL.scenes.length - 1];
  const Scene = SCENES[sc.id];
  const ts = t - sc.start, d = sc.end - sc.start;
  // white flashes at 7a → 7b → 7c
  const flash = ["Sc7a", "Sc7b"].map((id) => sceneT(id).end).reduce((m, b) => Math.max(m, interpolate(t, [b - 0.12, b, b + 0.3], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Scene t={t} ts={ts} d={d} frame={frame} />
      <AbsoluteFill style={{ backgroundColor: "#FFF8E8", opacity: flash }} />
      {captions && <Captions t={t} />}
      <SoundTrack />
    </AbsoluteFill>
  );
};

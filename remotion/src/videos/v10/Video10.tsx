import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import timeline from "./timeline.json";
import { Philosopher, POSES } from "../../rig/Philosopher";
import { Seeker, SEEKER_POSES, SeekerPose } from "../../rig/Seeker";
import { Challenger, CHALLENGER_POSES } from "../../rig/Challenger";
import { BgBedroom } from "../../backgrounds/Backgrounds";
import { BgHarbour, Ship, Photo } from "../../backgrounds/Harbour";
import { At, blinkAt, boilOf, Camera, EndCard, FinalCaption, HookText, Layer, lin, QuoteCard, SceneProps, SoundTrack, Subtitles, Timeline, timelineTools, FPS } from "../shared";

/*
 * Video 10 "The Ship of Theseus" (Plutarch, Life of Theseus 23, tr. Stewart & Long; Hobbes's twist via Kleinman p. 41).
 * Timing: timeline.json, built by tools/build_timeline.py from videos/10-ship-of-theseus/lines.json and the real audio.
 * Storyboard: videos/10-ship-of-theseus/storyboard.md. Deviations: production-notes.md.
 */
const TL = timeline as unknown as Timeline;
export const V10_FRAMES = Math.round(TL.total * FPS);
const { cueOf, speaking, lineStart, seg, scene } = timelineTools(TL);
const WATER = { day: "#5E92B0", sunset: "#A3705F", night: "#1F2F52" };

/** The Seeker holding his childhood photo (S6 hands, photo instead of the phone). */
const SeekerWithPhoto: React.FC<{ pose?: Partial<SeekerPose>; t: number; frame: number; off?: number }> = ({ pose = {}, t, frame, off = 0.4 }) => (
  <>
    <Seeker {...SEEKER_POSES.S6} prop={null} L={{ elbow: [232, 650], wrist: [222, 584], hand: "grip" }} R={{ elbow: [368, 650], wrist: [378, 584], hand: "grip" }} {...pose}
      mouthCue={cueOf("S", t)} blink={blinkAt(t, off)} boilSeed={boilOf(frame)} breathe={Math.sin(t * 1.6)} />
    <g transform="translate(300 586) rotate(-4) scale(0.4)"><Photo frame={frame} /></g>
  </>
);

// ------------------------------------------------------------------ scenes
const Sc1: React.FC<SceneProps> = ({ ts, d, frame }) => (
  <Camera scale={lin(ts, [0, d], [1.0, 1.08])} origin="50% 62%">
    <BgHarbour time="day" frame={frame} dock={false} />
    <Layer>
      <g transform={`translate(540 1440) scale(0.95) rotate(${Math.sin(frame * 0.05) * 0.8})`}>
        <Ship frame={frame} progress={lin(ts, [0.3, d - 0.4], [0, 1])} sail={0} water={WATER.day} />
      </g>
    </Layer>
  </Camera>
);

const Sc2: React.FC<SceneProps> = ({ t, ts, d, frame }) => (
  <Camera scale={lin(ts, [0, d], [1.0, 1.05])} origin="40% 60%">
    <BgBedroom time="sunrise" frame={frame} />
    <Layer>
      <At cx={420} by={1770} s={1.05}><SeekerWithPhoto t={t} frame={frame} pose={{ face: { brow: -6, browTilt: -2, eyes: "open", mouth: "smile" }, lookY: 0.6, lookX: 0.2 }} /></At>
    </Layer>
  </Camera>
);

const Sc2b: React.FC<SceneProps> = ({ ts, d, frame }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "blur(14px) brightness(0.8)" }}><BgBedroom time="sunrise" frame={frame} /></AbsoluteFill>
    <Layer>
      <g transform={`translate(540 ${900 - lin(ts, [0, d], [0, 30])}) rotate(${lin(ts, [0, d], [-4, -2])}) scale(${lin(ts, [0, d], [2.2, 2.45])})`}><Photo frame={frame} /></g>
    </Layer>
  </AbsoluteFill>
);

const Sc3: React.FC<SceneProps> = ({ t, ts, frame }) => (
  <Camera scale={1.0}>
    <BgBedroom time="sunrise" frame={frame} />
    <Layer>
      <At cx={lin(ts, [0, 0.9], [1180, 800])} by={1770} s={1.0}>
        <Philosopher {...POSES.P2} turn={-0.3} lookX={-0.6} mouthCue={cueOf("P", t)} blink={blinkAt(t, 1.1)} boilSeed={boilOf(frame)} />
      </At>
      <At cx={330} by={1770} s={1.0}><SeekerWithPhoto t={t} frame={frame} pose={{ face: "SE1", turn: 0.3, lookX: 0.7, lookY: 0.1, tilt: 0 }} /></At>
    </Layer>
  </Camera>
);

const Sc4: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const k = ts / d;
  const tri = (a: number, b: number, c: number) => interpolate(k, [a, b, c], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sunset = tri(0.12, 0.3, 0.48), night = tri(0.38, 0.55, 0.78);
  return (
    <Camera scale={lin(ts, [0, d], [1.0, 1.04])}>
      <BgHarbour time="day" frame={frame} />
      <AbsoluteFill style={{ opacity: sunset }}><BgHarbour time="sunset" frame={frame} /></AbsoluteFill>
      <AbsoluteFill style={{ opacity: night }}><BgHarbour time="night" frame={frame} /></AbsoluteFill>
      <Layer>
        <g transform={`translate(650 1330) scale(0.82) rotate(${Math.sin(frame * 0.05) * 0.6})`}>
          <Ship frame={frame} progress={lin(ts, [0.4, d - 0.5], [0, 1])} sail={0} water={WATER.day} />
        </g>
      </Layer>
      <AbsoluteFill style={{ backgroundColor: "#E2784A", opacity: sunset * 0.28, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ backgroundColor: "#0E1530", opacity: night * 0.55 }} />
      <Layer>
        <At cx={210} by={1800} s={0.92}><Philosopher {...POSES.P7} mouthCue={cueOf("P", t)} blink={blinkAt(t, 0.3)} boilSeed={boilOf(frame)} /></At>
      </Layer>
    </Camera>
  );
};

const Sc5: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const l6 = lineStart(6);
  const ghost = interpolate(t, [l6, l6 + 0.6, l6 + 2.0, l6 + 2.8], [0, 0.75, 0.75, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bob = Math.sin(frame * 0.05) * 0.7;
  return (
    <Camera scale={lin(ts, [0, d], [1.08, 1.0])} x={lin(ts, [0, d], [-30, 30])} origin="50% 70%">
      <BgHarbour time="day" frame={frame} dock={false} />
      <Layer>
        <g transform={`translate(540 1380) scale(1.12) rotate(${bob})`}>
          <Ship frame={frame} progress={1} sail={lin(ts, [0.5, 3], [0, 1])} water={WATER.day} />
          {ghost > 0 && <g opacity={ghost}><Ship frame={frame} progress={0} sail={lin(ts, [0.5, 3], [0, 1])} weathered water={WATER.day} flashNew={false} /></g>}
        </g>
      </Layer>
    </Camera>
  );
};

const Sc6: React.FC<SceneProps> = ({ t, ts, d, frame }) => (
  <Camera scale={lin(ts, [0, d], [1.0, 1.04])}>
    <BgHarbour time="day" frame={frame} />
    <Layer>
      <g transform={`translate(560 1290) scale(0.62) rotate(${Math.sin(frame * 0.05) * 0.6})`}><Ship frame={frame} progress={1} sail={1} water={WATER.day} /></g>
      <At cx={340} by={1800} s={0.95}><Seeker {...SEEKER_POSES.S1} face="SE4" turn={0.2} lookX={0.4} mouthCue={cueOf("S", t)} blink={blinkAt(t, 0.9)} boilSeed={boilOf(frame)} breathe={Math.sin(t * 1.6)} /></At>
      <At cx={790} by={1800} s={0.95}><Philosopher {...POSES.P4} turn={-0.3} lookX={-0.6} blink={blinkAt(t, 1.7)} boilSeed={boilOf(frame)} /></At>
    </Layer>
  </Camera>
);

const Sc7: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const [s1a] = seg(8, 1), [, s2b] = seg(8, 2);
  return (
    <Camera scale={lin(ts, [0, d], [1.0, 1.05])} origin="40% 65%">
      <BgHarbour time="night" frame={frame} />
      <Layer>
        <g transform={`translate(420 1330) scale(0.78) rotate(${Math.sin(frame * 0.05) * 0.6})`}>
          <Ship frame={frame} progress={0} built={lin(t, [s1a - 0.2, s2b + 0.4], [0, 1])} sail={lin(t, [s2b + 0.4, s2b + 1.6], [0, 1])} weathered water={WATER.night} flashNew={false} />
        </g>
      </Layer>
      <AbsoluteFill style={{ backgroundColor: "#0E1530", opacity: 0.25 }} />
      <Layer>
        <At cx={830} by={1800} s={0.95}><Challenger {...CHALLENGER_POSES.C1} face={speaking("C", t) ? "CE2" : "CE3"} turn={-0.2} mouthCue={cueOf("C", t)} blink={blinkAt(t, 0.5)} boilSeed={boilOf(frame)} /></At>
      </Layer>
    </Camera>
  );
};

const Sc8: React.FC<SceneProps> = ({ ts, d, frame }) => {
  const k = lin(ts, [0, d], [0, 1]);
  return (
    <Camera scale={lin(ts, [0, d], [1.0, 1.06])}>
      <BgHarbour time="day" frame={frame} dock={false} />
      <Layer>
        <g transform={`translate(${250 + k * 50} ${1230 + Math.sin(frame * 0.07) * 4}) scale(0.5)`}><Ship frame={frame} progress={1} sail={1} rowing water={WATER.day} /></g>
        <g transform={`translate(${830 - k * 50} ${1290 + Math.sin(frame * 0.07 + 1) * 4}) scale(0.5)`}><Ship frame={frame} progress={0} sail={1} rowing weathered water={WATER.day} flashNew={false} /></g>
      </Layer>
    </Camera>
  );
};

const Sc9: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const l11 = lineStart(11), choose = seg(11, 2)[0];
  const sPose: SeekerPose = t < l11 - 0.1 ? { ...SEEKER_POSES.S1, face: { brow: -6, browTilt: 4, eyes: "wide", mouth: "o" }, turn: 0.2, lookX: 0.6 } : { ...SEEKER_POSES.S2 };
  return (
    <Camera scale={lin(t, [choose - 0.3, choose + 0.3], [1.0, 1.18])} origin="76% 66%">
      <BgHarbour time="day" frame={frame} />
      <Layer>
        <g transform={`translate(290 ${1215 + Math.sin(frame * 0.07) * 3}) scale(0.42)`}><Ship frame={frame} progress={1} sail={1} water={WATER.day} /></g>
        <g transform={`translate(800 ${1235 + Math.sin(frame * 0.07 + 1) * 3}) scale(0.42)`}><Ship frame={frame} progress={0} sail={1} weathered water={WATER.day} flashNew={false} /></g>
        <At cx={320} by={1800} s={0.95}><Seeker {...sPose} mouthCue={cueOf("S", t)} blink={blinkAt(t, 0.2)} boilSeed={boilOf(frame)} breathe={Math.sin(t * 1.6)} /></At>
        <At cx={800} by={1800} s={0.95}><Challenger {...CHALLENGER_POSES.C1} face={t >= choose ? "CE2" : speaking("C", t) ? "CE3" : "CE2"} turn={-0.3} mouthCue={cueOf("C", t)} blink={blinkAt(t, 1.4)} boilSeed={boilOf(frame)} /></At>
      </Layer>
    </Camera>
  );
};

const Sc10: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const [j0] = seg(13, 1);
  const path = lin(t, [j0, j0 + 2.2], [0, 1]);
  const realised = t > j0 + 1.2;
  return (
    <Camera scale={lin(ts, [0, d], [1.0, 1.06])} origin="45% 60%">
      <BgBedroom time="sunrise" frame={frame} />
      <Layer>
        <At cx={340} by={1770} s={1.0}>
          <SeekerWithPhoto t={t} frame={frame} off={1.3} pose={{ face: realised ? "SE6" : "SE3", lookY: realised ? -0.1 : 0.8, lookX: realised ? 0.5 : 0, tilt: realised ? 0 : 4 }} />
        </At>
        <At cx={790} by={1770} s={1.0}>
          <Philosopher {...POSES.P2} turn={-0.25} lookX={-0.5} face={t > seg(13, 1)[1] - 1.0 ? "E6" : "E1"} mouthCue={cueOf("P", t)} blink={blinkAt(t, 2.1)} boilSeed={boilOf(frame)} />
        </At>
        {/* "one unbroken journey": a dotted golden line from the old photo (floating up) to the Seeker today */}
        {path > 0 && (
          <g opacity={lin(path, [0, 0.15], [0, 1])}>
            <g transform="translate(250 640) rotate(-6) scale(0.75)"><Photo frame={frame} /></g>
            {Array.from({ length: 16 }, (_, i) => {
              const u = i / 15, v = 1 - u;
              const x = v * v * v * 330 + 3 * v * v * u * 440 + 3 * v * u * u * 300 + u * u * u * 330;
              const y = v * v * v * 790 + 3 * v * v * u * 880 + 3 * v * u * u * 960 + u * u * u * 1060;
              return u <= path ? <circle key={i} cx={x} cy={y} r={7} fill="#FFD27A" stroke="#7A4A1E" strokeWidth={2} /> : null;
            })}
          </g>
        )}
      </Layer>
    </Camera>
  );
};

const Sc11: React.FC<SceneProps> = ({ t, ts, d, frame }) => {
  const l15 = lineStart(15);
  return (
    <Camera scale={lin(ts, [0, d], [1.06, 1.0])} origin="50% 70%">
      <BgHarbour time="sunset" frame={frame} />
      <Layer>
        <g transform={`translate(${565 - ts * 6} ${1135 + Math.sin(frame * 0.07) * 3}) scale(0.29)`}><Ship frame={frame} progress={1} sail={1} rowing water={WATER.sunset} /></g>
        <At cx={340} by={1800} s={0.95}><Seeker {...SEEKER_POSES.S5} face={t > l15 ? { brow: -10, browTilt: 2, eyes: "wide", mouth: "smile" } : "SE6"} lookX={0.5} lookY={-0.4} tilt={-3} mouthCue={cueOf("S", t)} blink={blinkAt(t, 0.6)} boilSeed={boilOf(frame)} /></At>
        <At cx={790} by={1800} s={0.95}>
          <Philosopher {...(t > l15 ? POSES.P2 : POSES.P1)} face={t > l15 ? "E6" : "E1"} turn={-0.2} lookX={-0.4} mouthCue={cueOf("P", t)} blink={blinkAt(t, 1.5)} boilSeed={boilOf(frame)} />
        </At>
      </Layer>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 52% 54%, rgba(255,200,130,0.3), rgba(255,200,130,0) 55%)" }} />
    </Camera>
  );
};

const End: React.FC<SceneProps> = ({ ts }) => (
  <EndCard ts={ts} question="Which ship is the real one?" title="The Ship of Theseus"
    credit={<>Based on Plutarch, <i>Life of Theseus</i> 23 (tr. Stewart &amp; Long, 1894)<br />and Thomas Hobbes's version of the puzzle</>} />
);

const SCENES: Record<string, React.FC<SceneProps>> = { Sc1, Sc2, Sc2b, Sc3, Sc4, Sc5, Sc6, Sc7, Sc8, Sc9, Sc10, Sc11, End };

// ------------------------------------------------------------------ captions
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const sc = TL.scenes.find((s) => t >= s.start && t < s.end)?.id;
  if (sc === "End") return null;
  if (sc === "Sc1") return <HookText text="Replace every plank of a ship. Is it still the same ship?" opacity={interpolate(t, [0, 0.3], [0, 1], { extrapolateRight: "clamp" })} />;
  const l5 = TL.lines.find((l) => l.n === 5)!;
  if (t >= l5.start - 0.1 && t < l5.start + l5.dur + 0.4) {
    return <QuoteCard quote="“…the ship became an illustration to philosophers of the doctrine of growth and change”"
      credit={<>Plutarch, <i>Life of Theseus</i> 23 (tr. Stewart &amp; Long)</>} opacity={interpolate(t, [l5.start - 0.1, l5.start + 0.3], [0, 1], { extrapolateRight: "clamp" })} />;
  }
  const fin = TL.captions.find((c) => c.kind === "final")!;
  if (t >= fin.start) return <FinalCaption text="You're not the planks. You're the voyage." opacity={interpolate(t, [fin.start, fin.start + 0.5], [0, 1], { extrapolateRight: "clamp" })} />;
  return <Subtitles TL={TL} t={t} />;
};

// ------------------------------------------------------------------ sound: voice, "On the Shore" bed, sea and plank SFX
const knocks = (from: number, to: number, n: number) => Array.from({ length: n }, (_, i) => ({ file: "v10/sfx_knock.wav", at: from + ((to - from) * (i + 0.5)) / n, volume: 0.35 }));
const sc = (id: string) => scene(id);
const SFX = [
  { file: "v10/sfx_sea.wav", at: 0, dur: sc("Sc2").start, volume: 0.45, fadeIn: 0.5 },
  { file: "v10/sfx_sea.wav", at: sc("Sc4").start, dur: sc("Sc10").start - sc("Sc4").start, volume: 0.45, fadeIn: 0.4 },
  { file: "v10/sfx_sea.wav", at: sc("Sc11").start, dur: sc("End").start - sc("Sc11").start, volume: 0.45, fadeIn: 0.4 },
  ...knocks(sc("Sc1").start + 0.3, sc("Sc1").end - 0.4, 6),
  ...knocks(sc("Sc4").start + 0.4, sc("Sc4").end - 0.5, 8),
  ...knocks(seg(8, 1)[0], seg(8, 2)[1] + 0.4, 7),
  { file: "v10/sfx_chime.wav", at: sc("End").start, volume: 0.4 },
];
// On the Shore measures −16.6 LUFS; the voices about −21.5 → duck 0.085 puts the bed ≈16.5 dB under speech.
export const MUSIC = { bed: 0.35, duck: 0.085 };

// ------------------------------------------------------------------ the video
export const Video10: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const s = TL.scenes.find((x) => t >= x.start && t < x.end) ?? TL.scenes[TL.scenes.length - 1];
  const Scene = SCENES[s.id];
  // soft dip to black between locations (bedroom <-> harbour <-> night)
  const dips = ["Sc4", "Sc7", "Sc8", "Sc10", "Sc11"].map((id) => sc(id).start);
  const dip = dips.reduce((m, b) => Math.max(m, interpolate(t, [b - 0.15, b, b + 0.25], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Scene t={t} ts={t - s.start} d={s.end - s.start} frame={frame} />
      <AbsoluteFill style={{ backgroundColor: "#140C06", opacity: dip }} />
      {captions && <Captions t={t} />}
      <SoundTrack TL={TL} music="v10/on-the-shore.mp3" bed={MUSIC.bed} duck={MUSIC.duck} sfx={SFX} />
    </AbsoluteFill>
  );
};

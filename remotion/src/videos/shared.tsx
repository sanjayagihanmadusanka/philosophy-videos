import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { MouthShape } from "../rig/PhilosopherHead";

/*
 * Shared building blocks for video compositions (from video 10 on). A video = timeline.json (built by
 * tools/build_timeline.py) + a set of scene components + these helpers.
 */
export const FPS = 30;
export type Line = { n: number; who: "P" | "S" | "C"; file: string; start: number; dur: number; segs: [number, number][]; cues: [number, number, string][] };
export type Cap = { n: number; start: number; end: number; text: string; kind: "hook" | "quote" | "sub" | "final" };
export type Scene = { id: string; start: number; end: number };
export type Timeline = { fps: number; total: number; lines: Line[]; scenes: Scene[]; captions: Cap[] };
export type SceneProps = { t: number; ts: number; d: number; frame: number };

/** Timeline helpers bound to one video's timeline. */
export const timelineTools = (TL: Timeline) => {
  const lineAt = (who: string, t: number) => TL.lines.find((l) => l.who === who && t >= l.start && t < l.start + l.dur);
  const line = (n: number) => TL.lines.find((l) => l.n === n)!;
  return {
    line,
    lineStart: (n: number) => line(n).start,
    seg: (n: number, k: number) => line(n).segs[k],
    scene: (id: string) => TL.scenes.find((s) => s.id === id)!,
    speaking: (who: string, t: number) => !!lineAt(who, t),
    cueOf: (who: string, t: number): MouthShape | undefined => {
      const l = lineAt(who, t);
      if (!l) return undefined;
      const r = t - l.start;
      return (l.cues.find((c) => r >= c[0] && r < c[1])?.[2] ?? "X") as MouthShape;
    },
    isSpeech: (t: number) => TL.lines.some((l) => t >= l.start - 0.15 && t < l.start + l.dur + 0.1),
  };
};

export const blinkAt = (t: number, off: number, period = 3.3) => {
  const ph = (t + off) % period;
  return ph < 0.07 ? ph / 0.07 : ph < 0.14 ? (0.14 - ph) / 0.07 : 0;
};
export const boilOf = (frame: number) => (Math.floor(frame / 4) % 3) + 1;
const ease = Easing.inOut(Easing.cubic);
/** Eased, clamped interpolation. */
export const lin = (v: number, a: number[], b: number[]) => interpolate(v, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Place a 600 x 1000 rig: centre-x, baseline y (feet), scale. */
export const At: React.FC<{ cx: number; by: number; s: number; flip?: boolean; children: React.ReactNode }> = ({ cx, by, s, flip, children }) => (
  <g transform={`translate(${cx} ${by}) scale(${flip ? -s : s} ${s}) translate(-300 -985)`}>{children}</g>
);
export const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill><svg width={1080} height={1920} viewBox="0 0 1080 1920">{children}</svg></AbsoluteFill>
);
export const Camera: React.FC<{ scale?: number; x?: number; y?: number; origin?: string; children: React.ReactNode }> = ({ scale = 1, x = 0, y = 0, origin = "50% 50%", children }) => (
  <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${scale})`, transformOrigin: origin }}>{children}</AbsoluteFill>
);

// ------------------------------------------------------------------ captions (safe zone: below 15% and above 80% of the height)
export const OUTLINE = "0 0 6px #2A170F, 3px 3px 0 #2A170F, -3px 3px 0 #2A170F, 3px -3px 0 #2A170F, -3px -3px 0 #2A170F, 0 4px 0 #2A170F";
const SANS = "'Trebuchet MS', Verdana, sans-serif";

/** Regular subtitles (kind "sub") at 1395 px; hook / quote / final are drawn by the caller with the cards below. */
export const Subtitles: React.FC<{ TL: Timeline; t: number }> = ({ TL, t }) => {
  const c = TL.captions.find((x) => x.kind === "sub" && t >= x.start - 0.05 && t < x.end + 0.15);
  if (!c) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1395 }}>
      <div style={{ maxWidth: 960, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 60, lineHeight: 1.15, color: "#FBEBD2", textShadow: OUTLINE }}>{c.text}</div>
    </AbsoluteFill>
  );
};
export const HookText: React.FC<{ text: string; opacity: number; top?: number }> = ({ text, opacity, top = 430 }) => (
  <AbsoluteFill style={{ alignItems: "center", top, height: 400 }}>
    <div style={{ width: 900, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 84, lineHeight: 1.15, color: "#FBEBD2", textShadow: OUTLINE, opacity }}>{text}</div>
  </AbsoluteFill>
);
export const QuoteCard: React.FC<{ quote: string; credit: React.ReactNode; opacity: number; top?: number }> = ({ quote, credit, opacity, top = 330 }) => (
  <AbsoluteFill style={{ alignItems: "center", top }}>
    <div style={{ width: 880, padding: "40px 48px", backgroundColor: "rgba(33,22,14,0.72)", borderRadius: 18, textAlign: "center", opacity }}>
      <div style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: 58, lineHeight: 1.25, color: "#FBEBD2" }}>{quote}</div>
      <div style={{ fontFamily: "Georgia, serif", fontSize: 32, color: "#E8C99B", marginTop: 26 }}>{credit}</div>
    </div>
  </AbsoluteFill>
);
export const FinalCaption: React.FC<{ text: string; opacity: number; top?: number }> = ({ text, opacity, top = 380 }) => (
  <AbsoluteFill style={{ alignItems: "center", top }}>
    <div style={{ width: 920, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 82, lineHeight: 1.15, color: "#FFF6E2", textShadow: OUTLINE, opacity }}>{text}</div>
  </AbsoluteFill>
);
export const EndCard: React.FC<{ ts: number; title: string; question: string; credit: React.ReactNode; bg?: string; ink?: string }> = ({ ts, title, question, credit, bg = "#FBEBD2", ink = "#3A2416" }) => (
  <AbsoluteFill style={{ backgroundColor: bg, alignItems: "center", justifyContent: "center", opacity: lin(ts, [0, 0.4], [0, 1]) }}>
    <div style={{ fontFamily: "Georgia, serif", color: ink, textAlign: "center", width: 900 }}>
      <div style={{ fontSize: 92, fontWeight: 700, marginBottom: 40, lineHeight: 1.1 }}>{question}</div>
      <div style={{ fontSize: 54, fontStyle: "italic", marginBottom: 80 }}>{title}</div>
      <div style={{ fontSize: 30, opacity: 0.85, lineHeight: 1.4 }}>{credit}</div>
    </div>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ sound
export type Sfx = { file: string; at: number; dur?: number; volume?: number; fadeIn?: number };
/** Voice lines, a music bed ducked under speech, and one-shot or looping SFX. */
export const SoundTrack: React.FC<{ TL: Timeline; music: string; bed: number; duck: number; sfx?: Sfx[]; musicDip?: (t: number) => number }> = ({ TL, music, bed, duck, sfx = [], musicDip }) => {
  const { isSpeech } = timelineTools(TL);
  const total = TL.total;
  return (
    <>
      {TL.lines.map((l) => (
        <Sequence key={l.n} from={Math.round(l.start * FPS)} durationInFrames={Math.ceil(l.dur * FPS) + 2}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
      <Audio
        src={staticFile(music)}
        volume={(f) => {
          const t = f / FPS;
          const base = isSpeech(t) ? duck : bed;
          const fadeIn = interpolate(t, [0, 1.2], [0, 1], { extrapolateRight: "clamp" });
          const fadeOut = interpolate(t, [total - 1.6, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return base * fadeIn * fadeOut * (musicDip ? musicDip(t) : 1);
        }}
      />
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={s.dur ? Math.round(s.dur * FPS) : undefined}>
          <Audio src={staticFile(s.file)} volume={(f) => (s.volume ?? 0.5) * (s.fadeIn ? interpolate(f / FPS, [0, s.fadeIn], [0, 1], { extrapolateRight: "clamp" }) : 1)} />
        </Sequence>
      ))}
    </>
  );
};

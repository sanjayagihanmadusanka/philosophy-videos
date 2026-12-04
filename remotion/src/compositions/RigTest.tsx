import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Philosopher, POSES } from "../rig/Philosopher";
import { MouthShape } from "../rig/PhilosopherHead";
import { C } from "../rig/palette";
import cues from "../data/rigtest-cues.json";

/** Rig test: P2 speaking a line with Rhubarb lip-sync, blinks, breathing and line boil. */
const mouthAt = (t: number): MouthShape =>
  ((cues as { mouthCues: { start: number; end: number; value: MouthShape }[] }).mouthCues.find((c) => t >= c.start && t < c.end)?.value ?? "X");

const BLINKS = [40, 118, 196];

export const RigTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const blink = Math.max(...BLINKS.map((b) => interpolate(frame, [b, b + 2, b + 4], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const breathe = Math.sin((frame / fps) * Math.PI * 0.5);
  const turn = interpolate(frame, [0, 90, 180, 240], [0.3, 0.15, 0.25, 0.1]);
  const gesture = interpolate(Math.sin(t * 2.2), [-1, 1], [-6, 6]);
  const pose = POSES.P2;
  const R = { ...pose.R, wrist: [pose.R.wrist[0], pose.R.wrist[1] + gesture] as [number, number] };
  const brow = interpolate(frame, [150, 162, 200, 212], [0, -6, -6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.parchment }}>
      <Audio src={staticFile("rig-test/01_bm_george.wav")} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform="translate(195 420) scale(1.15)">
          <Philosopher
            {...pose}
            R={R}
            turn={turn}
            mouthCue={mouthAt(t)}
            blink={blink}
            breathe={breathe}
            boilSeed={(Math.floor(frame / 4) % 3) + 1}
            face={{ browInner: 6 + brow, browOuter: -2 + brow * 0.5, eyes: "oval", mouth: "speak" }}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

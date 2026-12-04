import React from "react";
import { AbsoluteFill } from "remotion";
import { Philosopher, POSES } from "../rig/Philosopher";
import { EXPRESSIONS, PhilosopherHead } from "../rig/PhilosopherHead";
import { C } from "../rig/palette";

const POSE_NAMES: Record<string, string> = {
  P1: "P1 – Thinking, standing", P2: "P2 – Explaining, open palm", P3: "P3 – Holding scroll",
  P4: "P4 – Arms crossed", P5: "P5 – Seated, thinking", P6: "P6 – Walking (profile)",
  P7: "P7 – Pointing (teaching)", P8: "P8 – Reading scroll", P9: "P9 – Meditating",
};
const EXP_NAMES: Record<string, string> = {
  E1: "E1 – Serious (default)", E2: "E2 – Angry", E3: "E3 – Joyful laugh",
  E4: "E4 – Surprised", E5: "E5 – Worried", E6: "E6 – Contemplative",
};
const label = { fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 34, fill: C.hairDark } as const;

export const RigSheet: React.FC = () => {
  const keys = Object.keys(POSES);
  return (
    <AbsoluteFill style={{ backgroundColor: C.parchment }}>
      <svg width={3000} height={2900} viewBox="0 0 3000 2900">
        <text x={40} y={70} style={{ ...label, fontSize: 52 }}>The Philosopher: rig v0.8 (approved)</text>
        {keys.map((k, i) => {
          const col = i < 5 ? i : i - 5, row = i < 5 ? 0 : 1;
          const x = col * 600 + (row ? 300 : 0), y = 110 + row * 1000;
          return (
            <g key={k}>
              <g transform={`translate(${x + 30} ${y + 20}) scale(0.9)`}><Philosopher {...POSES[k]} /></g>
              <text x={x + 300} y={y + 960} textAnchor="middle" style={label}>{POSE_NAMES[k]}</text>
            </g>
          );
        })}
        {Object.keys(EXPRESSIONS).map((k, i) => (
          <g key={k}>
            <g transform={`translate(${i * 500 + 250 - 300 * 1.45} ${2470 - 215 * 1.45}) scale(1.45)`}>
              <PhilosopherHead face={EXPRESSIONS[k]} turn={0.1} />
            </g>
            <text x={i * 500 + 250} y={2870} textAnchor="middle" style={label}>{EXP_NAMES[k]}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

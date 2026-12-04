import React from "react";
import { AbsoluteFill } from "remotion";
import { Philosopher, POSES } from "../rig/Philosopher";
import { Seeker, SeekerHead, SEEKER_EXPRESSIONS, SEEKER_POSES } from "../rig/Seeker";
import { Challenger, ChallengerHead, CHALLENGER_EXPRESSIONS, CHALLENGER_POSES } from "../rig/Challenger";
import { C } from "../rig/palette";

const label = { fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 32, fill: C.hairDark } as const;
const SN: Record<string, string> = { S1: "S1 – Asking (master sheet)", S2: "S2 – Worried, hand to mouth", S3: "S3 – Shielding eyes", S4: "S4 – Stumbling, arms out", S5: "S5 – Wonder, looking up", S6: "S6 – Holding phone" };
const SEN: Record<string, string> = { SE1: "SE1 – Curious", SE2: "SE2 – Surprised", SE3: "SE3 – Worried", SE4: "SE4 – Delighted", SE5: "SE5 – Sceptical", SE6: "SE6 – Realisation" };
const CN: Record<string, string> = { C1: "C1 – Arms crossed (master sheet)", C2: "C2 – Seated, shackled", C3: "C3 – Turning, smirk" };
const CEN: Record<string, string> = { CE1: "CE1 – Stern", CE2: "CE2 – Sly smirk", CE3: "CE3 – Sceptical", CE4: "CE4 – Mocking laugh" };

export const SupportSheet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.parchment }}>
    <svg width={3000} height={3100} viewBox="0 0 3000 3100">
      <text x={40} y={66} style={{ ...label, fontSize: 50 }}>The Seeker and The Challenger: rigs v0.1 (pending approval)</text>
      {Object.keys(SEEKER_POSES).map((k, i) => (
        <g key={k}>
          <g transform={`translate(${i * 500 + 25} 90) scale(0.75)`}><Seeker {...SEEKER_POSES[k]} /></g>
          <text x={i * 500 + 250} y={880} textAnchor="middle" style={label}>{SN[k]}</text>
        </g>
      ))}
      {Object.keys(SEEKER_EXPRESSIONS).map((k, i) => (
        <g key={k}>
          <g transform={`translate(${i * 500 + 250 - 300 * 1.2} ${1120 - 320 * 1.2}) scale(1.2)`}><SeekerHead face={SEEKER_EXPRESSIONS[k]} turn={0.1} /></g>
          <text x={i * 500 + 250} y={1290} textAnchor="middle" style={label}>{SEN[k]}</text>
        </g>
      ))}
      {Object.keys(CHALLENGER_POSES).map((k, i) => (
        <g key={k}>
          <g transform={`translate(${i * 560 + 30} 1340) scale(0.8)`}><Challenger {...CHALLENGER_POSES[k]} /></g>
          <text x={i * 560 + 270} y={2180} textAnchor="middle" style={label}>{CN[k]}</text>
        </g>
      ))}
      <g transform="translate(1720 1330)">
        <text x={600} y={20} textAnchor="middle" style={label}>Height check (same scale)</text>
        <g transform="translate(0 40) scale(0.8)"><Philosopher {...POSES.P2} /></g>
        <g transform="translate(400 40) scale(0.8)"><Seeker {...SEEKER_POSES.S1} /></g>
        <g transform="translate(800 40) scale(0.8)"><Challenger {...CHALLENGER_POSES.C1} /></g>
      </g>
      {Object.keys(CHALLENGER_EXPRESSIONS).map((k, i) => (
        <g key={k}>
          <g transform={`translate(${i * 560 + 300 - 300 * 1.25} ${2560 - 230 * 1.25}) scale(1.25)`}><ChallengerHead face={CHALLENGER_EXPRESSIONS[k]} turn={0.1} /></g>
          <text x={i * 560 + 300} y={3040} textAnchor="middle" style={label}>{CEN[k]}</text>
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);

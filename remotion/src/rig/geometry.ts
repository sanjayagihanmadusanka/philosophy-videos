export type Pt = [number, number];

/**
 * Scalloped ("curly") closed outline through the given points: each segment is an arc that
 * bulges outwards (for a clockwise point order on screen). `bulge` scales the arc radius.
 */
export const scallop = (pts: Pt[], bulge = 0.62, closed = true): string => {
  const p = closed ? [...pts, pts[0]] : pts;
  let d = `M ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length; i++) {
    const [x0, y0] = p[i - 1];
    const [x1, y1] = p[i];
    const r = Math.hypot(x1 - x0, y1 - y0) * bulge;
    d += ` A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return closed ? d + " Z" : d;
};

/** Points on an ellipse between two angles (degrees, 0 = right, 90 = down), with optional radius jitter. */
export const ellipsePts = (
  cx: number, cy: number, rx: number, ry: number,
  a0: number, a1: number, n: number, jitter: number[] = [],
): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    const j = 1 + (jitter[i % Math.max(1, jitter.length)] ?? 0);
    out.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return out;
};

/** Smooth closed path through points (Catmull-Rom converted to cubic Béziers). */
export const smooth = (pts: Pt[], closed = true, tension = 0.5): string => {
  const n = pts.length;
  const get = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const c1: Pt = [p1[0] + ((p2[0] - p0[0]) * tension) / 3, p1[1] + ((p2[1] - p0[1]) * tension) / 3];
    const c2: Pt = [p2[0] - ((p3[0] - p1[0]) * tension) / 3, p2[1] - ((p3[1] - p1[1]) * tension) / 3];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return closed ? d + " Z" : d;
};

/** Angle (degrees, SVG rotate convention) that turns a "pointing down" drawing to point from a to b. */
export const pointAngle = (a: Pt, b: Pt): number =>
  (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Like scallop(), but each segment has its own bulge, so curls can differ in size (hand-drawn look). */
export const scallopVar = (pts: Pt[], bulges: number[], closed = true): string => {
  const p = closed ? [...pts, pts[0]] : pts;
  let d = `M ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length; i++) {
    const [x0, y0] = p[i - 1];
    const [x1, y1] = p[i];
    const r = Math.hypot(x1 - x0, y1 - y0) * (bulges[(i - 1) % bulges.length] ?? 0.6);
    d += ` A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return closed ? d + " Z" : d;
};

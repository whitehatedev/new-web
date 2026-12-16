export type Vec3 = [number, number, number];

export interface Triangle {
  n: Vec3;
  v: [Vec3, Vec3, Vec3];
}

export interface STLBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  sizeX: number;
  sizeY: number;
  sizeZ: number;
}

export type Segment4 = [number, number, number, number];

export type InfillPattern =
  | 'grid'
  | 'lines'
  | 'triangles'
  | 'tri_hexagon'
  | 'cubic'
  | 'cubic_subdivision'
  | 'octet'
  | 'quarter_cubic'
  | 'concentric'
  | 'zig_zag'
  | 'cross'
  | 'cross_3d'
  | 'gyroid'
  | 'lightning';

export interface InfillPatternOption {
  key: InfillPattern;
  label: string;
  materialMultiplier: number;
  timeMultiplier: number;
  description: string;
}

export const INFILL_PATTERNS: InfillPatternOption[] = [
  { key: 'grid', label: 'Grid', materialMultiplier: 1.0, timeMultiplier: 1.0, description: 'Strong 2D square grid every layer' },
  { key: 'lines', label: 'Lines', materialMultiplier: 0.94, timeMultiplier: 0.94, description: 'Alternating parallel lines per layer' },
  { key: 'triangles', label: 'Triangles', materialMultiplier: 1.04, timeMultiplier: 1.05, description: 'Rigid 3-axis triangular truss' },
  { key: 'tri_hexagon', label: 'Tri-Hexagon', materialMultiplier: 1.02, timeMultiplier: 1.04, description: 'Hexagon & triangle hybrid lattice' },
  { key: 'cubic', label: 'Cubic', materialMultiplier: 1.05, timeMultiplier: 1.06, description: '3D isotropic stacked tilted cubes' },
  { key: 'cubic_subdivision', label: 'Cubic Subdivision', materialMultiplier: 0.88, timeMultiplier: 0.95, description: 'Adaptive sparse core with dense shell' },
  { key: 'octet', label: 'Octet', materialMultiplier: 1.06, timeMultiplier: 1.08, description: '3D tetrahedral-octahedral strength' },
  { key: 'quarter_cubic', label: 'Quarter Cubic', materialMultiplier: 1.03, timeMultiplier: 1.05, description: 'Offset half-shifted 3D cubic lattice' },
  { key: 'concentric', label: 'Concentric', materialMultiplier: 0.95, timeMultiplier: 0.96, description: 'Perimeter-following concentric rings' },
  { key: 'zig_zag', label: 'Zig Zag', materialMultiplier: 0.96, timeMultiplier: 0.93, description: 'Continuous connected back-and-forth lines' },
  { key: 'cross', label: 'Cross', materialMultiplier: 1.02, timeMultiplier: 1.04, description: 'Flexible 2D cross-grid for TPU/parts' },
  { key: 'cross_3d', label: 'Cross 3D', materialMultiplier: 1.07, timeMultiplier: 1.1, description: 'Isotropic 3D flexible cross lattice' },
  { key: 'gyroid', label: 'Gyroid', materialMultiplier: 1.04, timeMultiplier: 1.12, description: 'Smooth 3D sinusoidal minimal surface' },
  { key: 'lightning', label: 'Lightning', materialMultiplier: 0.45, timeMultiplier: 0.65, description: 'Ultra-fast top-surface internal branching' },
];

export const VALID_INFILL_PATTERNS = new Set<string>(INFILL_PATTERNS.map((p) => p.key));

export function normalizeInfillPattern(raw?: string | null): InfillPattern {
  const clean = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  if (VALID_INFILL_PATTERNS.has(clean)) {
    return clean as InfillPattern;
  }
  return 'grid';
}

export interface SliceLayer {
  z: number;
  outer: Segment4[];
  inner: Segment4[];
  infill: Segment4[];
  support: Segment4[];
  skirt: Segment4[];
}

export interface OverhangAnalysis {
  supportRequired: boolean;
  overhangAreaCm2: number;
  overhangTriangles: number;
  maxOverhangAngleDeg: number;
  supportColumns: number;
  estimatedSupportVolumeCm3: number;
}

export interface SliceStats {
  totalLayers: number;
  layerHeight: number;
  infillPct: number;
  infillPattern: InfillPattern;
  wallCount: number;
  partVolumeCm3: number;
  supportVolumeCm3: number;
  supportRequired: boolean;
  supportActive: boolean;
  overhangAreaCm2: number;
  maxOverhangAngleDeg: number;
  filamentGrams: number;
  supportGrams: number;
  filamentLengthM: number;
  estMinutes: number;
  supportSegments: number;
}

export interface FilamentSwatch {
  key: string;
  name: string;
  hex: string;
  specialty?: boolean;
}

export const FILAMENT_COLORS: FilamentSwatch[] = [
  { key: 'white', name: 'White', hex: '#f5f5f5' },
  { key: 'black', name: 'Black', hex: '#22262b' },
  { key: 'gray', name: 'Slate Gray', hex: '#6b7280' },
  { key: 'blue', name: 'Blue', hex: '#2563eb' },
  { key: 'red', name: 'Red', hex: '#dc2626' },
  { key: 'green', name: 'Green', hex: '#16a34a' },
  { key: 'orange', name: 'Orange', hex: '#ea580c' },
  { key: 'yellow', name: 'Yellow', hex: '#eab308' },
  { key: 'purple', name: 'Purple', hex: '#7c3aed' },
  { key: 'clear', name: 'Clear', hex: '#dbeafe', specialty: true },
  { key: 'gold', name: 'Silk Gold', hex: '#d4af37', specialty: true },
  { key: 'carbon', name: 'Carbon Fiber', hex: '#1c1f24', specialty: true },
];

export const CLIENT_MATERIALS: Record<
  string,
  { name: string; ratePerCm3: number; densityGcm3: number; minCharge: number; note: string }
> = {
  PLA: { name: 'PLA / PLA+', ratePerCm3: 9, densityGcm3: 1.24, minCharge: 120, note: 'Precision prototyping & enclosures' },
  PETG: { name: 'PETG', ratePerCm3: 11, densityGcm3: 1.27, minCharge: 150, note: 'Impact & chemical resistant parts' },
  ABS: { name: 'ABS / ASA', ratePerCm3: 12, densityGcm3: 1.04, minCharge: 160, note: 'Heat-resistant functional brackets' },
  TPU: { name: 'TPU 95A', ratePerCm3: 14, densityGcm3: 1.21, minCharge: 180, note: 'Flexible dampers & gaskets' },
  RESIN: { name: 'Engineering Resin', ratePerCm3: 18, densityGcm3: 1.18, minCharge: 240, note: 'Ultra-fine smooth surface detail' },
};

export function parseSTL(buffer: ArrayBuffer): Triangle[] {
  const view = new DataView(buffer);
  const tris: Triangle[] = [];

  if (buffer.byteLength >= 84) {
    const count = view.getUint32(80, true);
    if (84 + count * 50 === buffer.byteLength) {
      let off = 84;
      for (let i = 0; i < count; i++) {
        const nx = view.getFloat32(off, true);
        const ny = view.getFloat32(off + 4, true);
        const nz = view.getFloat32(off + 8, true);
        const v1: Vec3 = [view.getFloat32(off + 12, true), view.getFloat32(off + 16, true), view.getFloat32(off + 20, true)];
        const v2: Vec3 = [view.getFloat32(off + 24, true), view.getFloat32(off + 28, true), view.getFloat32(off + 32, true)];
        const v3: Vec3 = [view.getFloat32(off + 36, true), view.getFloat32(off + 40, true), view.getFloat32(off + 44, true)];
        tris.push({ n: [nx, ny, nz], v: [v1, v2, v3] });
        off += 50;
      }
      return tris;
    }
  }

  const text = new TextDecoder().decode(buffer);
  const re =
    /vertex\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)/g;
  const verts: Vec3[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    verts.push([parseFloat(match[1]), parseFloat(match[2]), parseFloat(match[3])]);
  }
  for (let i = 0; i + 2 < verts.length; i += 3) {
    const a = verts[i];
    const b = verts[i + 1];
    const c = verts[i + 2];
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    tris.push({ n: [nx / len, ny / len, nz / len], v: [a, b, c] });
  }
  return tris;
}

export function computeSTLVolume(tris: Triangle[]): number {
  let vol = 0;
  for (const t of tris) {
    const [a, b, c] = t.v;
    vol +=
      (a[0] * (b[1] * c[2] - b[2] * c[1]) -
        a[1] * (b[0] * c[2] - b[2] * c[0]) +
        a[2] * (b[0] * c[1] - b[1] * c[0])) /
      6;
  }
  return Math.abs(vol) / 1000;
}

export function computeSTLBounds(tris: Triangle[]): STLBounds {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (const t of tris) {
    for (const v of t.v) {
      if (v[0] < minX) minX = v[0];
      if (v[0] > maxX) maxX = v[0];
      if (v[1] < minY) minY = v[1];
      if (v[1] > maxY) maxY = v[1];
      if (v[2] < minZ) minZ = v[2];
      if (v[2] > maxZ) maxZ = v[2];
    }
  }

  if (!Number.isFinite(minX)) {
    return {
      minX: 0,
      maxX: 0,
      minY: 0,
      maxY: 0,
      minZ: 0,
      maxZ: 0,
      sizeX: 0,
      sizeY: 0,
      sizeZ: 0,
    };
  }

  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    sizeX: maxX - minX,
    sizeY: maxY - minY,
    sizeZ: maxZ - minZ,
  };
}

function rotatePointXYZ(
  p: Vec3,
  cx: number,
  cy: number,
  cz: number,
  cosX: number,
  sinX: number,
  cosY: number,
  sinY: number,
  cosZ: number,
  sinZ: number
): Vec3 {
  const x0 = p[0] - cx;
  const y0 = p[1] - cy;
  const z0 = p[2] - cz;

  // Rotate X
  const y1 = y0 * cosX - z0 * sinX;
  const z1 = y0 * sinX + z0 * cosX;
  // Rotate Y
  const x2 = x0 * cosY + z1 * sinY;
  const z2 = -x0 * sinY + z1 * cosY;
  // Rotate Z
  const x3 = x2 * cosZ - y1 * sinZ;
  const y3 = x2 * sinZ + y1 * cosZ;

  return [x3 + cx, y3 + cy, z2 + cz];
}

/**
 * Rotates STL triangles by (rotXDeg, rotYDeg, rotZDeg) around the mesh center
 * and re-seats the bottom of the bounding box onto z = 0 on the print bed.
 */
export function rotateTriangles(
  tris: Triangle[],
  rotXDeg = 0,
  rotYDeg = 0,
  rotZDeg = 0
): Triangle[] {
  if (!tris || tris.length === 0) return tris;
  const rx = (((Number(rotXDeg) || 0) % 360) * Math.PI) / 180;
  const ry = (((Number(rotYDeg) || 0) % 360) * Math.PI) / 180;
  const rz = (((Number(rotZDeg) || 0) % 360) * Math.PI) / 180;

  if (Math.abs(rx) < 1e-6 && Math.abs(ry) < 1e-6 && Math.abs(rz) < 1e-6) {
    return tris;
  }

  const b = computeSTLBounds(tris);
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  const cz = (b.minZ + b.maxZ) / 2;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);

  const rotated: Triangle[] = new Array(tris.length);
  let newMinZ = Infinity;

  for (let i = 0; i < tris.length; i++) {
    const t = tris[i];
    const v0 = rotatePointXYZ(t.v[0], cx, cy, cz, cosX, sinX, cosY, sinY, cosZ, sinZ);
    const v1 = rotatePointXYZ(t.v[1], cx, cy, cz, cosX, sinX, cosY, sinY, cosZ, sinZ);
    const v2 = rotatePointXYZ(t.v[2], cx, cy, cz, cosX, sinX, cosY, sinY, cosZ, sinZ);

    if (v0[2] < newMinZ) newMinZ = v0[2];
    if (v1[2] < newMinZ) newMinZ = v1[2];
    if (v2[2] < newMinZ) newMinZ = v2[2];

    const ux = v1[0] - v0[0];
    const uy = v1[1] - v0[1];
    const uz = v1[2] - v0[2];
    const vx = v2[0] - v0[0];
    const vy = v2[1] - v0[1];
    const vz = v2[2] - v0[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);

    let n: Vec3;
    if (len > 1e-9) {
      n = [nx / len, ny / len, nz / len];
    } else {
      n = rotatePointXYZ(t.n, 0, 0, 0, cosX, sinX, cosY, sinY, cosZ, sinZ);
    }

    rotated[i] = { n, v: [v0, v1, v2] };
  }

  // Seat rotated object directly on build plate (z >= 0)
  if (Number.isFinite(newMinZ) && Math.abs(newMinZ) > 1e-6) {
    for (let i = 0; i < rotated.length; i++) {
      const v = rotated[i].v;
      v[0][2] -= newMinZ;
      v[1][2] -= newMinZ;
      v[2][2] -= newMinZ;
    }
  }

  return rotated;
}

export function analyzeSTLOverhangs(
  tris: Triangle[],
  bounds?: STLBounds,
  scaleFactor = 1
): OverhangAnalysis {
  if (!tris || tris.length === 0) {
    return {
      supportRequired: false,
      overhangAreaCm2: 0,
      overhangTriangles: 0,
      maxOverhangAngleDeg: 0,
      supportColumns: 0,
      estimatedSupportVolumeCm3: 0,
    };
  }

  const b = bounds || computeSTLBounds(tris);
  const bedToleranceMm = 0.65;
  let overhangAreaMm2 = 0;
  let overhangTriangles = 0;
  let minNz = 0;
  const cols = new Set<string>();
  let avgOverhangHeightMm = 0;

  for (const t of tris) {
    const [v0, v1, v2] = t.v;
    const ax = v1[0] - v0[0];
    const ay = v1[1] - v0[1];
    const az = v1[2] - v0[2];
    const bx = v2[0] - v0[0];
    const by = v2[1] - v0[1];
    const bz = v2[2] - v0[2];
    const nx = ay * bz - az * by;
    const ny = az * bx - ax * bz;
    const nz = ax * by - ay * bx;
    const normLen = Math.hypot(nx, ny, nz);
    if (normLen <= 1e-9) continue;

    const unitZ = nz / normLen;
    const minTriZ = Math.min(v0[2], v1[2], v2[2]);
    // Overhang > 45 deg (unitZ < -0.707) and elevated above build plate
    if (unitZ < -0.58 && minTriZ > b.minZ + bedToleranceMm) {
      const areaMm2 = 0.5 * normLen;
      overhangAreaMm2 += areaMm2;
      overhangTriangles += 1;
      if (unitZ < minNz) minNz = unitZ;

      const cx = (v0[0] + v1[0] + v2[0]) / 3;
      const cy = (v0[1] + v1[1] + v2[1]) / 3;
      const gx = Math.round(cx / 3) * 3;
      const gy = Math.round(cy / 3) * 3;
      cols.add(`${gx},${gy}`);
      avgOverhangHeightMm += Math.max(0, minTriZ - b.minZ);
    }
  }

  const overhangAreaCm2 = (overhangAreaMm2 / 100) * Math.pow(scaleFactor, 2);
  const avgH = overhangTriangles > 0 ? (avgOverhangHeightMm / overhangTriangles) * scaleFactor : 0;
  // Support volume: overhang footprint * average Z drop * sparse 16% support fill factor
  const estimatedSupportVolumeCm3 =
    overhangAreaCm2 >= 0.12
      ? Number(Math.max(0.25, overhangAreaCm2 * Math.min(Math.max(avgH / 10, 0.35), 4.5) * 0.16).toFixed(2))
      : 0;
  const maxOverhangAngleDeg =
    minNz < 0 ? Math.min(90, Math.round((Math.acos(Math.max(-1, Math.min(1, -minNz))) * 180) / Math.PI)) : 0;
  // Convert from normal angle from vertical downward (0 deg = horizontal ceiling = 90 deg overhang)
  const overhangFromVerticalDeg = minNz < 0 ? Math.max(0, 90 - maxOverhangAngleDeg) : 0;

  return {
    supportRequired: overhangAreaCm2 >= 0.12 || cols.size >= 2,
    overhangAreaCm2: Number(overhangAreaCm2.toFixed(2)),
    overhangTriangles,
    maxOverhangAngleDeg: overhangFromVerticalDeg,
    supportColumns: cols.size,
    estimatedSupportVolumeCm3,
  };
}

/** Rotates 2D point around origin by angle (radians) */
function rot2(x: number, y: number, cosA: number, sinA: number): [number, number] {
  return [x * cosA - y * sinA, x * sinA + y * cosA];
}

/** Generates scanline infill segments at any arbitrary angle (radians) inside outerSegs */
function scanlineAtAngle(
  outerSegs: Segment4[],
  angleRad: number,
  spacing: number,
  wallWidth: number,
  phaseOffset = 0,
  connectZigZag = false
): Segment4[] {
  const cosA = Math.cos(-angleRad);
  const sinA = Math.sin(-angleRad);
  const invCos = Math.cos(angleRad);
  const invSin = Math.sin(angleRad);

  const rotSegs: Segment4[] = [];
  let rMinX = Infinity;
  let rMaxX = -Infinity;
  let rMinY = Infinity;
  let rMaxY = -Infinity;

  for (const s of outerSegs) {
    const [x1, y1] = rot2(s[0], s[1], cosA, sinA);
    const [x2, y2] = rot2(s[2], s[3], cosA, sinA);
    rotSegs.push([x1, y1, x2, y2]);
    if (x1 < rMinX) rMinX = x1;
    if (x1 > rMaxX) rMaxX = x1;
    if (x2 < rMinX) rMinX = x2;
    if (x2 > rMaxX) rMaxX = x2;
    if (y1 < rMinY) rMinY = y1;
    if (y1 > rMaxY) rMaxY = y1;
    if (y2 < rMinY) rMinY = y2;
    if (y2 > rMaxY) rMaxY = y2;
  }

  if (!Number.isFinite(rMinY)) return [];

  const result: Segment4[] = [];
  const shift = ((phaseOffset % spacing) + spacing) % spacing;
  let prevEnd: [number, number] | null = null;
  let rowIdx = 0;

  for (let y = rMinY + shift * 0.5 + spacing * 0.25; y < rMaxY; y += spacing) {
    const xs: number[] = [];
    for (const s of rotSegs) {
      if ((s[1] <= y && s[3] > y) || (s[3] <= y && s[1] > y)) {
        const t = (y - s[1]) / (s[3] - s[1]);
        xs.push(s[0] + t * (s[2] - s[0]));
      }
    }
    xs.sort((a, b) => a - b);

    const pairs: Array<[number, number]> = [];
    for (let k = 0; k + 1 < xs.length; k += 2) {
      if (xs[k + 1] - xs[k] > wallWidth * 2) {
        pairs.push([xs[k] + wallWidth, xs[k + 1] - wallWidth]);
      }
    }

    if (connectZigZag && rowIdx % 2 === 1) {
      pairs.reverse();
    }

    for (const [xa, xb] of pairs) {
      const startX = connectZigZag && rowIdx % 2 === 1 ? xb : xa;
      const endX = connectZigZag && rowIdx % 2 === 1 ? xa : xb;
      const [wx1, wy1] = rot2(startX, y, invCos, invSin);
      const [wx2, wy2] = rot2(endX, y, invCos, invSin);
      if (connectZigZag && prevEnd && Math.hypot(wx1 - prevEnd[0], wy1 - prevEnd[1]) <= spacing * 2.2) {
        result.push([prevEnd[0], prevEnd[1], wx1, wy1]);
      }
      result.push([wx1, wy1, wx2, wy2]);
      prevEnd = [wx2, wy2];
    }
    if (pairs.length === 0) prevEnd = null;
    rowIdx++;
  }

  return result;
}

/** Generates gyroid sinusoidal wave paths clipped against outer polygon scanlines */
function generateGyroidSegments(
  outerSegs: Segment4[],
  spacing: number,
  wallWidth: number,
  z: number
): Segment4[] {
  let lMinX = Infinity;
  let lMaxX = -Infinity;
  let lMinY = Infinity;
  let lMaxY = -Infinity;
  for (const s of outerSegs) {
    if (s[0] < lMinX) lMinX = s[0];
    if (s[2] < lMinX) lMinX = s[2];
    if (s[0] > lMaxX) lMaxX = s[0];
    if (s[2] > lMaxX) lMaxX = s[2];
    if (s[1] < lMinY) lMinY = s[1];
    if (s[3] < lMinY) lMinY = s[3];
    if (s[1] > lMaxY) lMaxY = s[1];
    if (s[3] > lMaxY) lMaxY = s[3];
  }
  if (!Number.isFinite(lMinX)) return [];

  const result: Segment4[] = [];
  const wavelength = Math.max(4, spacing * 2.2);
  const amp = wavelength * 0.28;
  const phaseZ = (z / wavelength) * Math.PI * 2;
  const stepX = Math.max(1.2, wavelength / 6);

  for (let baseY = lMinY + spacing * 0.5; baseY < lMaxY; baseY += spacing) {
    const xs: number[] = [];
    for (const s of outerSegs) {
      if ((s[1] <= baseY && s[3] > baseY) || (s[3] <= baseY && s[1] > baseY)) {
        const t = (baseY - s[1]) / (s[3] - s[1]);
        xs.push(s[0] + t * (s[2] - s[0]));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xStart = xs[k] + wallWidth;
      const xEnd = xs[k + 1] - wallWidth;
      if (xEnd - xStart <= wallWidth) continue;
      let prevX = xStart;
      let prevY = baseY + Math.sin((xStart / wavelength) * Math.PI * 2 + phaseZ) * amp;
      for (let x = xStart + stepX; x <= xEnd + 0.01; x += stepX) {
        const clampedX = Math.min(x, xEnd);
        const wy = baseY + Math.sin((clampedX / wavelength) * Math.PI * 2 + phaseZ) * amp;
        const clampedY = Math.max(lMinY + wallWidth, Math.min(lMaxY - wallWidth, wy));
        result.push([prevX, prevY, clampedX, clampedY]);
        prevX = clampedX;
        prevY = clampedY;
        if (clampedX >= xEnd) break;
      }
    }
  }
  return result;
}

export class Slicer {
  tris: Triangle[];
  layerH: number;
  infillPct: number;
  wallCount: number;
  infillPattern: InfillPattern;
  supportMode: 'auto' | 'on' | 'off';
  bounds: STLBounds;

  constructor(
    tris: Triangle[],
    layerH = 0.2,
    infillPct = 20,
    wallCount = 2,
    infillPattern: InfillPattern = 'grid',
    supportMode: 'auto' | 'on' | 'off' = 'auto'
  ) {
    this.tris = tris;
    this.layerH = Math.max(0.08, layerH);
    this.infillPct = infillPct;
    this.wallCount = Math.max(1, wallCount);
    this.infillPattern = normalizeInfillPattern(infillPattern);
    this.supportMode = supportMode;
    this.bounds = computeSTLBounds(tris);
  }

  slice(): { layers: SliceLayer[]; stats: SliceStats } {
    const b = this.bounds;
    const zMin = b.minZ;
    const zMax = b.maxZ;
    const layerCount = Math.max(1, Math.round((zMax - zMin) / this.layerH));
    const maxRenderLayers = Math.min(layerCount, 240);
    const step = Math.max(1, Math.floor(layerCount / maxRenderLayers));
    const layers: SliceLayer[] = [];

    const overhangInfo = analyzeSTLOverhangs(this.tris, b);
    const supportActive =
      this.supportMode === 'on' || (this.supportMode === 'auto' && overhangInfo.supportRequired);

    const overhangs: { x: number; y: number; z: number }[] = [];
    if (supportActive) {
      const threshold = this.supportMode === 'on' ? -0.25 : -0.58;
      for (const t of this.tris) {
        if (t.n[2] < threshold) {
          const cx = (t.v[0][0] + t.v[1][0] + t.v[2][0]) / 3;
          const cy = (t.v[0][1] + t.v[1][1] + t.v[2][1]) / 3;
          const cz = Math.min(t.v[0][2], t.v[1][2], t.v[2][2]);
          if (cz > zMin + 0.65) overhangs.push({ x: cx, y: cy, z: cz });
        }
      }
    }

    const supportCols: { x: number; y: number; zTop: number }[] = [];
    const seenCols = new Set<string>();
    for (const o of overhangs) {
      const gx = Math.round(o.x / 3) * 3;
      const gy = Math.round(o.y / 3) * 3;
      const key = `${gx},${gy}`;
      if (!seenCols.has(key)) {
        seenCols.add(key);
        supportCols.push({ x: gx, y: gy, zTop: o.z });
      }
    }

    const spacing = Math.max(0.9, (0.42 * 100) / Math.max(10, this.infillPct));
    const wallWidth = 0.42;

    for (let li = 0; li < layerCount; li += step) {
      const z = zMin + (li + 0.5) * this.layerH;
      const outerSegs: Segment4[] = [];

      for (const t of this.tris) {
        const v = t.v;
        const d = [v[0][2] - z, v[1][2] - z, v[2][2] - z];
        const pts: [number, number][] = [];
        for (let i = 0; i < 3; i++) {
          const j = (i + 1) % 3;
          if ((d[i] < 0 && d[j] > 0) || (d[i] > 0 && d[j] < 0)) {
            const f = d[i] / (d[i] - d[j]);
            pts.push([v[i][0] + f * (v[j][0] - v[i][0]), v[i][1] + f * (v[j][1] - v[i][1])]);
          } else if (d[i] === 0) {
            pts.push([v[i][0], v[i][1]]);
          }
        }
        if (pts.length >= 2) {
          const p1 = pts[0];
          const p2 = pts[1];
          if (Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) > 0.02) {
            outerSegs.push([p1[0], p1[1], p2[0], p2[1]]);
          }
        }
      }

      const cx = (b.minX + b.maxX) / 2;
      const cy = (b.minY + b.maxY) / 2;
      const innerSegs: Segment4[] = [];
      for (let w = 1; w < Math.min(this.wallCount, 4); w++) {
        const inset = w * wallWidth;
        for (const s of outerSegs) {
          const mx = (s[0] + s[2]) / 2;
          const my = (s[1] + s[3]) / 2;
          const dx = cx - mx;
          const dy = cy - my;
          const dl = Math.hypot(dx, dy) || 1;
          const sx = (dx / dl) * inset;
          const sy = (dy / dl) * inset;
          innerSegs.push([s[0] + sx, s[1] + sy, s[2] + sx, s[3] + sy]);
        }
      }

      const infillSegs: Segment4[] = [];
      if (this.infillPct > 0 && outerSegs.length >= 3) {
        const layerRatio = li / Math.max(1, layerCount - 1);
        const isAlt = Math.round(li / step) % 2 === 1;
        const zShift = (z - zMin) * 0.65;

        switch (this.infillPattern) {
          case 'grid':
            infillSegs.push(...scanlineAtAngle(outerSegs, 0, spacing, wallWidth));
            infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 2, spacing, wallWidth));
            break;

          case 'lines':
            infillSegs.push(
              ...scanlineAtAngle(outerSegs, isAlt ? Math.PI / 4 : -Math.PI / 4, spacing * 0.9, wallWidth)
            );
            break;

          case 'triangles':
            infillSegs.push(...scanlineAtAngle(outerSegs, 0, spacing * 1.25, wallWidth));
            infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 3, spacing * 1.25, wallWidth));
            infillSegs.push(...scanlineAtAngle(outerSegs, (2 * Math.PI) / 3, spacing * 1.25, wallWidth));
            break;

          case 'tri_hexagon':
            infillSegs.push(...scanlineAtAngle(outerSegs, 0, spacing * 1.4, wallWidth, spacing * 0.35));
            infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 3, spacing * 1.4, wallWidth, 0));
            infillSegs.push(...scanlineAtAngle(outerSegs, (2 * Math.PI) / 3, spacing * 1.4, wallWidth, spacing * 0.7));
            break;

          case 'cubic':
            infillSegs.push(...scanlineAtAngle(outerSegs, 0, spacing * 1.2, wallWidth, zShift));
            infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 3, spacing * 1.2, wallWidth, zShift));
            infillSegs.push(...scanlineAtAngle(outerSegs, (2 * Math.PI) / 3, spacing * 1.2, wallWidth, -zShift));
            break;

          case 'cubic_subdivision':
            infillSegs.push(...scanlineAtAngle(outerSegs, 0, spacing * 1.75, wallWidth, zShift * 0.7));
            infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 2, spacing * 1.75, wallWidth, -zShift * 0.7));
            if (Math.round(li / step) % 3 === 0) {
              infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 4, spacing * 2.2, wallWidth, zShift));
            }
            break;

          case 'octet':
            infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 4, spacing * 1.1, wallWidth, zShift));
            infillSegs.push(...scanlineAtAngle(outerSegs, -Math.PI / 4, spacing * 1.1, wallWidth, -zShift));
            break;

          case 'quarter_cubic':
            infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 4, spacing * 1.15, wallWidth, zShift));
            infillSegs.push(
              ...scanlineAtAngle(outerSegs, -Math.PI / 4, spacing * 1.15, wallWidth, zShift + spacing * 0.5)
            );
            break;

          case 'concentric': {
            const maxDim = Math.max(b.sizeX, b.sizeY, 8);
            const rings = Math.max(2, Math.min(8, Math.floor((maxDim * 0.36) / spacing)));
            for (let r = 1; r <= rings; r++) {
              const shrink = 1 - (r / (rings + 1)) * 0.78;
              for (const s of outerSegs) {
                infillSegs.push([
                  cx + (s[0] - cx) * shrink,
                  cy + (s[1] - cy) * shrink,
                  cx + (s[2] - cx) * shrink,
                  cy + (s[3] - cy) * shrink,
                ]);
              }
            }
            break;
          }

          case 'zig_zag':
            infillSegs.push(
              ...scanlineAtAngle(
                outerSegs,
                isAlt ? Math.PI / 4 : -Math.PI / 4,
                spacing * 0.95,
                wallWidth,
                0,
                true
              )
            );
            break;

          case 'cross':
            infillSegs.push(...scanlineAtAngle(outerSegs, 0, spacing * 1.15, wallWidth, spacing * 0.25, true));
            infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 2, spacing * 1.15, wallWidth, spacing * 0.25, true));
            break;

          case 'cross_3d':
            infillSegs.push(...scanlineAtAngle(outerSegs, Math.PI / 6, spacing * 1.15, wallWidth, zShift, true));
            infillSegs.push(...scanlineAtAngle(outerSegs, (2 * Math.PI) / 3, spacing * 1.15, wallWidth, -zShift, true));
            break;

          case 'gyroid':
            infillSegs.push(...generateGyroidSegments(outerSegs, spacing, wallWidth, z - zMin));
            break;

          case 'lightning':
            // Lightning only prints dense branching near upper surfaces (>55% Z)
            if (layerRatio > 0.52) {
              const denseScale = Math.max(0.85, 2.1 - (layerRatio - 0.52) * 2.4);
              infillSegs.push(
                ...scanlineAtAngle(outerSegs, isAlt ? Math.PI / 4 : -Math.PI / 4, spacing * denseScale, wallWidth)
              );
            }
            break;
        }
      }

      const supSegs: Segment4[] = [];
      for (const sc of supportCols) {
        if (z < sc.zTop - this.layerH) {
          supSegs.push([sc.x - 1, sc.y - 1, sc.x + 1, sc.y + 1]);
          supSegs.push([sc.x - 1, sc.y + 1, sc.x + 1, sc.y - 1]);
        }
      }

      const skirtSegs: Segment4[] = [];
      if (li === 0) {
        const pad = 4;
        skirtSegs.push([b.minX - pad, b.minY - pad, b.maxX + pad, b.minY - pad]);
        skirtSegs.push([b.maxX + pad, b.minY - pad, b.maxX + pad, b.maxY + pad]);
        skirtSegs.push([b.maxX + pad, b.maxY + pad, b.minX - pad, b.maxY + pad]);
        skirtSegs.push([b.minX - pad, b.maxY + pad, b.minX - pad, b.minY - pad]);
      }

      layers.push({ z, outer: outerSegs, inner: innerSegs, infill: infillSegs, support: supSegs, skirt: skirtSegs });
    }

    const stats = this.computeStats(layerCount, supportCols.length, overhangInfo, supportActive);
    return { layers, stats };
  }

  private computeStats(
    layerCount: number,
    supportColCount: number,
    overhangInfo: OverhangAnalysis,
    supportActive: boolean
  ): SliceStats {
    const patternMeta =
      INFILL_PATTERNS.find((p) => p.key === this.infillPattern) || INFILL_PATTERNS[0];
    const partVolCm3 = Math.max(0.5, computeSTLVolume(this.tris));
    const supVolCm3 = supportActive
      ? Math.max(overhangInfo.estimatedSupportVolumeCm3, supportColCount * 0.08 * (this.bounds.sizeZ / 10))
      : 0;
    const shellShare = 0.28;
    const infillShare = (this.infillPct / 100) * 0.65 * patternMeta.materialMultiplier;
    const partPolymerVol = partVolCm3 * (shellShare + infillShare);
    const totalVol = partPolymerVol + supVolCm3;
    const filamentG = totalVol * 1.24;
    const supportG = supVolCm3 * 1.24;
    const filamentM = filamentG / 2.98;
    const estMinutes = Math.max(
      12,
      Math.round((partPolymerVol * patternMeta.timeMultiplier + supVolCm3 * 1.35) * 1.65 + layerCount * 0.14)
    );
    return {
      totalLayers: layerCount,
      layerHeight: this.layerH,
      infillPct: this.infillPct,
      infillPattern: this.infillPattern,
      wallCount: this.wallCount,
      partVolumeCm3: partVolCm3,
      supportVolumeCm3: Number(supVolCm3.toFixed(2)),
      supportRequired: overhangInfo.supportRequired,
      supportActive,
      overhangAreaCm2: overhangInfo.overhangAreaCm2,
      maxOverhangAngleDeg: overhangInfo.maxOverhangAngleDeg,
      filamentGrams: filamentG,
      supportGrams: Number(supportG.toFixed(2)),
      filamentLengthM: filamentM,
      estMinutes,
      supportSegments: supportColCount,
    };
  }
}

export function calcClient3DPrintCost(params: {
  volumeCm3: number;
  supportVolumeCm3?: number;
  supportActive?: boolean;
  material: string;
  layerHeightMm: number;
  infillPercent: number;
  infillPattern?: InfillPattern;
  quantity: number;
  swatchKey: string;
}): {
  unitPartPrice: number;
  unitSupportPrice: number;
  unitPrice: number;
  supportSubtotal: number;
  subtotal: number;
  gst: number;
  total: number;
  specialtyApplied: boolean;
  supportIncluded: boolean;
} {
  const mat = CLIENT_MATERIALS[params.material] || CLIENT_MATERIALS.PLA;
  const swatch = FILAMENT_COLORS.find((c) => c.key === params.swatchKey);
  const patternMeta =
    INFILL_PATTERNS.find((p) => p.key === normalizeInfillPattern(params.infillPattern)) ||
    INFILL_PATTERNS[0];
  const effectiveVol = Math.max(
    1.5,
    params.volumeCm3 * (0.28 + (params.infillPercent / 100) * 0.72 * patternMeta.materialMultiplier)
  );
  const layerFactor =
    params.layerHeightMm <= 0.12
      ? 1.38
      : params.layerHeightMm <= 0.16
      ? 1.18
      : params.layerHeightMm >= 0.28
      ? 0.9
      : 1.0;
  const specialtyFactor = swatch?.specialty ? 1.15 : 1.0;
  const rawPartUnit = Math.max(mat.minCharge, effectiveVol * mat.ratePerCm3 * layerFactor * specialtyFactor);
  const supVol = params.supportActive ? Math.max(0, params.supportVolumeCm3 || 0) : 0;
  // Support cost covers extra filament + print time + support interface overhead
  const rawSupportUnit = supVol > 0 ? Math.max(25, supVol * mat.ratePerCm3 * 1.25 * layerFactor) : 0;

  const qty = Math.max(1, params.quantity);
  const qtyDiscount = qty >= 20 ? 0.82 : qty >= 10 ? 0.88 : qty >= 5 ? 0.93 : 1.0;
  const unitPartPrice = Math.round(rawPartUnit * qtyDiscount);
  const unitSupportPrice = Math.round(rawSupportUnit * qtyDiscount);
  const unitPrice = unitPartPrice + unitSupportPrice;
  const supportSubtotal = unitSupportPrice * qty;
  const subtotal = unitPrice * qty;
  const gst = Math.round(subtotal * 0.18);
  return {
    unitPartPrice,
    unitSupportPrice,
    unitPrice,
    supportSubtotal,
    subtotal,
    gst,
    total: subtotal + gst,
    specialtyApplied: Boolean(swatch?.specialty),
    supportIncluded: unitSupportPrice > 0,
  };
}

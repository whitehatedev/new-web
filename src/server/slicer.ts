import fs from 'fs';
import path from 'path';

export interface SlicingInput {
  filePath?: string;
  fileBuffer?: Buffer;
  fileName: string;
  fileSizeBytes: number;
  technology: string;
  material: {
    name: string;
    densityGcm3: number;
    ratePerGramInr: number;
  };
  machine: {
    name: string;
    buildVolumeX: number;
    buildVolumeY: number;
    buildVolumeZ: number;
    hourlyRateInr: number;
    minOrderInr: number;
    wastagePercent: number;
    labourFeeInr: number;
    finishingFeeInr: number;
  };
  layerHeightMm: number;
  infillPercent: number;
  infillPattern?: string;
  wallCount?: number;
  printSpeedMmS?: number;
  nozzleDiameterMm?: number;
  buildOrientation?: string;
  scalePercent?: number;
  rotationXDeg?: number;
  rotationYDeg?: number;
  rotationZDeg?: number;
  supportEnabled: boolean;
  supportMode?: 'auto' | 'on' | 'off';
  quantity: number;
  finishingOption: string;
  gstPercent?: number;
  shippingInr?: number;
}

export interface SlicingResult {
  fileFormat: string;
  triangleCount: number;
  boundingBoxMm: { x: number; y: number; z: number };
  rotationDeg?: { x: number; y: number; z: number };
  volumeCm3: number;
  surfaceAreaCm2: number;
  overhangAreaCm2: number;
  supportRequired: boolean;
  supportActive: boolean;
  infillPattern: string;
  estimatedWeightG: number;
  supportWeightG: number;
  estimatedPrintMinutes: number;
  layerCount: number;
  technicalReviewRequired: boolean;
  slicingStatus: 'Slicing Completed' | 'Technical Review Required';
  warnings: string[];
  pricingBreakdown: {
    materialCostInr: number;
    machineCostInr: number;
    supportCostInr: number;
    wastageCostInr: number;
    labourCostInr: number;
    finishingCostInr: number;
    subtotalInr: number;
    deliveryInr: number;
    gstInr: number;
    discountInr: number;
    totalInr: number;
    technicalReviewRequired: boolean;
    warnings: string[];
  };
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface MeshMetrics {
  triangleCount: number;
  min: Vec3;
  max: Vec3;
  volumeMm3: number;
  surfaceAreaMm2: number;
  overhangAreaMm2: number;
  downwardFaces: Array<{ area: number; minZ: number; avgZ: number }>;
}

const INFILL_PATTERN_FACTORS: Record<string, { material: number; time: number }> = {
  grid: { material: 1.0, time: 1.0 },
  lines: { material: 0.94, time: 0.94 },
  triangles: { material: 1.04, time: 1.05 },
  tri_hexagon: { material: 1.02, time: 1.04 },
  cubic: { material: 1.05, time: 1.06 },
  cubic_subdivision: { material: 0.88, time: 0.95 },
  octet: { material: 1.06, time: 1.08 },
  quarter_cubic: { material: 1.03, time: 1.05 },
  concentric: { material: 0.95, time: 0.96 },
  zig_zag: { material: 0.96, time: 0.93 },
  cross: { material: 1.02, time: 1.04 },
  cross_3d: { material: 1.07, time: 1.1 },
  gyroid: { material: 1.04, time: 1.12 },
  lightning: { material: 0.45, time: 0.65 },
};

function accumulateTriangle(
  v0: Vec3,
  v1: Vec3,
  v2: Vec3,
  metrics: MeshMetrics
) {
  metrics.triangleCount += 1;

  for (const v of [v0, v1, v2]) {
    if (v.x < metrics.min.x) metrics.min.x = v.x;
    if (v.y < metrics.min.y) metrics.min.y = v.y;
    if (v.z < metrics.min.z) metrics.min.z = v.z;
    if (v.x > metrics.max.x) metrics.max.x = v.x;
    if (v.y > metrics.max.y) metrics.max.y = v.y;
    if (v.z > metrics.max.z) metrics.max.z = v.z;
  }

  // Signed tetrahedral volume: v0 . (v1 x v2) / 6
  const cx = v1.y * v2.z - v1.z * v2.y;
  const cy = v1.z * v2.x - v1.x * v2.z;
  const cz = v1.x * v2.y - v1.y * v2.x;
  metrics.volumeMm3 += (v0.x * cx + v0.y * cy + v0.z * cz) / 6;

  // Cross product (v1 - v0) x (v2 - v0) for face area & normal
  const ax = v1.x - v0.x;
  const ay = v1.y - v0.y;
  const az = v1.z - v0.z;
  const bx = v2.x - v0.x;
  const by = v2.y - v0.y;
  const bz = v2.z - v0.z;

  const nx = ay * bz - az * by;
  const ny = az * bx - ax * bz;
  const nz = ax * by - ay * bx;
  const normLen = Math.sqrt(nx * nx + ny * ny + nz * nz);
  if (normLen > 1e-9) {
    const area = 0.5 * normLen;
    metrics.surfaceAreaMm2 += area;
    const unitZ = nz / normLen;
    if (unitZ < -0.58) {
      const minTriZ = Math.min(v0.z, v1.z, v2.z);
      const avgTriZ = (v0.z + v1.z + v2.z) / 3;
      metrics.downwardFaces.push({ area, minZ: minTriZ, avgZ: avgTriZ });
    }
  }
}

function finalizeOverhangAreaMm2(metrics: MeshMetrics): { overhangAreaMm2: number; avgOverhangDropMm: number } {
  const bedCutoffZ = metrics.min.z + 0.65;
  let overhangAreaMm2 = 0;
  let weightedDrop = 0;
  for (const f of metrics.downwardFaces) {
    if (f.minZ > bedCutoffZ) {
      overhangAreaMm2 += f.area;
      weightedDrop += f.area * Math.max(0, f.avgZ - metrics.min.z);
    }
  }
  metrics.overhangAreaMm2 = overhangAreaMm2;
  return {
    overhangAreaMm2,
    avgOverhangDropMm: overhangAreaMm2 > 0 ? weightedDrop / overhangAreaMm2 : 0,
  };
}

interface RotationParams {
  active: boolean;
  cosX: number;
  sinX: number;
  cosY: number;
  sinY: number;
  cosZ: number;
  sinZ: number;
}

function makeRotationParams(rxDeg = 0, ryDeg = 0, rzDeg = 0): RotationParams {
  const rx = (((Number(rxDeg) || 0) % 360) * Math.PI) / 180;
  const ry = (((Number(ryDeg) || 0) % 360) * Math.PI) / 180;
  const rz = (((Number(rzDeg) || 0) % 360) * Math.PI) / 180;
  const active = Math.abs(rx) > 1e-6 || Math.abs(ry) > 1e-6 || Math.abs(rz) > 1e-6;
  return {
    active,
    cosX: Math.cos(rx),
    sinX: Math.sin(rx),
    cosY: Math.cos(ry),
    sinY: Math.sin(ry),
    cosZ: Math.cos(rz),
    sinZ: Math.sin(rz),
  };
}

function rotateVec3(v: Vec3, r: RotationParams): Vec3 {
  if (!r.active) return v;
  const y1 = v.y * r.cosX - v.z * r.sinX;
  const z1 = v.y * r.sinX + v.z * r.cosX;
  const x2 = v.x * r.cosY + z1 * r.sinY;
  const z2 = -v.x * r.sinY + z1 * r.cosY;
  const x3 = x2 * r.cosZ - y1 * r.sinZ;
  const y3 = x2 * r.sinZ + y1 * r.cosZ;
  return { x: x3, y: y3, z: z2 };
}

function parseStlBuffer(buffer: Buffer, rot: RotationParams): MeshMetrics {
  const metrics: MeshMetrics = {
    triangleCount: 0,
    min: { x: Infinity, y: Infinity, z: Infinity },
    max: { x: -Infinity, y: -Infinity, z: -Infinity },
    volumeMm3: 0,
    surfaceAreaMm2: 0,
    overhangAreaMm2: 0,
    downwardFaces: [],
  };

  if (buffer.length < 84) {
    throw new Error('Invalid STL file: buffer too small.');
  }

  const headerStr = buffer.subarray(0, 80).toString('utf8').trimStart();
  const declaredTriangles = buffer.readUInt32LE(80);
  const expectedBinarySize = 84 + declaredTriangles * 50;

  // Check if binary STL matches expected byte length (within tolerance)
  const isBinary =
    !headerStr.startsWith('solid') ||
    Math.abs(buffer.length - expectedBinarySize) <= 2;

  if (isBinary && buffer.length >= expectedBinarySize && declaredTriangles > 0) {
    let offset = 84;
    for (let i = 0; i < declaredTriangles; i++) {
      // Skip 12 bytes normal, read 3 vertices (9 floats)
      const v0 = rotateVec3(
        {
          x: buffer.readFloatLE(offset + 12),
          y: buffer.readFloatLE(offset + 16),
          z: buffer.readFloatLE(offset + 20),
        },
        rot
      );
      const v1 = rotateVec3(
        {
          x: buffer.readFloatLE(offset + 24),
          y: buffer.readFloatLE(offset + 28),
          z: buffer.readFloatLE(offset + 32),
        },
        rot
      );
      const v2 = rotateVec3(
        {
          x: buffer.readFloatLE(offset + 36),
          y: buffer.readFloatLE(offset + 40),
          z: buffer.readFloatLE(offset + 44),
        },
        rot
      );
      accumulateTriangle(v0, v1, v2, metrics);
      offset += 50;
    }
    return metrics;
  }

  // ASCII STL fallback
  const text = buffer.toString('utf8');
  const vertexRegex = /vertex\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)/g;
  const verts: Vec3[] = [];
  let match: RegExpExecArray | null;
  while ((match = vertexRegex.exec(text)) !== null) {
    verts.push(
      rotateVec3(
        {
          x: parseFloat(match[1]),
          y: parseFloat(match[2]),
          z: parseFloat(match[3]),
        },
        rot
      )
    );
    if (verts.length === 3) {
      accumulateTriangle(verts[0], verts[1], verts[2], metrics);
      verts.length = 0;
    }
  }

  if (metrics.triangleCount === 0) {
    throw new Error('Could not parse any valid facets from STL file.');
  }

  return metrics;
}

function parseObjBuffer(buffer: Buffer, rot: RotationParams): MeshMetrics {
  const metrics: MeshMetrics = {
    triangleCount: 0,
    min: { x: Infinity, y: Infinity, z: Infinity },
    max: { x: -Infinity, y: -Infinity, z: -Infinity },
    volumeMm3: 0,
    surfaceAreaMm2: 0,
    overhangAreaMm2: 0,
    downwardFaces: [],
  };

  const vertices: Vec3[] = [];
  const lines = buffer.toString('utf8').split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith('v ')) {
      const parts = line.split(/\s+/);
      if (parts.length >= 4) {
        vertices.push(
          rotateVec3(
            {
              x: parseFloat(parts[1]),
              y: parseFloat(parts[2]),
              z: parseFloat(parts[3]),
            },
            rot
          )
        );
      }
    } else if (line.startsWith('f ')) {
      const parts = line.slice(2).trim().split(/\s+/);
      const indices: number[] = [];
      for (const p of parts) {
        const idxStr = p.split('/')[0];
        const rawIdx = parseInt(idxStr, 10);
        if (!Number.isNaN(rawIdx)) {
          const resolved = rawIdx > 0 ? rawIdx - 1 : vertices.length + rawIdx;
          if (resolved >= 0 && resolved < vertices.length) {
            indices.push(resolved);
          }
        }
      }
      // Triangulate polygon fan
      for (let i = 1; i + 1 < indices.length; i++) {
        accumulateTriangle(
          vertices[indices[0]],
          vertices[indices[i]],
          vertices[indices[i + 1]],
          metrics
        );
      }
    }
  }

  if (metrics.triangleCount === 0) {
    throw new Error('Could not parse any valid polygon faces from OBJ file.');
  }

  return metrics;
}

export function analyzeAndSliceModel(input: SlicingInput): SlicingResult {
  const extDot = path.extname(input.fileName).toLowerCase();
  const ext = extDot.replace('.', '').toUpperCase();
  const warnings: string[] = [];

  if (
    ['.gcode', '.gco', '.g', '.bgcode', '.gx', '.x3g', '.ctb', '.goo', '.pwmo', '.sl1'].includes(extDot)
  ) {
    throw new Error(
      `Sliced printer files (${ext}) cannot be processed as customer 3D designs. Please upload an original 3D design file (STL, OBJ, 3MF, STEP/STP, IGES/IGS).`
    );
  }

  if (ext === 'STEP' || ext === 'STP' || ext === '3MF' || ext === 'IGES' || ext === 'IGS') {
    warnings.push(
      `${ext} CAD/archive package uploaded. Original file and printing parameters are saved; geometry conversion and toolpath slicing are queued for engineering review.`
    );
    const rawPattern = String(input.infillPattern || 'grid')
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');
    const normalizedPattern = INFILL_PATTERN_FACTORS[rawPattern] ? rawPattern : 'grid';
    return {
      fileFormat: ext,
      triangleCount: 0,
      boundingBoxMm: { x: 0, y: 0, z: 0 },
      volumeCm3: 0,
      surfaceAreaCm2: 0,
      overhangAreaCm2: 0,
      supportRequired: Boolean(input.supportEnabled),
      supportActive: Boolean(input.supportEnabled),
      infillPattern: normalizedPattern,
      estimatedWeightG: 0,
      supportWeightG: 0,
      estimatedPrintMinutes: 0,
      layerCount: 0,
      technicalReviewRequired: true,
      slicingStatus: 'Technical Review Required',
      warnings,
      pricingBreakdown: {
        materialCostInr: 0,
        machineCostInr: 0,
        supportCostInr: 0,
        wastageCostInr: 0,
        labourCostInr: 0,
        finishingCostInr: 0,
        subtotalInr: 0,
        deliveryInr: 0,
        gstInr: 0,
        discountInr: 0,
        totalInr: 0,
        technicalReviewRequired: true,
        warnings,
      },
    };
  }

  const buffer = input.fileBuffer
    ? input.fileBuffer
    : input.filePath
      ? fs.readFileSync(input.filePath)
      : (() => {
          throw new Error('3D CAD file buffer or path is required for slicing.');
        })();
  const rotX = ((Number(input.rotationXDeg || 0) % 360) + 360) % 360;
  const rotY = ((Number(input.rotationYDeg || 0) % 360) + 360) % 360;
  const rotZ = ((Number(input.rotationZDeg || 0) % 360) + 360) % 360;
  const rotParams = makeRotationParams(rotX, rotY, rotZ);

  let metrics: MeshMetrics;
  try {
    if (ext === 'STL') {
      metrics = parseStlBuffer(buffer, rotParams);
    } else if (ext === 'OBJ') {
      metrics = parseObjBuffer(buffer, rotParams);
    } else {
      throw new Error(`Unsupported mesh format: ${ext}`);
    }
  } catch (err: any) {
    warnings.push(err?.message || 'Mesh validation failed; queued for engineering review.');
    return {
      fileFormat: ext || 'UNKNOWN',
      triangleCount: 0,
      boundingBoxMm: { x: 0, y: 0, z: 0 },
      volumeCm3: 0,
      surfaceAreaCm2: 0,
      overhangAreaCm2: 0,
      supportRequired: Boolean(input.supportEnabled),
      supportActive: Boolean(input.supportEnabled),
      infillPattern: 'grid',
      estimatedWeightG: 0,
      supportWeightG: 0,
      estimatedPrintMinutes: 0,
      layerCount: 0,
      technicalReviewRequired: true,
      slicingStatus: 'Technical Review Required',
      warnings,
      pricingBreakdown: {
        materialCostInr: 0,
        machineCostInr: 0,
        supportCostInr: 0,
        wastageCostInr: 0,
        labourCostInr: 0,
        finishingCostInr: 0,
        subtotalInr: 0,
        deliveryInr: 0,
        gstInr: 0,
        discountInr: 0,
        totalInr: 0,
        technicalReviewRequired: true,
        warnings,
      },
    };
  }

  const scalePercent = Math.max(10, Math.min(500, Number(input.scalePercent || 100)));
  const scaleFactor = scalePercent / 100;

  const dimX = Number((Math.max(0.1, metrics.max.x - metrics.min.x) * scaleFactor).toFixed(2));
  const dimY = Number((Math.max(0.1, metrics.max.y - metrics.min.y) * scaleFactor).toFixed(2));
  const dimZ = Number((Math.max(0.1, metrics.max.z - metrics.min.z) * scaleFactor).toFixed(2));

  let technicalReviewRequired = false;

  if (
    dimX > input.machine.buildVolumeX ||
    dimY > input.machine.buildVolumeY ||
    dimZ > input.machine.buildVolumeZ
  ) {
    technicalReviewRequired = true;
    warnings.push(
      `Model dimensions (${dimX} × ${dimY} × ${dimZ} mm at ${scalePercent}% scale) exceed ${input.machine.name} build volume (${input.machine.buildVolumeX} × ${input.machine.buildVolumeY} × ${input.machine.buildVolumeZ} mm). Multi-part splitting or industrial printer review required.`
    );
  }

  if (dimX < 2 && dimY < 2 && dimZ < 2) {
    warnings.push('Model bounding box is under 2 mm; verify units (mm vs meters) before production.');
  }

  const { overhangAreaMm2, avgOverhangDropMm } = finalizeOverhangAreaMm2(metrics);
  const absVolumeCm3 = Math.max(0.05, (Math.abs(metrics.volumeMm3) / 1000) * Math.pow(scaleFactor, 3));
  const surfaceAreaCm2 = Math.max(0.1, (metrics.surfaceAreaMm2 / 100) * Math.pow(scaleFactor, 2));
  const overhangAreaCm2 = Math.max(0, (overhangAreaMm2 / 100) * Math.pow(scaleFactor, 2));
  const supportRequired = overhangAreaCm2 >= 0.12;

  const requestedSupportMode =
    input.supportMode || (input.supportEnabled ? 'auto' : 'off');
  const supportActive =
    requestedSupportMode === 'on' || (requestedSupportMode === 'auto' && supportRequired);

  if (supportRequired && requestedSupportMode === 'off') {
    warnings.push(
      `Elevated overhangs detected (${overhangAreaCm2.toFixed(1)} cm² >45°), but supports are turned off. Enabling Auto Overhang Supports is recommended for clean print quality.`
    );
  }

  const rawPattern = String(input.infillPattern || 'grid')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  const infillPattern = INFILL_PATTERN_FACTORS[rawPattern] ? rawPattern : 'grid';
  const patternFactor = INFILL_PATTERN_FACTORS[infillPattern];

  const wallCount = Math.max(1, Math.min(12, Number(input.wallCount || 3)));
  const nozzleDiameterMm = Math.max(0.15, Math.min(1.2, Number(input.nozzleDiameterMm || 0.4)));
  const printSpeedMmS = Math.max(15, Math.min(300, Number(input.printSpeedMmS || 60)));

  const shellThicknessCm =
    input.technology === 'SLA'
      ? 0.14
      : Math.max(0.06, Math.min(0.45, (wallCount * nozzleDiameterMm) / 10));
  const maxShellVolumeCm3 = Math.min(absVolumeCm3, surfaceAreaCm2 * shellThicknessCm);
  const interiorVolumeCm3 = Math.max(0, absVolumeCm3 - maxShellVolumeCm3);
  const effectiveInfillRatio =
    input.technology === 'SLA'
      ? 1.0
      : Math.max(0.08, Math.min(1, (input.infillPercent / 100) * patternFactor.material));

  const partPolymerCm3 = maxShellVolumeCm3 + interiorVolumeCm3 * effectiveInfillRatio;

  // Support filament volume proportional to elevated downward overhang area & drop height
  const effectiveOverhangAreaCm2 =
    requestedSupportMode === 'on' && !supportRequired
      ? Math.max(0.5, surfaceAreaCm2 * 0.06)
      : overhangAreaCm2;
  const effectiveDropCm = Math.max(0.35, Math.min((avgOverhangDropMm * scaleFactor) / 10 || dimZ / 10, 4.5));
  const supportVolumeCm3 = supportActive
    ? Math.max(0.25, effectiveOverhangAreaCm2 * effectiveDropCm * 0.16)
    : 0;

  const partWeightPerUnitG = Number((partPolymerCm3 * input.material.densityGcm3).toFixed(2));
  const supportWeightPerUnitG = Number((supportVolumeCm3 * input.material.densityGcm3).toFixed(2));

  const totalWeightG = Number(((partWeightPerUnitG + supportWeightPerUnitG) * input.quantity).toFixed(2));
  const layerCount = Math.max(1, Math.ceil(dimZ / input.layerHeightMm));

  // Volumetric extrusion rate (cm3/hr) scaled by layer height, nozzle diameter, speed & pattern
  const speedMultiplier = Math.max(0.55, Math.min(2.2, printSpeedMmS / 60));
  const baseVolumetricRateCm3PerHr =
    input.technology === 'SLA'
      ? 22 * (input.layerHeightMm / 0.05) * 0.35
      : 14 * (input.layerHeightMm / 0.2) * (nozzleDiameterMm / 0.4) * speedMultiplier;
  const effectiveFlowCm3PerHr = Math.max(4, baseVolumetricRateCm3PerHr);
  const extrusionHours =
    ((partPolymerCm3 * patternFactor.time + supportVolumeCm3 * 1.15) * input.quantity) /
    effectiveFlowCm3PerHr;
  const layerTransitionOverheadHours = (layerCount * 1.4 * input.quantity) / 3600;
  const warmupHours = 0.12;
  const estimatedPrintMinutes = Math.max(
    12,
    Math.round((extrusionHours + layerTransitionOverheadHours + warmupHours) * 60)
  );

  // Pricing breakdown:
  // Material cost = Part material consumption × rate
  // Machine cost = Estimated printing time × Machine hourly rate
  // Support cost = Support material consumption + support removal prep overhead when required
  const materialCostInr = Math.round(partWeightPerUnitG * input.quantity * input.material.ratePerGramInr);
  const supportCostInr = supportActive
    ? Math.max(
        25 * input.quantity,
        Math.round(supportWeightPerUnitG * input.quantity * input.material.ratePerGramInr * 1.15)
      )
    : 0;
  const machineCostInr = Math.round((estimatedPrintMinutes / 60) * input.machine.hourlyRateInr);
  const wastageCostInr = Math.round(
    (materialCostInr + supportCostInr) * (input.machine.wastagePercent / 100)
  );
  const labourCostInr = input.machine.labourFeeInr;
  const finishingCostInr =
    input.finishingOption && input.finishingOption !== 'Standard As-Printed'
      ? input.machine.finishingFeeInr * input.quantity
      : 0;

  const rawSubtotal =
    materialCostInr +
    machineCostInr +
    supportCostInr +
    wastageCostInr +
    labourCostInr +
    finishingCostInr;
  const subtotalInr = Math.max(input.machine.minOrderInr, rawSubtotal);
  const deliveryInr = input.shippingInr ?? 99;
  const gstPercent = input.gstPercent ?? 18;
  const gstInr = Math.round((subtotalInr * gstPercent) / 100);
  const discountInr = 0;
  const totalInr = subtotalInr + deliveryInr + gstInr - discountInr;

  return {
    fileFormat: ext,
    triangleCount: metrics.triangleCount,
    boundingBoxMm: { x: dimX, y: dimY, z: dimZ },
    rotationDeg: { x: rotX, y: rotY, z: rotZ },
    volumeCm3: Number(absVolumeCm3.toFixed(2)),
    surfaceAreaCm2: Number(surfaceAreaCm2.toFixed(2)),
    overhangAreaCm2: Number(overhangAreaCm2.toFixed(2)),
    supportRequired,
    supportActive,
    infillPattern,
    estimatedWeightG: totalWeightG,
    supportWeightG: Number((supportWeightPerUnitG * input.quantity).toFixed(2)),
    estimatedPrintMinutes,
    layerCount,
    technicalReviewRequired,
    slicingStatus: technicalReviewRequired ? 'Technical Review Required' : 'Slicing Completed',
    warnings,
    pricingBreakdown: {
      materialCostInr,
      machineCostInr,
      supportCostInr,
      wastageCostInr,
      labourCostInr,
      finishingCostInr,
      subtotalInr,
      deliveryInr,
      gstInr,
      discountInr,
      totalInr,
      technicalReviewRequired,
      warnings,
    },
  };
}

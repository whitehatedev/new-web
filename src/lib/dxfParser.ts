export interface LaserVariant {
  id: string;
  name: string;
  category: string;
  thicknessMm: number;
  ratePerCm: number;
  isAcrylic?: boolean;
}

export interface AcrylicColorSwatch {
  key: string;
  name: string;
  hex: string;
  premium: boolean;
  mult: number;
}

export interface DxfSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DxfParseResult {
  segments: DxfSegment[];
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  w: number;
  h: number;
  cutLenMm: number;
  entityCount: number;
  entityCounts: Record<string, number>;
  fitsBed: boolean;
}

export interface LaserPricing {
  ratePerCm: number;
  cutLenCm: number;
  cutCost: number;
  setupFee: number;
  unitCost: number;
  totalBeforeGst: number;
  gst: number;
  totalWithGst: number;
  areaCm2: number;
  cutLenMm: number;
  variant: LaserVariant;
  color: AcrylicColorSwatch;
}

export const LASER_BED_MM = 500;

export const LASER_VARIANTS: LaserVariant[] = [
  { id: 'acr-2', name: 'Acrylic 2 mm', category: 'Acrylic', thicknessMm: 2, ratePerCm: 10, isAcrylic: true },
  { id: 'acr-3', name: 'Acrylic 3 mm', category: 'Acrylic', thicknessMm: 3, ratePerCm: 12, isAcrylic: true },
  { id: 'acr-4', name: 'Acrylic 4 mm', category: 'Acrylic', thicknessMm: 4, ratePerCm: 15, isAcrylic: true },
  { id: 'acr-5', name: 'Acrylic 5 mm', category: 'Acrylic', thicknessMm: 5, ratePerCm: 18, isAcrylic: true },
  { id: 'mdf-2', name: 'MDF 2 mm', category: 'MDF', thicknessMm: 2, ratePerCm: 5 },
  { id: 'mdf-3', name: 'MDF 3 mm', category: 'MDF', thicknessMm: 3, ratePerCm: 7 },
  { id: 'mdf-4', name: 'MDF 4 mm', category: 'MDF', thicknessMm: 4, ratePerCm: 9 },
  { id: 'mdf-5', name: 'MDF 5 mm', category: 'MDF', thicknessMm: 5, ratePerCm: 11 },
  { id: 'abs-2', name: 'ABS 2 mm', category: 'ABS', thicknessMm: 2, ratePerCm: 14 },
  { id: 'abs-3', name: 'ABS 3 mm', category: 'ABS', thicknessMm: 3, ratePerCm: 17 },
  { id: 'abs-4', name: 'ABS 4 mm', category: 'ABS', thicknessMm: 4, ratePerCm: 20 },
  { id: 'abs-5', name: 'ABS 5 mm', category: 'ABS', thicknessMm: 5, ratePerCm: 24 },
  { id: 'mir-3', name: 'Mirror Acrylic 3 mm', category: 'Specialty', thicknessMm: 3, ratePerCm: 20 },
  { id: 'pc-3', name: 'Polycarbonate 3 mm', category: 'Specialty', thicknessMm: 3, ratePerCm: 19 },
  { id: 'tex-3', name: '1-Side Textured Acrylic 3 mm', category: 'Specialty', thicknessMm: 3, ratePerCm: 16 },
];

export const ACRYLIC_COLORS: AcrylicColorSwatch[] = [
  { key: 'clear', name: 'Clear / Transparent', hex: 'transparent', premium: true, mult: 1.2 },
  { key: 'black', name: 'Black', hex: '#1a1a1a', premium: false, mult: 1.0 },
  { key: 'white', name: 'White', hex: '#f8f8f8', premium: false, mult: 1.0 },
  { key: 'grey', name: 'Smoke / Grey', hex: '#6b7280', premium: false, mult: 1.0 },
  { key: 'red', name: 'Red', hex: '#dc2626', premium: false, mult: 1.0 },
  { key: 'blue', name: 'Blue', hex: '#2563eb', premium: false, mult: 1.0 },
  { key: 'green', name: 'Green', hex: '#16a34a', premium: false, mult: 1.0 },
  { key: 'yellow', name: 'Yellow', hex: '#eab308', premium: false, mult: 1.0 },
  { key: 'orange', name: 'Orange', hex: '#f97316', premium: false, mult: 1.0 },
  { key: 'mirror', name: 'Mirror Gold', hex: '#d4a017', premium: true, mult: 1.3 },
];

export function parseDXF(text: string): DxfParseResult {
  const rawLines = text.split(/\r?\n/);
  const pairs: { code: number; val: string }[] = [];
  for (let i = 0; i + 1 < rawLines.length; i += 2) {
    pairs.push({ code: parseInt(rawLines[i].trim(), 10), val: rawLines[i + 1].trim() });
  }

  let inEntities = false;
  let curType = '';
  let curData: Record<number, number | string> = {};
  let polyPts: [number, number][] = [];
  let inPolyline = false;
  let polyClosed = false;
  const segments: DxfSegment[] = [];
  let entityCount = 0;
  const entityCounts: Record<string, number> = {};

  const commitEntity = () => {
    if (!curType) return;
    entityCount++;
    entityCounts[curType] = (entityCounts[curType] || 0) + 1;
    if (curType === 'LINE') {
      segments.push({
        x1: Number(curData[10] || 0),
        y1: Number(curData[20] || 0),
        x2: Number(curData[11] || 0),
        y2: Number(curData[21] || 0),
      });
    } else if (curType === 'CIRCLE') {
      const cx = Number(curData[10] || 0);
      const cy = Number(curData[20] || 0);
      const r = Math.abs(Number(curData[40] || 1));
      const steps = 40;
      for (let k = 0; k < steps; k++) {
        const a1 = (k / steps) * Math.PI * 2;
        const a2 = ((k + 1) / steps) * Math.PI * 2;
        segments.push({
          x1: cx + r * Math.cos(a1),
          y1: cy + r * Math.sin(a1),
          x2: cx + r * Math.cos(a2),
          y2: cy + r * Math.sin(a2),
        });
      }
    } else if (curType === 'ARC') {
      const cx = Number(curData[10] || 0);
      const cy = Number(curData[20] || 0);
      const r = Math.abs(Number(curData[40] || 1));
      const sa = (Number(curData[50] || 0) * Math.PI) / 180;
      let ea = (Number(curData[51] || 360) * Math.PI) / 180;
      if (ea <= sa) ea += Math.PI * 2;
      const steps = 28;
      for (let k = 0; k < steps; k++) {
        const a1 = sa + (k / steps) * (ea - sa);
        const a2 = sa + ((k + 1) / steps) * (ea - sa);
        segments.push({
          x1: cx + r * Math.cos(a1),
          y1: cy + r * Math.sin(a1),
          x2: cx + r * Math.cos(a2),
          y2: cy + r * Math.sin(a2),
        });
      }
    } else if (curType === 'ELLIPSE') {
      const cx = Number(curData[10] || 0);
      const cy = Number(curData[20] || 0);
      const mx = Number(curData[11] || 10);
      const my = Number(curData[21] || 0);
      const ratio = Number(curData[40] || 0.5);
      const aLen = Math.hypot(mx, my);
      const bLen = aLen * ratio;
      const rot = Math.atan2(my, mx);
      const steps = 40;
      for (let k = 0; k < steps; k++) {
        const t1 = (k / steps) * Math.PI * 2;
        const t2 = ((k + 1) / steps) * Math.PI * 2;
        const lx1 = aLen * Math.cos(t1);
        const ly1 = bLen * Math.sin(t1);
        const lx2 = aLen * Math.cos(t2);
        const ly2 = bLen * Math.sin(t2);
        segments.push({
          x1: cx + lx1 * Math.cos(rot) - ly1 * Math.sin(rot),
          y1: cy + lx1 * Math.sin(rot) + ly1 * Math.cos(rot),
          x2: cx + lx2 * Math.cos(rot) - ly2 * Math.sin(rot),
          y2: cy + lx2 * Math.sin(rot) + ly2 * Math.cos(rot),
        });
      }
    } else if ((curType === 'LWPOLYLINE' || curType === 'SPLINE') && polyPts.length >= 2) {
      for (let k = 0; k + 1 < polyPts.length; k++) {
        segments.push({ x1: polyPts[k][0], y1: polyPts[k][1], x2: polyPts[k + 1][0], y2: polyPts[k + 1][1] });
      }
      if (polyClosed && polyPts.length >= 3) {
        segments.push({
          x1: polyPts[polyPts.length - 1][0],
          y1: polyPts[polyPts.length - 1][1],
          x2: polyPts[0][0],
          y2: polyPts[0][1],
        });
      }
    }
    curType = '';
    curData = {};
    polyPts = [];
    polyClosed = false;
  };

  for (let i = 0; i < pairs.length; i++) {
    const { code, val } = pairs[i];
    if (code === 2 && val === 'ENTITIES') {
      inEntities = true;
      continue;
    }
    if (code === 0 && val === 'ENDSEC' && inEntities) {
      commitEntity();
      inEntities = false;
      continue;
    }
    if (!inEntities) continue;

    if (code === 0) {
      if (val === 'VERTEX') {
        inPolyline = true;
        continue;
      }
      if (val === 'SEQEND') {
        if (inPolyline && polyPts.length >= 2) {
          for (let k = 0; k + 1 < polyPts.length; k++) {
            segments.push({ x1: polyPts[k][0], y1: polyPts[k][1], x2: polyPts[k + 1][0], y2: polyPts[k + 1][1] });
          }
          if (polyClosed && polyPts.length >= 3) {
            segments.push({
              x1: polyPts[polyPts.length - 1][0],
              y1: polyPts[polyPts.length - 1][1],
              x2: polyPts[0][0],
              y2: polyPts[0][1],
            });
          }
        }
        inPolyline = false;
        polyPts = [];
        curType = '';
        continue;
      }
      commitEntity();
      curType = val;
      curData = {};
      polyPts = [];
      polyClosed = false;
      if (val === 'POLYLINE') {
        inPolyline = true;
        entityCount++;
        entityCounts['POLYLINE'] = (entityCounts['POLYLINE'] || 0) + 1;
      }
      continue;
    }

    const num = parseFloat(val);
    if (inPolyline && curType === 'POLYLINE') {
      if (code === 70 && (num & 1) === 1) polyClosed = true;
      if (code === 10) polyPts.push([num, 0]);
      if (code === 20 && polyPts.length > 0) polyPts[polyPts.length - 1][1] = num;
    } else if (curType === 'LWPOLYLINE' || curType === 'SPLINE') {
      if (code === 70 && (num & 1) === 1) polyClosed = true;
      if (code === 10) polyPts.push([num, 0]);
      if (code === 20 && polyPts.length > 0) polyPts[polyPts.length - 1][1] = num;
    } else {
      curData[code] = Number.isNaN(num) ? val : num;
    }
  }
  commitEntity();

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let cutLenMm = 0;

  for (const s of segments) {
    minX = Math.min(minX, s.x1, s.x2);
    maxX = Math.max(maxX, s.x1, s.x2);
    minY = Math.min(minY, s.y1, s.y2);
    maxY = Math.max(maxY, s.y1, s.y2);
    cutLenMm += Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
  }

  const hasDims = Number.isFinite(minX) && maxX >= minX && maxY >= minY;
  const w = hasDims ? Math.max(1, maxX - minX) : 0;
  const h = hasDims ? Math.max(1, maxY - minY) : 0;

  return {
    segments,
    bounds: hasDims ? { minX, maxX, minY, maxY } : { minX: 0, maxX: 0, minY: 0, maxY: 0 },
    w,
    h,
    cutLenMm,
    entityCount,
    entityCounts,
    fitsBed: w <= LASER_BED_MM && h <= LASER_BED_MM,
  };
}

export function drawDXFPreview(
  canvas: HTMLCanvasElement,
  parsed: DxfParseResult,
  materialCategory: string,
  colorHex: string
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < W; gx += 25) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += 25) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  const pad = 34;
  const sc = Math.min((W - pad * 2) / LASER_BED_MM, (H - pad * 2) / LASER_BED_MM);
  const bw = LASER_BED_MM * sc;
  const bh = LASER_BED_MM * sc;
  const bx = (W - bw) / 2;
  const by = (H - bh) / 2;

  ctx.strokeStyle = 'rgba(100, 181, 246, 0.35)';
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(bx, by, bw, bh);
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.78)';
  ctx.font = '10px ui-monospace, monospace';
  ctx.fillText('LASER BED · 500 × 500 mm', bx + 8, by + 15);

  const sw = Math.max(10, parsed.w);
  const sh = Math.max(10, parsed.h);
  const fitSc = Math.min((W - pad * 2.5) / sw, (H - pad * 2.5) / sh);
  const ox = (W - sw * fitSc) / 2;
  const oy = (H - sh * fitSc) / 2;

  ctx.fillStyle =
    materialCategory === 'MDF'
      ? 'rgba(161, 114, 71, 0.35)'
      : colorHex === 'transparent'
      ? 'rgba(224, 242, 254, 0.25)'
      : colorHex || '#e2e8f0';
  ctx.globalAlpha = 0.22;
  ctx.fillRect(ox, oy, sw * fitSc, sh * fitSc);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const s of parsed.segments) {
    const x1 = ox + (s.x1 - parsed.bounds.minX) * fitSc;
    const y1 = oy + (parsed.bounds.maxY - s.y1) * fitSc;
    const x2 = ox + (s.x2 - parsed.bounds.minX) * fitSc;
    const y2 = oy + (parsed.bounds.maxY - s.y2) * fitSc;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fillRect(10, H - 30, 235, 22);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 10px ui-monospace, monospace';
  ctx.fillText(
    `${parsed.w.toFixed(1)} × ${parsed.h.toFixed(1)} mm · Cut ${(parsed.cutLenMm / 10).toFixed(1)} cm`,
    18,
    H - 15
  );
}

export function calcLaserCost(
  variantId: string,
  colorKey: string,
  qty: number,
  parsed: DxfParseResult | null
): LaserPricing {
  const variant = LASER_VARIANTS.find((v) => v.id === variantId) || LASER_VARIANTS[1];
  const color = ACRYLIC_COLORS.find((c) => c.key === colorKey) || ACRYLIC_COLORS[0];

  const areaCm2 = parsed ? Math.max(10, (parsed.w * parsed.h) / 100) : 100;
  const cutLenMm = parsed ? Math.max(40, parsed.cutLenMm) : 400;
  const cutLenCm = cutLenMm / 10;
  const colorMult = variant.isAcrylic ? color.mult : 1.0;
  const ratePerCm = variant.ratePerCm * colorMult;
  const cutCost = Math.round(cutLenCm * ratePerCm);
  const setupFee = 100;
  const unitCost = cutCost + setupFee;
  const safeQty = Math.max(1, qty);
  const totalBeforeGst = unitCost * safeQty;
  const gst = Math.round(totalBeforeGst * 0.18);

  return {
    ratePerCm,
    cutLenCm,
    cutCost,
    setupFee,
    unitCost,
    totalBeforeGst,
    gst,
    totalWithGst: totalBeforeGst + gst,
    areaCm2,
    cutLenMm,
    variant,
    color,
  };
}

import JSZip from 'jszip';
import { jsPDF } from 'jspdf';

export type PcbMaskColor = 'green' | 'white' | 'red' | 'blue' | 'black';
export type PcbLeadTimeKey = 'std' | 'rush' | 'super' | 'flash';

export interface MaskPalette {
  name: string;
  bg: string;
  trace: string;
  pad: string;
  silk: string;
}

export const MASK_COLORS: Record<PcbMaskColor, MaskPalette> = {
  green: { name: 'Green', bg: '#155724', trace: '#247d37', pad: '#d4af37', silk: '#f8fafc' },
  white: { name: 'White', bg: '#eaedf0', trace: '#cfd6dc', pad: '#d4af37', silk: '#111827' },
  red: { name: 'Red', bg: '#991b1b', trace: '#b91c1c', pad: '#d4af37', silk: '#ffffff' },
  blue: { name: 'Blue', bg: '#1e3a8a', trace: '#2563eb', pad: '#d4af37', silk: '#ffffff' },
  black: { name: 'Black', bg: '#18181b', trace: '#2e2e33', pad: '#d4af37', silk: '#f4f4f5' },
};

export const BUILD_TIMES: Record<PcbLeadTimeKey, { label: string; badge: string; mult: number; add: number; days: number }> = {
  std: { label: '24 to 48 hrs', badge: 'Standard', mult: 1.0, add: 0, days: 3 },
  rush: { label: '12 to 24 hrs', badge: 'Rush', mult: 1.35, add: 600, days: 2 },
  super: { label: '8 to 12 hrs', badge: 'Super Rush', mult: 1.7, add: 1200, days: 1 },
  flash: { label: '4 to 8 hrs', badge: 'Flash', mult: 2.2, add: 2200, days: 1 },
};

export type GerberLayerKey =
  | 'topCu'
  | 'botCu'
  | 'in1Cu'
  | 'in2Cu'
  | 'topSilk'
  | 'botSilk'
  | 'topMask'
  | 'botMask'
  | 'outline'
  | 'drill'
  | 'other';

export interface GerberTrace {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w: number;
}

export interface GerberPad {
  x: number;
  y: number;
  w: number;
  h: number;
  shape: 'C' | 'R' | 'O' | 'P';
}

export interface GerberBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface GerberParsedLayer {
  traces: GerberTrace[];
  pads: GerberPad[];
  regions: [number, number][][];
  bounds: GerberBounds;
}

export interface DrillParsedData {
  holes: { x: number; y: number }[];
  bounds: GerberBounds;
}

export interface ExtractedGerberBundle {
  projectName: string;
  boardW: number;
  boardH: number;
  bounds: GerberBounds;
  layers: Partial<Record<Exclude<GerberLayerKey, 'drill' | 'other'>, GerberParsedLayer>>;
  drill: DrillParsedData | null;
  presentKeys: GerberLayerKey[];
  detectedFileCount: number;
  fileList: string[];
  isReal: boolean;
}

export interface PcbConfig {
  layers: number;
  traceWidthMil: string;
  holeSizeMm: string;
  highDrill: 'no' | 'yes';
  differentDesigns: number;
  boardType: 'single' | 'panel_customer' | 'panel_vendor';
  boardThicknessMm: string;
  boardWidthMm: number;
  boardHeightMm: number;
  quantity: number;
  maskColor: PcbMaskColor;
  surfaceFinish: 'HASL' | 'Lead-Free HASL' | 'ENIG';
  copperThickness: '1oz' | '2oz' | '3oz';
  materialGrade: 'FR4-TG135' | 'FR4-TG155' | 'FR4-TG175';
  leadTime: PcbLeadTimeKey;
  assemblyEnabled: boolean;
  assemblyQty: number;
  assemblySide: 'top' | 'bottom' | 'both';
  smdComponents: number;
  thComponents: number;
  bomFileName?: string;
}

export interface PcbPricing {
  areaCm2: number;
  fabBase: number;
  specMultiplier: number;
  fabWithSpecs: number;
  leadSurcharge: number;
  fabTotal: number;
  asmCost: number;
  subtotal: number;
  gst: number;
  total: number;
  unitPrice: number;
  leadBadge: string;
  leadLabel: string;
  dispatchDateStr: string;
}

export function extractGerberProjectName(name: string): string {
  return name.replace(/\.(zip|rar|7z|gbr|ger)$/i, '').replace(/[_-]+/g, ' ').trim() || 'Custom PCB Project';
}

export function getDispatchDateLabel(daysToAdd: number): string {
  const dt = new Date(Date.now() + daysToAdd * 86400000);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function detectLayerType(filename: string): GerberLayerKey {
  const n = filename.toLowerCase();
  if (/(gko|gm1|outline|edge|board|profile|dim|brd)/.test(n) || n.endsWith('.gm2')) return 'outline';
  if (/(drl|xln|exc|drill|txt)/.test(n) && !n.includes('readme')) return 'drill';
  if (/(gtl|f\.cu|top\.cu|copper_top|toplayer)/.test(n) || (/top/.test(n) && /cu|copper|gtl/.test(n))) return 'topCu';
  if (/(gbl|b\.cu|bot\.cu|bottom\.cu|copper_bot|bottomlayer)/.test(n) || (/bot/.test(n) && /cu|copper|gbl/.test(n))) return 'botCu';
  if (/(g1|gl2|in1|inner1)/.test(n)) return 'in1Cu';
  if (/(g2|gl3|in2|inner2)/.test(n)) return 'in2Cu';
  if (/(gto|f\.silks|topsilk|silk_top|sst)/.test(n)) return 'topSilk';
  if (/(gbo|b\.silks|botsilk|silk_bot|ssb)/.test(n)) return 'botSilk';
  if (/(gts|f\.mask|topmask|smt)/.test(n)) return 'topMask';
  if (/(gbs|b\.mask|botmask|smb)/.test(n)) return 'botMask';
  if (n.endsWith('.cmp')) return 'topCu';
  if (n.endsWith('.sol')) return 'botCu';
  if (n.endsWith('.plc')) return 'topSilk';
  if (n.endsWith('.stc')) return 'topMask';
  if (n.endsWith('.sts')) return 'botMask';
  return 'other';
}

export function parseGerberFile(text: string): GerberParsedLayer {
  const lines = text.split(/\r?\n/);
  let intX = 4;
  let decX = 6;
  let intY = 4;
  let decY = 6;
  let scale = 1;
  const apertures: Record<number, { type: 'C' | 'R' | 'O' | 'P'; w: number; h: number }> = {};
  let currentAp = 10;
  let curX = 0;
  let curY = 0;
  let inRegion = false;
  let regionPts: [number, number][] = [];
  const traces: GerberTrace[] = [];
  const pads: GerberPad[] = [];
  const regions: [number, number][][] = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const trackPt = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };

  const parseCoord = (str: string | undefined, isX: boolean): number | null => {
    if (!str) return null;
    const dec = isX ? decX : decY;
    const intg = isX ? intX : intY;
    if (str.includes('.')) return parseFloat(str) * scale;
    const sign = str.startsWith('-') ? -1 : 1;
    const s = str.replace(/[-+]/, '').padStart(intg + dec, '0');
    return sign * (parseFloat(s) / Math.pow(10, dec)) * scale;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const fsMatch = line.match(/%FS[LT][AI]X(\d)(\d)Y(\d)(\d)/);
    if (fsMatch) {
      intX = parseInt(fsMatch[1], 10);
      decX = parseInt(fsMatch[2], 10);
      intY = parseInt(fsMatch[3], 10);
      decY = parseInt(fsMatch[4], 10);
      continue;
    }
    if (line.includes('%MOIN*%')) {
      scale = 25.4;
      continue;
    }
    if (line.includes('%MOMM*%')) {
      scale = 1;
      continue;
    }

    const adMatch = line.match(/%ADD(\d+)([CROP]),([0-9.]+)(?:X([0-9.]+))?/);
    if (adMatch) {
      const code = parseInt(adMatch[1], 10);
      const type = adMatch[2] as 'C' | 'R' | 'O' | 'P';
      const p1 = parseFloat(adMatch[3]) * scale;
      const p2 = adMatch[4] ? parseFloat(adMatch[4]) * scale : p1;
      apertures[code] = { type, w: p1, h: p2 };
      continue;
    }

    if (line.startsWith('G36')) {
      inRegion = true;
      regionPts = [];
      continue;
    }
    if (line.startsWith('G37')) {
      if (regionPts.length > 2) regions.push(regionPts);
      inRegion = false;
      continue;
    }

    const dMatch = line.match(/^D(\d+)\*$/) || line.match(/^G54D(\d+)\*$/);
    if (dMatch) {
      const code = parseInt(dMatch[1], 10);
      if (code >= 10) currentAp = code;
      continue;
    }

    const coordMatch = line.match(/(?:X([-+]?\d+\.?\d*))?(?:Y([-+]?\d+\.?\d*))?(?:I[-+]?\d+\.?\d*)?(?:J[-+]?\d+\.?\d*)?D0?([123])\*$/);
    if (coordMatch) {
      const nx = coordMatch[1] !== undefined ? parseCoord(coordMatch[1], true) : curX;
      const ny = coordMatch[2] !== undefined ? parseCoord(coordMatch[2], false) : curY;
      const op = coordMatch[3];
      const safeX = nx === null ? curX : nx;
      const safeY = ny === null ? curY : ny;

      if (inRegion) {
        if (op === '2') regionPts = [[safeX, safeY]];
        else regionPts.push([safeX, safeY]);
        trackPt(safeX, safeY);
      } else {
        const ap = apertures[currentAp] || { type: 'C' as const, w: 0.25, h: 0.25 };
        if (op === '1') {
          traces.push({ x1: curX, y1: curY, x2: safeX, y2: safeY, w: ap.w });
          trackPt(curX, curY);
          trackPt(safeX, safeY);
        } else if (op === '3') {
          pads.push({ x: safeX, y: safeY, w: ap.w, h: ap.h, shape: ap.type });
          trackPt(safeX, safeY);
        }
      }
      curX = safeX;
      curY = safeY;
    }
  }

  return { traces, pads, regions, bounds: { minX, maxX, minY, maxY } };
}

export function parseExcellon(text: string): DrillParsedData {
  const lines = text.split(/\r?\n/);
  let scale = 1;
  const holes: { x: number; y: number }[] = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.includes('INCH')) scale = 25.4;
    if (line.includes('METRIC')) scale = 1;
    const match = line.match(/^X([-+]?\d+\.?\d*)Y([-+]?\d+\.?\d*)$/);
    if (match) {
      let x = parseFloat(match[1]);
      let y = parseFloat(match[2]);
      if (!match[1].includes('.')) x = (x / 10000) * scale;
      else x *= scale;
      if (!match[2].includes('.')) y = (y / 10000) * scale;
      else y *= scale;
      holes.push({ x, y });
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return { holes, bounds: { minX, maxX, minY, maxY } };
}

export async function extractGerberArchive(file: File): Promise<ExtractedGerberBundle> {
  const projectName = extractGerberProjectName(file.name);
  const parsedLayers: ExtractedGerberBundle['layers'] = {};
  let drillData: DrillParsedData | null = null;
  const presentSet = new Set<GerberLayerKey>();
  const fileList: string[] = [];

  if (/\.zip$/i.test(file.name)) {
    const zip = await JSZip.loadAsync(file);
    const entries = Object.values(zip.files).filter((f) => !f.dir && !f.name.startsWith('__MACOSX'));
    for (const entry of entries) {
      fileList.push(entry.name);
      const lType = detectLayerType(entry.name);
      if (lType === 'other') continue;
      presentSet.add(lType);
      const text = await entry.async('string');
      if (lType === 'drill') {
        drillData = parseExcellon(text);
      } else {
        parsedLayers[lType] = parseGerberFile(text);
      }
    }
  } else {
    fileList.push(file.name);
    const lType = detectLayerType(file.name);
    const text = await file.text();
    if (lType === 'drill') {
      drillData = parseExcellon(text);
      presentSet.add('drill');
    } else if (lType !== 'other') {
      parsedLayers[lType] = parseGerberFile(text);
      presentSet.add(lType);
    }
  }

  let gMinX = Infinity;
  let gMaxX = -Infinity;
  let gMinY = Infinity;
  let gMaxY = -Infinity;

  const mergeBounds = (b?: GerberBounds) => {
    if (!b || !Number.isFinite(b.minX)) return;
    if (b.minX < gMinX) gMinX = b.minX;
    if (b.maxX > gMaxX) gMaxX = b.maxX;
    if (b.minY < gMinY) gMinY = b.minY;
    if (b.maxY > gMaxY) gMaxY = b.maxY;
  };

  if (parsedLayers.outline) mergeBounds(parsedLayers.outline.bounds);
  if (!Number.isFinite(gMinX)) {
    Object.values(parsedLayers).forEach((l) => mergeBounds(l?.bounds));
    if (drillData) mergeBounds(drillData.bounds);
  }

  const hasValidBounds = Number.isFinite(gMinX) && gMaxX > gMinX && gMaxY > gMinY;
  const boardW = hasValidBounds ? Math.max(10, Math.round((gMaxX - gMinX) * 10) / 10) : 85;
  const boardH = hasValidBounds ? Math.max(10, Math.round((gMaxY - gMinY) * 10) / 10) : 56;

  return {
    projectName,
    boardW,
    boardH,
    bounds: hasValidBounds ? { minX: gMinX, maxX: gMaxX, minY: gMinY, maxY: gMaxY } : { minX: 0, maxX: 85, minY: 0, maxY: 56 },
    layers: parsedLayers,
    drill: drillData,
    presentKeys: Array.from(presentSet),
    detectedFileCount: fileList.length,
    fileList,
    isReal: presentSet.size > 0 && hasValidBounds,
  };
}

export function calcPCBCost(config: PcbConfig): PcbPricing {
  const areaCm2 = Math.max(1, (config.boardWidthMm * config.boardHeightMm) / 100);
  const qty = Math.max(5, config.quantity);

  const layerPrice = config.layers === 2 ? 1 : config.layers === 4 ? 2.4 : 4.2;
  const gradeMult = config.materialGrade === 'FR4-TG155' ? 1.15 : config.materialGrade === 'FR4-TG175' ? 1.3 : 1;
  const finishMult = config.surfaceFinish === 'ENIG' ? 1.45 : config.surfaceFinish === 'Lead-Free HASL' ? 1.1 : 1;
  const cuMult = config.copperThickness === '2oz' ? 1.3 : config.copperThickness === '3oz' ? 1.7 : 1;
  const traceMult = config.traceWidthMil === '4/4' ? 1.2 : 1;
  const holeMult = config.holeSizeMm === '0.20' ? 1.25 : config.holeSizeMm === '0.25' ? 1.1 : 1;
  const designAdd = (Math.max(1, config.differentDesigns) - 1) * 450;

  const fabBase = Math.max(950, areaCm2 * qty * 2.1 * layerPrice) + designAdd;
  const specMultiplier = gradeMult * finishMult * cuMult * traceMult * holeMult;
  const fabWithSpecs = Math.round(fabBase * specMultiplier);

  const bt = BUILD_TIMES[config.leadTime] || BUILD_TIMES.std;
  const fabTotal = Math.round(fabWithSpecs * bt.mult + bt.add);
  const leadSurcharge = Math.max(0, fabTotal - fabWithSpecs);

  let asmCost = 0;
  if (config.assemblyEnabled) {
    const aQty = Math.max(1, config.assemblyQty);
    const sideMult = config.assemblySide === 'both' ? 1.45 : 1;
    asmCost = Math.round((1500 + (config.smdComponents * 6 + config.thComponents * 12) * aQty) * sideMult);
  }

  const subtotal = fabTotal + asmCost;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  return {
    areaCm2,
    fabBase: Math.round(fabBase),
    specMultiplier,
    fabWithSpecs,
    leadSurcharge,
    fabTotal,
    asmCost,
    subtotal,
    gst,
    total,
    unitPrice: Math.round(fabTotal / qty),
    leadBadge: bt.badge,
    leadLabel: bt.label,
    dispatchDateStr: getDispatchDateLabel(bt.days),
  };
}

export function renderPcbCanvas(
  canvas: HTMLCanvasElement,
  side: 'top' | 'bot',
  options: {
    photo: boolean;
    mask: PcbMaskColor;
    boardW: number;
    boardH: number;
    layers: number;
    bundle: ExtractedGerberBundle | null;
  }
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const pal = MASK_COLORS[options.mask] || MASK_COLORS.green;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = options.photo ? '#141920' : '#f1f5f9';
  ctx.fillRect(0, 0, W, H);

  if (!options.photo) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 20) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 20) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }
  }

  const padPx = 28;
  const bWmm = Math.max(10, options.boardW);
  const bHmm = Math.max(10, options.boardH);
  const sc = Math.min((W - padPx * 2) / bWmm, (H - padPx * 2) / bHmm);
  const pw = bWmm * sc;
  const ph = bHmm * sc;
  const ox = (W - pw) / 2;
  const oy = (H - ph) / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = options.photo ? pal.bg : 'rgba(22, 101, 52, 0.14)';
  ctx.strokeStyle = options.photo ? '#0f172a' : '#2563eb';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(ox, oy, pw, ph, 5);
  } else {
    ctx.rect(ox, oy, pw, ph);
  }
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();
  ctx.restore();

  const bundle = options.bundle;
  if (bundle?.isReal) {
    const { minX, maxY } = bundle.bounds;
    const toX = (gx: number) => ox + (side === 'bot' ? bWmm - (gx - minX) : gx - minX) * sc;
    const toY = (gy: number) => oy + (maxY - gy) * sc;

    const cuLayer = side === 'top' ? bundle.layers.topCu : bundle.layers.botCu;
    const silkLayer = side === 'top' ? bundle.layers.topSilk : bundle.layers.botSilk;
    const outlineLayer = bundle.layers.outline;

    if (cuLayer) {
      ctx.strokeStyle = options.photo ? pal.trace : side === 'top' ? '#dc2626' : '#2563eb';
      ctx.lineCap = 'round';
      for (const t of cuLayer.traces) {
        ctx.lineWidth = Math.max(1, t.w * sc);
        ctx.beginPath();
        ctx.moveTo(toX(t.x1), toY(t.y1));
        ctx.lineTo(toX(t.x2), toY(t.y2));
        ctx.stroke();
      }
      ctx.fillStyle = options.photo ? pal.pad : '#d4af37';
      for (const p of cuLayer.pads) {
        const px = toX(p.x);
        const py = toY(p.y);
        const rw = Math.max(2, p.w * sc);
        const rh = Math.max(2, p.h * sc);
        if (p.shape === 'C') {
          ctx.beginPath();
          ctx.arc(px, py, rw / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(px - rw / 2, py - rh / 2, rw, rh);
        }
      }
    }

    if (silkLayer && options.photo) {
      ctx.strokeStyle = pal.silk;
      ctx.lineWidth = 1;
      for (const t of silkLayer.traces) {
        ctx.beginPath();
        ctx.moveTo(toX(t.x1), toY(t.y1));
        ctx.lineTo(toX(t.x2), toY(t.y2));
        ctx.stroke();
      }
    }

    if (outlineLayer) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      for (const t of outlineLayer.traces) {
        ctx.beginPath();
        ctx.moveTo(toX(t.x1), toY(t.y1));
        ctx.lineTo(toX(t.x2), toY(t.y2));
        ctx.stroke();
      }
    }

    if (bundle.drill) {
      ctx.fillStyle = options.photo ? '#090d12' : '#475569';
      for (const h of bundle.drill.holes) {
        ctx.beginPath();
        ctx.arc(toX(h.x), toY(h.y), Math.max(1.5, 0.35 * sc), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.strokeStyle = options.photo ? pal.trace : side === 'top' ? '#dc2626' : '#2563eb';
    ctx.lineWidth = Math.max(1.5, 0.45 * sc);
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const y1 = oy + ph * (0.16 + i * 0.085);
      const x1 = ox + pw * 0.14;
      const x2 = ox + pw * (0.55 + ((i * 7) % 30) / 100);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + pw * 0.12, y1);
      ctx.lineTo(x1 + pw * 0.2, y1 + (i % 2 === 0 ? 12 : -12));
      ctx.lineTo(x2, y1 + (i % 2 === 0 ? 12 : -12));
      ctx.stroke();
    }

    ctx.fillStyle = options.photo ? pal.pad : '#d4af37';
    const icX = ox + pw * 0.42;
    const icY = oy + ph * 0.36;
    const icS = Math.min(pw, ph) * 0.28;
    for (let k = 0; k < 6; k++) {
      const p = (k + 0.5) * (icS / 6);
      ctx.fillRect(icX + p - 2, icY - 6, 4, 5);
      ctx.fillRect(icX + p - 2, icY + icS + 1, 4, 5);
      ctx.fillRect(icX - 6, icY + p - 2, 5, 4);
      ctx.fillRect(icX + icS + 1, icY + p - 2, 5, 4);
    }

    ctx.fillStyle = '#0f172a';
    const mh = [
      [ox + 12, oy + 12],
      [ox + pw - 12, oy + 12],
      [ox + 12, oy + ph - 12],
      [ox + pw - 12, oy + ph - 12],
    ];
    mh.forEach(([mx, my]) => {
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fillStyle = pal.pad;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx, my, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#0b1218';
      ctx.fill();
    });

    if (options.photo) {
      ctx.strokeStyle = pal.silk;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(icX, icY, icS, icS);
      ctx.fillStyle = pal.silk;
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.fillText('U1', icX + 5, icY + 14);
      ctx.font = '9px ui-monospace, monospace';
      ctx.fillText(`NTF-PCB ${side.toUpperCase()}`, ox + 18, oy + ph - 16);
    }
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.fillRect(10, 10, 148, 22);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 10px ui-monospace, monospace';
  ctx.fillText(
    `${side.toUpperCase()} · ${bWmm.toFixed(0)}×${bHmm.toFixed(0)} mm · ${options.layers}L`,
    18,
    24
  );
}

export function downloadPcbStackupPdf(
  config: PcbConfig,
  pricing: PcbPricing,
  bundle: ExtractedGerberBundle | null
): void {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.setTextColor(18, 59, 93);
  doc.text('NEXUSTEKFUSION PRIVATE LIMITED', 16, 20);
  doc.setFontSize(11);
  doc.setTextColor(66, 165, 245);
  doc.text('PCB Fabrication & Stackup Specification Sheet', 16, 28);

  doc.setDrawColor(220, 234, 245);
  doc.line(16, 33, 194, 33);

  const rows: [string, string][] = [
    ['Project / Gerber File', bundle?.projectName || 'Manual PCB Specification'],
    ['Dimensions', `${config.boardWidthMm} mm x ${config.boardHeightMm} mm (${pricing.areaCm2.toFixed(1)} cm2)`],
    ['Layers', `${config.layers}-Layer FR4 (${config.materialGrade})`],
    ['Thickness / Copper', `${config.boardThicknessMm} mm / ${config.copperThickness}`],
    ['Min Trace / Drill', `${config.traceWidthMil} mil / ${config.holeSizeMm} mm (High Drill: ${config.highDrill.toUpperCase()})`],
    ['Solder Mask / Finish', `${MASK_COLORS[config.maskColor].name} / ${config.surfaceFinish}`],
    ['Board Type / Designs', `${config.boardType} · ${config.differentDesigns} design(s)`],
    ['Quantity', `${config.quantity} boards`],
    ['Build Time & Dispatch', `${pricing.leadBadge} (${pricing.leadLabel}) · Est. ${pricing.dispatchDateStr}`],
    [
      'Assembly (PCBA)',
      config.assemblyEnabled
        ? `Yes · ${config.assemblyQty} boards (${config.assemblySide}) · SMD ${config.smdComponents} / TH ${config.thComponents}`
        : 'Fabrication Only',
    ],
    ['Estimated Fabrication', `INR ${pricing.fabTotal.toLocaleString('en-IN')}`],
    ['Estimated Assembly', `INR ${pricing.asmCost.toLocaleString('en-IN')}`],
    ['Estimated Total (incl. 18% GST)', `INR ${pricing.total.toLocaleString('en-IN')}`],
  ];

  let y = 44;
  doc.setFontSize(10);
  rows.forEach(([label, val]) => {
    doc.setTextColor(71, 85, 105);
    doc.text(label, 16, y);
    doc.setTextColor(18, 59, 93);
    doc.text(val, 92, y);
    y += 9;
  });

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Headquarters: Nagpur, Maharashtra, India · info@nexustekfusion.in · +91 9657270849', 16, 282);
  doc.save(`NexusTekFusion_PCB_Stackup_${Date.now()}.pdf`);
}

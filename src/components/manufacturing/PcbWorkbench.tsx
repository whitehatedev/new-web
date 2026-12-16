import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Layers,
  Maximize2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BUILD_TIMES,
  ExtractedGerberBundle,
  MASK_COLORS,
  PcbConfig,
  PcbLeadTimeKey,
  PcbMaskColor,
  PcbPricing,
  calcPCBCost,
  downloadPcbStackupPdf,
  extractGerberArchive,
  renderPcbCanvas,
} from '../../lib/gerberParser';

interface PcbWorkbenchProps {
  config: PcbConfig;
  onChangeConfig: (updater: (prev: PcbConfig) => PcbConfig) => void;
  gerberBundle: ExtractedGerberBundle | null;
  onGerberLoaded: (bundle: ExtractedGerberBundle | null, rawFile: File | null) => void;
  bomFile: File | null;
  onBomFileChange: (file: File | null) => void;
  onJumpToSubmit: (pricing: PcbPricing) => void;
}

const LAYER_BADGES: { key: 'topCu' | 'botCu' | 'topSilk' | 'topMask' | 'outline' | 'drill'; label: string }[] = [
  { key: 'topCu', label: 'Top Cu' },
  { key: 'botCu', label: 'Bottom Cu' },
  { key: 'topSilk', label: 'Silkscreen' },
  { key: 'topMask', label: 'Solder Mask' },
  { key: 'outline', label: 'Board Outline' },
  { key: 'drill', label: 'Excellon Drill' },
];

export const PcbWorkbench: React.FC<PcbWorkbenchProps> = ({
  config,
  onChangeConfig,
  gerberBundle,
  onGerberLoaded,
  bomFile,
  onBomFileChange,
  onJumpToSubmit,
}) => {
  const [side, setSide] = useState<'top' | 'bot'>('top');
  const [photoMode, setPhotoMode] = useState<boolean>(true);
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [fullPreviewOpen, setFullPreviewOpen] = useState<boolean>(false);
  const [extracting, setExtracting] = useState<boolean>(false);
  const [parseError, setParseError] = useState<string>('');
  const [rawFileName, setRawFileName] = useState<string>('');
  const [gerberDragging, setGerberDragging] = useState<boolean>(false);

  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const modalTopCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const modalBotCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const pricing = useMemo(() => calcPCBCost(config), [config]);

  useEffect(() => {
    if (!mainCanvasRef.current) return;
    renderPcbCanvas(mainCanvasRef.current, side, {
      photo: photoMode,
      mask: config.maskColor,
      boardW: config.boardWidthMm,
      boardH: config.boardHeightMm,
      layers: config.layers,
      bundle: gerberBundle,
    });
  }, [side, photoMode, config.maskColor, config.boardWidthMm, config.boardHeightMm, config.layers, gerberBundle]);

  useEffect(() => {
    if (!fullPreviewOpen) return;
    const t = window.setTimeout(() => {
      if (modalTopCanvasRef.current) {
        renderPcbCanvas(modalTopCanvasRef.current, 'top', {
          photo: photoMode,
          mask: config.maskColor,
          boardW: config.boardWidthMm,
          boardH: config.boardHeightMm,
          layers: config.layers,
          bundle: gerberBundle,
        });
      }
      if (modalBotCanvasRef.current) {
        renderPcbCanvas(modalBotCanvasRef.current, 'bot', {
          photo: photoMode,
          mask: config.maskColor,
          boardW: config.boardWidthMm,
          boardH: config.boardHeightMm,
          layers: config.layers,
          bundle: gerberBundle,
        });
      }
    }, 40);
    return () => window.clearTimeout(t);
  }, [fullPreviewOpen, photoMode, config.maskColor, config.boardWidthMm, config.boardHeightMm, config.layers, gerberBundle]);

  const handleGerberUpload = async (file: File | null) => {
    if (!file) return;
    setExtracting(true);
    setParseError('');
    setRawFileName(file.name);
    try {
      const bundle = await extractGerberArchive(file);
      onGerberLoaded(bundle, file);
      if (bundle.isReal) {
        const inferredLayers =
          bundle.presentKeys.includes('in1Cu') || bundle.presentKeys.includes('in2Cu') ? 4 : 2;
        onChangeConfig((prev) => ({
          ...prev,
          boardWidthMm: Math.round(bundle.boardW),
          boardHeightMm: Math.round(bundle.boardH),
          layers: Math.max(prev.layers, inferredLayers),
        }));
      }
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Unable to extract Gerber archive. You can still enter dimensions manually.');
      onGerberLoaded(null, file);
    } finally {
      setExtracting(false);
    }
  };

  const handleDownloadPng = () => {
    if (!mainCanvasRef.current) return;
    const link = document.createElement('a');
    link.download = `NexusTekFusion_PCB_${side.toUpperCase()}_${Date.now()}.png`;
    link.href = mainCanvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Gerber Upload + Canvas Viewer */}
        <div className="lg:col-span-5 bg-white border border-[#DCEAF5] rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
                RS-274X Gerber &amp; Excellon Preview
              </div>
              <h2 className="font-display text-lg font-bold text-[#123B5D]">
                {gerberBundle?.projectName || 'PCB Layout Inspection'}
              </h2>
            </div>
            {rawFileName && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#F0F8FF] border border-[#DCEAF5] text-[#123B5D] shrink-0">
                Gerber Ready
              </span>
            )}
          </div>
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setGerberDragging(true);
            }}
            onDragLeave={() => setGerberDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setGerberDragging(false);
              handleGerberUpload(e.dataTransfer.files?.[0] || null);
            }}
            className={`block rounded-xl border-2 border-dashed p-4 text-center cursor-pointer transition-colors ${
              gerberDragging
                ? 'border-[#42A5F5] bg-[#E3F2FD]/60'
                : 'border-[#CBD5E1] bg-[#F8FBFE] hover:border-[#64B5F6] hover:bg-[#F0F8FF]'
            }`}
          >
            <input
              type="file"
              accept=".zip,.rar,.7z,.gbr,.ger,.gtl,.gbl,.drl,.txt"
              className="hidden"
              onChange={(e) => handleGerberUpload(e.target.files?.[0] || null)}
            />
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#123B5D]">
              <Upload className="w-4 h-4 text-[#42A5F5]" />
              <span>{rawFileName ? `Replace Gerber (${rawFileName})` : 'Click or drag Gerber ZIP here'}</span>
            </div>
            <p className="text-[11px] text-[#263746]/70 mt-1">
              Supported: .zip · .gbr · Altium / KiCad / Eagle exports
            </p>
          </label>

          {extracting && (
            <div className="rounded-lg border border-[#DCEAF5] bg-[#F0F8FF] px-3 py-2 text-xs text-[#123B5D]">
              Extracting RS-274X Gerber &amp; Excellon drill layers...
            </div>
          )}

          {parseError && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {parseError}
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-[#DCEAF5] bg-[#F0F8FF] p-0.5">
              <button
                type="button"
                onClick={() => setSide('top')}
                className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${
                  side === 'top' ? 'bg-white text-[#123B5D] shadow-xs' : 'text-[#263746]'
                }`}
              >
                Top Layer
              </button>
              <button
                type="button"
                onClick={() => setSide('bot')}
                className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${
                  side === 'bot' ? 'bg-white text-[#123B5D] shadow-xs' : 'text-[#263746]'
                }`}
              >
                Bottom Layer
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPhotoMode((p) => !p)}
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 ${
                  photoMode
                    ? 'border-[#64B5F6] bg-[#F0F8FF] text-[#123B5D]'
                    : 'border-[#DCEAF5] bg-white text-[#263746]'
                }`}
              >
                {photoMode ? 'Photorealistic' : 'CAD Vector'}
              </button>
              <button
                type="button"
                onClick={() => setZoomPct((z) => Math.max(50, z - 25))}
                aria-label="Zoom out"
                className="p-1.5 rounded-lg border border-[#DCEAF5] bg-white hover:bg-[#F0F8FF] text-[#123B5D]"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono text-[#123B5D] w-10 text-center tabular-nums">{zoomPct}%</span>
              <button
                type="button"
                onClick={() => setZoomPct((z) => Math.min(300, z + 25))}
                aria-label="Zoom in"
                className="p-1.5 rounded-lg border border-[#DCEAF5] bg-white hover:bg-[#F0F8FF] text-[#123B5D]"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Canvas Preview Window */}
          <div className="rounded-xl border border-[#DCEAF5] bg-[#0f172a] overflow-auto h-[290px] flex items-center justify-center p-2">
            <canvas
              ref={mainCanvasRef}
              width={460}
              height={320}
              style={{ width: `${Math.round(420 * (zoomPct / 100))}px`, height: 'auto' }}
              className="rounded-lg transition-transform"
            />
          </div>

          {/* Detected Gerber Layer Presence */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono text-[#263746]/70">
              {gerberBundle
                ? `Detected ${gerberBundle.detectedFileCount} archive file(s) · ${
                    gerberBundle.isReal ? 'Rendered from uploaded Gerber' : 'Showing parametric reference outline'
                  }`
                : 'Parametric board preview — upload a Gerber .ZIP to inspect copper, silkscreen, outline, and drills'}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {LAYER_BADGES.map((lb) => {
                const present = gerberBundle ? gerberBundle.presentKeys.includes(lb.key) : false;
                return (
                  <div
                    key={lb.key}
                    className={`px-2 py-1 rounded-lg border text-[11px] font-mono flex items-center justify-between ${
                      present
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-[#DCEAF5] bg-[#F8FBFE] text-[#263746]/65'
                    }`}
                  >
                    <span className="truncate">{lb.label}</span>
                    <span>{present ? 'OK' : '—'}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Export / Inspection Actions */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setFullPreviewOpen(true)}
              className="px-2.5 py-2 rounded-lg border border-[#DCEAF5] bg-white hover:bg-[#F0F8FF] text-[11px] font-semibold text-[#123B5D] inline-flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#42A5F5]" />
              <span>Dual Preview</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="px-2.5 py-2 rounded-lg border border-[#DCEAF5] bg-white hover:bg-[#F0F8FF] text-[11px] font-semibold text-[#123B5D] inline-flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#42A5F5]" />
              <span>Export PNG</span>
            </button>
            <button
              type="button"
              onClick={() => downloadPcbStackupPdf(config, pricing, gerberBundle)}
              className="px-2.5 py-2 rounded-lg border border-[#DCEAF5] bg-white hover:bg-[#F0F8FF] text-[11px] font-semibold text-[#123B5D] inline-flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-[#42A5F5]" />
              <span>Stackup PDF</span>
            </button>
          </div>
        </div>

        {/* Right: Board Parameters + Lead Time + Live Estimate */}
        <div className="lg:col-span-7 bg-white border border-[#DCEAF5] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCEAF5] pb-3">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
                PCB Fabrication &amp; Stackup Configurator
              </div>
              <h2 className="font-display text-lg font-bold text-[#123B5D]">Specify Board Parameters</h2>
            </div>
            <span className="text-xs font-mono text-[#263746]/70 tabular-nums">
              Area {pricing.areaCm2.toFixed(1)} cm² · {config.quantity} boards
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Width (mm)</label>
              <input
                type="number"
                min={10}
                max={500}
                value={config.boardWidthMm}
                onChange={(e) =>
                  onChangeConfig((p) => ({ ...p, boardWidthMm: Math.max(10, Number(e.target.value) || 10) }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Height (mm)</label>
              <input
                type="number"
                min={10}
                max={500}
                value={config.boardHeightMm}
                onChange={(e) =>
                  onChangeConfig((p) => ({ ...p, boardHeightMm: Math.max(10, Number(e.target.value) || 10) }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Quantity (Boards)</label>
              <input
                type="number"
                min={5}
                max={5000}
                step={5}
                value={config.quantity}
                onChange={(e) =>
                  onChangeConfig((p) => ({ ...p, quantity: Math.max(5, Number(e.target.value) || 5) }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Layers</label>
              <select
                value={config.layers}
                onChange={(e) => onChangeConfig((p) => ({ ...p, layers: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                <option value={2}>2 Layers</option>
                <option value={4}>4 Layers</option>
                <option value={6}>6 Layers</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Material Grade</label>
              <select
                value={config.materialGrade}
                onChange={(e) =>
                  onChangeConfig((p) => ({ ...p, materialGrade: e.target.value as PcbConfig['materialGrade'] }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                <option value="FR4-TG135">FR4-TG135</option>
                <option value="FR4-TG155">FR4-TG155</option>
                <option value="FR4-TG175">FR4-TG175</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Thickness (mm)</label>
              <select
                value={config.boardThicknessMm}
                onChange={(e) => onChangeConfig((p) => ({ ...p, boardThicknessMm: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                {['0.2', '0.4', '0.6', '0.8', '1.0', '1.2', '1.6', '2.0', '2.4'].map((t) => (
                  <option key={t} value={t}>
                    {t} mm
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Copper Weight</label>
              <select
                value={config.copperThickness}
                onChange={(e) =>
                  onChangeConfig((p) => ({ ...p, copperThickness: e.target.value as PcbConfig['copperThickness'] }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                <option value="1oz">1 oz (35 µm)</option>
                <option value="2oz">2 oz (70 µm)</option>
                <option value="3oz">3 oz (105 µm)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Surface Finish</label>
              <select
                value={config.surfaceFinish}
                onChange={(e) =>
                  onChangeConfig((p) => ({ ...p, surfaceFinish: e.target.value as PcbConfig['surfaceFinish'] }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                <option value="HASL">HASL (With Lead)</option>
                <option value="Lead-Free HASL">Lead-Free HASL</option>
                <option value="ENIG">ENIG (Immersion Gold)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Min Track / Spacing</label>
              <select
                value={config.traceWidthMil}
                onChange={(e) => onChangeConfig((p) => ({ ...p, traceWidthMil: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                <option value="6/6">6 / 6 mil (Standard)</option>
                <option value="4/4">4 / 4 mil (Precision)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Min Drill Hole</label>
              <select
                value={config.holeSizeMm}
                onChange={(e) => onChangeConfig((p) => ({ ...p, holeSizeMm: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                <option value="0.30">0.30 mm</option>
                <option value="0.25">0.25 mm</option>
                <option value="0.20">0.20 mm</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">High Drill Count</label>
              <select
                value={config.highDrill}
                onChange={(e) => onChangeConfig((p) => ({ ...p, highDrill: e.target.value as 'no' | 'yes' }))}
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Discrete Designs</label>
              <select
                value={config.differentDesigns}
                onChange={(e) => onChangeConfig((p) => ({ ...p, differentDesigns: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Design' : 'Designs'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#123B5D] mb-1">Board Type</label>
              <select
                value={config.boardType}
                onChange={(e) =>
                  onChangeConfig((p) => ({ ...p, boardType: e.target.value as PcbConfig['boardType'] }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
              >
                <option value="single">Single PCB</option>
                <option value="panel_customer">Panel by Customer</option>
                <option value="panel_vendor">Panel by Vendor</option>
              </select>
            </div>
          </div>

          {/* Solder Mask Color Swatches */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#123B5D]">Solder Mask Color</span>
              <span className="font-mono text-[#263746]/70">{MASK_COLORS[config.maskColor].name}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(MASK_COLORS) as PcbMaskColor[]).map((mk) => {
                const pal = MASK_COLORS[mk];
                const active = config.maskColor === mk;
                return (
                  <button
                    key={mk}
                    type="button"
                    onClick={() => onChangeConfig((p) => ({ ...p, maskColor: mk }))}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'border-[#64B5F6] bg-[#F0F8FF] text-[#123B5D]'
                        : 'border-[#DCEAF5] bg-white text-[#263746] hover:bg-[#F8FBFE]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-slate-400/50 shrink-0"
                      style={{ backgroundColor: pal.bg }}
                    />
                    <span>{pal.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fabrication Build Time Cards */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#123B5D]">Production Lead Time</span>
              <span className="font-mono text-[#42A5F5]">Est. Dispatch: {pricing.dispatchDateStr}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.keys(BUILD_TIMES) as PcbLeadTimeKey[]).map((key) => {
                const bt = BUILD_TIMES[key];
                const active = config.leadTime === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onChangeConfig((p) => ({ ...p, leadTime: key }))}
                    className={`p-2.5 rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-[#64B5F6] bg-[#F0F8FF]'
                        : 'border-[#DCEAF5] bg-white hover:bg-[#F8FBFE]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#123B5D]">{bt.badge}</div>
                    <div className="text-[11px] font-mono text-[#263746]/70 mt-0.5">{bt.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Assembly Option & BOM */}
          <div className="rounded-xl border border-[#DCEAF5] bg-[#F8FBFE] p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#123B5D]">PCB Assembly (PCBA) &amp; Soldering</div>
                <div className="text-[11px] text-[#263746]/75">
                  Include SMT + through-hole assembly and BOM review
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#123B5D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.assemblyEnabled}
                  onChange={(e) => onChangeConfig((p) => ({ ...p, assemblyEnabled: e.target.checked }))}
                  className="accent-[#42A5F5] w-4 h-4"
                />
                <span>Include Assembly</span>
              </label>
            </div>

            {config.assemblyEnabled && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div>
                  <label className="block font-semibold text-[#123B5D] mb-1">Assembly Qty</label>
                  <input
                    type="number"
                    min={1}
                    max={config.quantity}
                    value={config.assemblyQty}
                    onChange={(e) =>
                      onChangeConfig((p) => ({ ...p, assemblyQty: Math.max(1, Number(e.target.value) || 1) }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCEAF5] bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#123B5D] mb-1">Side</label>
                  <select
                    value={config.assemblySide}
                    onChange={(e) =>
                      onChangeConfig((p) => ({ ...p, assemblySide: e.target.value as PcbConfig['assemblySide'] }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCEAF5] bg-white"
                  >
                    <option value="top">Top Side</option>
                    <option value="bottom">Bottom Side</option>
                    <option value="both">Both Sides</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#123B5D] mb-1">SMD Parts</label>
                  <input
                    type="number"
                    min={0}
                    value={config.smdComponents}
                    onChange={(e) =>
                      onChangeConfig((p) => ({ ...p, smdComponents: Math.max(0, Number(e.target.value) || 0) }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCEAF5] bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#123B5D] mb-1">Through-Hole</label>
                  <input
                    type="number"
                    min={0}
                    value={config.thComponents}
                    onChange={(e) =>
                      onChangeConfig((p) => ({ ...p, thComponents: Math.max(0, Number(e.target.value) || 0) }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCEAF5] bg-white font-mono"
                  />
                </div>
                <div className="col-span-2 sm:col-span-4 flex flex-wrap items-center justify-between gap-2">
                  <label className="px-3 py-1.5 rounded-lg border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-xs font-semibold text-[#123B5D] inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#42A5F5]" />
                    <span>{bomFile ? `BOM: ${bomFile.name}` : 'Attach BOM CSV / XLSX'}</span>
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        onBomFileChange(f);
                        onChangeConfig((p) => ({ ...p, bomFileName: f?.name }));
                      }}
                    />
                  </label>
                  <span className="text-[11px] text-[#263746]/70">BOM is forwarded with your engineering enquiry</span>
                </div>
              </div>
            )}
          </div>

          {/* Charge Breakdown & Action */}
          <div className="rounded-xl border border-[#90CAF9] bg-[#F0F8FF] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                🇮🇳 Make in India · {pricing.leadBadge} ({pricing.leadLabel})
              </span>
              <span className="text-[11px] font-mono text-[#123B5D] tabular-nums">
                Est. dispatch: {pricing.dispatchDateStr}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 text-xs">
                <div className="font-mono text-[#123B5D] tabular-nums">
                  Fabrication: ₹{pricing.fabTotal.toLocaleString('en-IN')} (₹{pricing.unitPrice.toLocaleString('en-IN')}/board)
                  {pricing.asmCost > 0 ? ` · PCBA: ₹${pricing.asmCost.toLocaleString('en-IN')}` : ''}
                </div>
                <div className="text-lg font-display font-bold text-[#123B5D] tabular-nums">
                  Estimated Total: ₹{pricing.total.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-normal text-[#263746]/75">
                    (incl. ₹{pricing.gst.toLocaleString('en-IN')} GST)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onJumpToSubmit(pricing)}
                className="px-5 py-2.5 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Proceed →</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dual-Pane Modal Preview */}
      {fullPreviewOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCEAF5] rounded-2xl max-w-4xl w-full p-5 sm:p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3 border-b border-[#DCEAF5] pb-3">
              <div>
                <div className="text-xs font-mono text-[#42A5F5] uppercase font-semibold">Dual-Side PCB Inspection</div>
                <h3 className="font-display text-lg font-bold text-[#123B5D]">
                  {gerberBundle?.projectName || 'PCB Fabrication Preview'} · {config.boardWidthMm} × {config.boardHeightMm} mm
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFullPreviewOpen(false)}
                className="p-2 rounded-lg border border-[#DCEAF5] hover:bg-[#F0F8FF] text-[#123B5D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-mono font-semibold text-[#123B5D] flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#42A5F5]" /> Top Side ({MASK_COLORS[config.maskColor].name})
                </div>
                <canvas ref={modalTopCanvasRef} width={440} height={310} className="w-full rounded-xl border border-[#DCEAF5]" />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-mono font-semibold text-[#123B5D] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#42A5F5]" /> Bottom Side ({config.layers}-Layer FR4)
                </div>
                <canvas ref={modalBotCanvasRef} width={440} height={310} className="w-full rounded-xl border border-[#DCEAF5]" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

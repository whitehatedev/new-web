import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileCode2, Scissors, Send, Upload } from 'lucide-react';
import {
  ACRYLIC_COLORS,
  DxfParseResult,
  LASER_BED_MM,
  LASER_VARIANTS,
  calcLaserCost,
  drawDXFPreview,
  parseDXF,
} from '../../lib/dxfParser';
import { usePlatform } from '../../context/PlatformContext';

const SAMPLE_DXF = `0
SECTION
2
ENTITIES
0
LWPOLYLINE
70
1
10
0
20
0
10
160
20
0
10
160
20
95
10
0
20
95
0
CIRCLE
10
80
20
47.5
40
18
0
CIRCLE
10
24
20
24
40
4
0
CIRCLE
10
136
20
24
40
4
0
CIRCLE
10
24
20
71
40
4
0
CIRCLE
10
136
20
71
40
4
0
ENDSEC
0
EOF`;

export const LaserWorkbench: React.FC = () => {
  const { apiFetch, dbUser } = usePlatform();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [fileName, setFileName] = useState<string>('sample-mounting-plate.dxf');
  const [parsed, setParsed] = useState<DxfParseResult>(() => parseDXF(SAMPLE_DXF));
  const [variantId, setVariantId] = useState<string>('acr-3');
  const [colorKey, setColorKey] = useState<string>('clear');
  const [quantity, setQuantity] = useState<number>(1);
  const [parseError, setParseError] = useState<string>('');
  const [dragging, setDragging] = useState<boolean>(false);

  // Enquiry submission state
  const [contactName, setContactName] = useState<string>(dbUser?.fullName || '');
  const [contactEmail, setContactEmail] = useState<string>(dbUser?.email || '');
  const [contactPhone, setContactPhone] = useState<string>(dbUser?.mobile || '');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedMsg, setSubmittedMsg] = useState<string>('');
  const [submitErr, setSubmitErr] = useState<string>('');

  useEffect(() => {
    if (dbUser) {
      setContactName((v) => v || dbUser.fullName || '');
      setContactEmail((v) => v || dbUser.email || '');
      setContactPhone((v) => v || dbUser.mobile || '');
    }
  }, [dbUser]);

  const pricing = useMemo(() => calcLaserCost(variantId, colorKey, quantity, parsed), [variantId, colorKey, quantity, parsed]);

  useEffect(() => {
    if (!canvasRef.current) return;
    drawDXFPreview(canvasRef.current, parsed, pricing.variant.category, pricing.color.hex);
  }, [parsed, pricing.variant.category, pricing.color.hex]);

  const handleDxfFile = async (file: File | null) => {
    if (!file) return;
    setParseError('');
    try {
      const txt = await file.text();
      const result = parseDXF(txt);
      if (result.segments.length === 0) {
        setParseError('No supported DXF geometry (LINE, LWPOLYLINE, POLYLINE, CIRCLE, ARC, SPLINE, ELLIPSE) found in file.');
        return;
      }
      setParsed(result);
      setFileName(file.name);
    } catch {
      setParseError('Failed to read DXF file. Verify it is an ASCII DXF export.');
    }
  };

  const groupedVariants = useMemo(() => {
    const groups: Record<string, typeof LASER_VARIANTS> = {};
    for (const v of LASER_VARIANTS) {
      if (!groups[v.category]) groups[v.category] = [];
      groups[v.category].push(v);
    }
    return groups;
  }, []);

  const entitySummary = useMemo(() => {
    const entries = Object.entries(parsed.entityCounts || {});
    if (entries.length === 0) return `${parsed.entityCount} entities`;
    return entries.map(([k, v]) => `${k}×${v}`).join(', ');
  }, [parsed]);

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitErr('');
    setSubmittedMsg('');
    try {
      const summary = [
        `DXF File: ${fileName}`,
        `Dimensions: ${parsed.w.toFixed(1)} × ${parsed.h.toFixed(1)} mm (${pricing.areaCm2.toFixed(1)} cm²)`,
        `Cut Length: ${pricing.cutLenCm.toFixed(1)} cm (${parsed.cutLenMm.toFixed(0)} mm) · Parsed: ${entitySummary}`,
        `Material: ${pricing.variant.name}${pricing.variant.isAcrylic ? ` — ${pricing.color.name}` : ''}`,
        `Quantity: ${quantity} pcs`,
        `Subtotal: ₹${pricing.totalBeforeGst.toLocaleString('en-IN')} · Estimated Total (incl. 18% GST): ₹${pricing.totalWithGst.toLocaleString('en-IN')}`,
        notes.trim() ? `Notes: ${notes.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: contactName.trim(),
          email: contactEmail.trim(),
          mobile: contactPhone.trim(),
          serviceCategory: 'CNC, Laser Cutting & Fabrication',
          subject: `Laser Cutting DXF Quote — ${pricing.variant.name} (${quantity} pcs)`,
          message: summary,
        }),
      });
      setSubmittedMsg('Laser cutting quote enquiry submitted to our Nagpur fabrication desk.');
    } catch (err) {
      setSubmitErr(err instanceof Error ? err.message : 'Unable to submit enquiry. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: DXF Drag-Drop Upload + 500x500mm Sheet Bed Canvas */}
      <div className="lg:col-span-6 bg-white border border-[#DCEAF5] rounded-2xl p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              🔦 Upload Vector File · 500 × 500 mm Laser Bed
            </div>
            <h2 className="font-display text-lg font-bold text-[#123B5D] truncate max-w-xs sm:max-w-sm">
              {fileName}
            </h2>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold inline-flex items-center gap-1 ${
              parsed.fitsBed ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            {parsed.fitsBed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
            <span>{parsed.fitsBed ? 'Fits 500×500 mm sheet' : 'Exceeds 500×500 mm'}</span>
          </span>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleDxfFile(e.dataTransfer.files?.[0] || null);
          }}
          className={`block rounded-xl border-2 border-dashed p-4 text-center cursor-pointer transition-colors ${
            dragging ? 'border-[#42A5F5] bg-[#E3F2FD]/60' : 'border-[#CBD5E1] bg-[#F8FBFE] hover:border-[#64B5F6] hover:bg-[#F0F8FF]'
          }`}
        >
          <input
            type="file"
            accept=".dxf"
            className="hidden"
            onChange={(e) => handleDxfFile(e.target.files?.[0] || null)}
          />
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#123B5D]">
            <Upload className="w-4 h-4 text-[#42A5F5]" />
            <span>Click or drag DXF file here</span>
          </div>
          <p className="text-[11px] text-[#263746]/70 mt-1">
            Single front view · Max sheet {LASER_BED_MM} × {LASER_BED_MM} mm · 📎 {fileName}
          </p>
        </label>

        {parseError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{parseError}</div>
        )}

        <div className="rounded-xl border border-[#DCEAF5] overflow-hidden bg-[#0b1120] relative">
          <canvas ref={canvasRef} width={520} height={340} className="w-full h-auto block" />
          <div className="absolute bottom-2.5 right-2.5 bg-slate-900/85 text-slate-200 text-[10px] font-mono px-2 py-1 rounded">
            Blue dashed = 500×500 mm sheet
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border border-[#DCEAF5] bg-[#F8FBFE] p-3 text-center">
            <div className="font-mono font-bold text-sm text-[#123B5D] tabular-nums">
              {pricing.cutLenCm.toFixed(1)} cm
            </div>
            <div className="text-[11px] text-[#263746]/70 mt-0.5">Cut Length</div>
          </div>
          <div className="rounded-xl border border-[#DCEAF5] bg-[#F8FBFE] p-3 text-center">
            <div className="font-mono font-bold text-sm text-[#123B5D] tabular-nums">
              {parsed.w.toFixed(1)}
            </div>
            <div className="text-[11px] text-[#263746]/70 mt-0.5">Sheet W (mm)</div>
          </div>
          <div className="rounded-xl border border-[#DCEAF5] bg-[#F8FBFE] p-3 text-center">
            <div className="font-mono font-bold text-sm text-[#123B5D] tabular-nums">
              {parsed.h.toFixed(1)}
            </div>
            <div className="text-[11px] text-[#263746]/70 mt-0.5">Sheet H (mm)</div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#263746]/80 font-mono">
          <FileCode2 className="w-4 h-4 text-[#42A5F5] shrink-0" />
          <span>Parsed: {entitySummary}</span>
        </div>
      </div>

      {/* Right: Sheet Material Selector + Instant Cut-Length Quote + Enquiry Submit */}
      <div className="lg:col-span-6 bg-white border border-[#DCEAF5] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 border-b border-[#DCEAF5] pb-3">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              Material, Thickness &amp; Instant Quote
            </div>
            <h2 className="font-display text-lg font-bold text-[#123B5D]">Configure Laser Cutting Job</h2>
          </div>
          <Scissors className="w-5 h-5 text-[#42A5F5]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="block font-semibold text-[#123B5D] mb-1">Material &amp; Thickness</label>
            <select
              value={variantId}
              onChange={(e) => setVariantId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE] text-xs font-medium"
            >
              {Object.entries(groupedVariants).map(([cat, list]) => (
                <optgroup key={cat} label={cat}>
                  {list.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} (₹{v.ratePerCm}/cm{v.isAcrylic ? ' base' : ''})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#123B5D] mb-1">Quantity (pcs)</label>
            <input
              type="number"
              min={1}
              max={1000}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-3 py-2.5 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE] font-mono tabular-nums"
            />
          </div>
        </div>

        {/* Acrylic Color Swatches (with Clear hatched & premium ★ indicator) */}
        {pricing.variant.isAcrylic && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#123B5D]">
                Acrylic Color <span className="font-normal text-[#263746]/70">(★ = premium)</span>
              </span>
              <span className="font-mono text-[#263746]/80">
                {pricing.color.name}
                {pricing.color.premium ? ` (+${Math.round((pricing.color.mult - 1) * 100)}%)` : ''}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {ACRYLIC_COLORS.map((c) => {
                const active = colorKey === c.key;
                const isClear = c.hex === 'transparent';
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setColorKey(c.key)}
                    title={`${c.name}${c.premium ? ` (+${Math.round((c.mult - 1) * 100)}%)` : ''}`}
                    className={`relative w-10 h-10 rounded-lg border-2 overflow-hidden transition-transform hover:scale-105 shrink-0 ${
                      active ? 'border-[#0d6efd] ring-2 ring-[#64B5F6]/40' : 'border-[#CBD5E1]'
                    }`}
                    style={
                      isClear
                        ? {
                            backgroundImage:
                              'repeating-linear-gradient(45deg, #ffffff, #ffffff 6px, #dbeafe 6px, #dbeafe 12px)',
                          }
                        : { backgroundColor: c.hex }
                    }
                  >
                    {isClear && (
                      <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-slate-600">
                        CLEAR
                      </span>
                    )}
                    {c.premium && (
                      <span className="absolute top-0.5 right-0.5 text-[10px] leading-none text-amber-500 drop-shadow">
                        ★
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Instant Quote Breakdown Box */}
        <div className="rounded-xl bg-gradient-to-br from-[#123B5D] to-[#1e5a8c] text-white p-4 space-y-2.5 shadow-sm">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-sky-200 font-mono">
            <span>Estimated Total (incl. 18% GST)</span>
            <span>Unit: ₹{pricing.unitCost.toLocaleString('en-IN')}</span>
          </div>
          <div className="text-2xl font-display font-bold tabular-nums">
            ₹{pricing.totalWithGst.toLocaleString('en-IN')}
          </div>
          <div className="border-t border-white/15 pt-2.5 space-y-1 text-xs text-sky-100 font-mono tabular-nums">
            <div className="flex justify-between gap-2">
              <span>
                {pricing.variant.name}
                {pricing.variant.isAcrylic ? ` — ${pricing.color.name}` : ''}
              </span>
              <span>₹{pricing.ratePerCm.toFixed(2)}/cm</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Cut length ({pricing.cutLenCm.toFixed(1)} cm)</span>
              <span>₹{pricing.cutCost.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Setup fee</span>
              <span>₹{pricing.setupFee}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Quantity × {quantity} · GST (18%)</span>
              <span>₹{pricing.gst.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Quote Submission Form */}
        <form onSubmit={handleSubmitQuote} className="space-y-3 pt-1 border-t border-[#DCEAF5]">
          <div className="text-xs font-semibold text-[#123B5D]">Request Production Quote from Nagpur Fabrication Desk</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <input
              type="text"
              required
              placeholder="Your Full Name *"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
            />
            <input
              type="tel"
              required
              placeholder="Mobile Number *"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE]"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Tolerance notes, engraving requirements, or delivery instructions (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FBFE] text-xs"
          />
          {submitErr && <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{submitErr}</div>}
          {submittedMsg && (
            <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              {submittedMsg}
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full px-5 py-2.5 bg-[#64B5F6] hover:bg-[#42A5F5] disabled:opacity-60 text-white text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Submitting Quote Enquiry...' : 'Submit Laser Cutting Quote Enquiry'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

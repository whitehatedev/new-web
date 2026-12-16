import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Layers, Pause, Play, RotateCcw, Box, Sparkles } from 'lucide-react';
import { InfillPattern, SliceLayer, SliceStats, Slicer, Triangle, computeSTLBounds } from '../../lib/stlSlicer';

function isSoftwareGlProbe(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
    if (!gl || !('getParameter' in gl)) return false;
    const glCtx = gl as WebGLRenderingContext;
    const dbg = glCtx.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const renderer = String(glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
    return renderer.includes('swiftshader') || renderer.includes('llvmpipe') || renderer.includes('software');
  } catch {
    return false;
  }
}

interface SlicedModelViewerProps {
  triangles: Triangle[] | null;
  fileUrl?: string;
  fileExt?: string;
  dimensions: { x: number; y: number; z: number };
  rotationDeg?: { x: number; y: number; z: number };
  filamentColor: string;
  layerHeightMm: number;
  infillPercent: number;
  infillPattern: InfillPattern;
  wallCount?: number;
  supportMode?: 'auto' | 'on' | 'off';
  onSliceStats?: (stats: SliceStats | null) => void;
}

export const SlicedModelViewer: React.FC<SlicedModelViewerProps> = ({
  triangles,
  dimensions,
  rotationDeg,
  filamentColor,
  layerHeightMm,
  infillPercent,
  infillPattern,
  wallCount = 2,
  supportMode = 'auto',
  onSliceStats,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const solidGroupRef = useRef<THREE.Group | null>(null);
  const slicedGroupRef = useRef<THREE.Group | null>(null);
  const clipPlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000));
  const cameraFittedKeyRef = useRef<string>('');
  const [viewMode, setViewMode] = useState<'solid' | 'sliced'>('solid');
  const [layerIdx, setLayerIdx] = useState<number>(1);
  const [playing, setPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<number>(2);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [webglUnsupported, setWebglUnsupported] = useState<boolean>(false);

  const sliceResult = useMemo<{ layers: SliceLayer[]; stats: SliceStats } | null>(() => {
    if (!triangles || triangles.length === 0) return null;
    try {
      const slicer = new Slicer(triangles, layerHeightMm, infillPercent, wallCount, infillPattern, supportMode);
      return slicer.slice();
    } catch {
      return null;
    }
  }, [triangles, layerHeightMm, infillPercent, wallCount, infillPattern, supportMode]);

  useEffect(() => {
    onSliceStats?.(sliceResult?.stats || null);
  }, [sliceResult, onSliceStats]);

  const totalSliderLayers = sliceResult?.layers.length || 1;
  useEffect(() => {
    setLayerIdx(totalSliderLayers);
    setPlaying(false);
  }, [totalSliderLayers]);

  // Playback timer
  useEffect(() => {
    if (!playing || viewMode !== 'sliced' || !sliceResult) return;
    const ms = Math.max(24, Math.round(110 / playSpeed));
    const timer = window.setInterval(() => {
      setLayerIdx((prev) => {
        if (prev >= sliceResult.layers.length) {
          setPlaying(false);
          return sliceResult.layers.length;
        }
        return prev + 1;
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [playing, playSpeed, viewMode, sliceResult]);

  // Initialize Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111827);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 4000);
    camera.position.set(130, 110, 145);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      const software = isSoftwareGlProbe();
      renderer = new THREE.WebGLRenderer({
        antialias: !software,
        powerPreference: software ? 'low-power' : 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.localClippingEnabled = true;
    rendererRef.current = renderer;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 22, 0);
    controlsRef.current = controls;

    // 3-point CAD lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(140, 220, 130);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x90caf9, 0.45);
    fillLight.position.set(-140, 80, -100);
    scene.add(fillLight);

    // 250x250 printer bed grid
    const grid = new THREE.GridHelper(250, 25, 0x3b82f6, 0x1e293b);
    scene.add(grid);

    const bedPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(250, 250),
      new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    );
    bedPlane.rotation.x = -Math.PI / 2;
    bedPlane.position.y = -0.15;
    scene.add(bedPlane);

    const solidGroup = new THREE.Group();
    const slicedGroup = new THREE.Group();
    scene.add(solidGroup);
    scene.add(slicedGroup);
    solidGroupRef.current = solidGroup;
    slicedGroupRef.current = slicedGroup;

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      if (w > 10 && h > 10) {
        cameraRef.current.aspect = w / h;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(w, h);
      }
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // Build Solid & Sliced Three.js geometries normalized to Y-up centered on printer bed (y >= 0)
  useEffect(() => {
    const solidGroup = solidGroupRef.current;
    const slicedGroup = slicedGroupRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!solidGroup || !slicedGroup) return;

    const disposeGroup = (grp: THREE.Group) => {
      while (grp.children.length > 0) {
        const obj = grp.children[0];
        grp.remove(obj);
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
            child.geometry.dispose();
            if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
            else child.material.dispose();
          }
        });
      }
    };

    disposeGroup(solidGroup);
    disposeGroup(slicedGroup);

    const parsedColor = new THREE.Color(filamentColor || '#64B5F6');

    if (triangles && triangles.length > 0) {
      const bounds = computeSTLBounds(triangles);
      const cx = (bounds.minX + bounds.maxX) / 2;
      const cy = (bounds.minY + bounds.maxY) / 2;
      const minZ = bounds.minZ;

      // Solid geometry normalized: (x - cx, z - minZ, -(y - cy)) so Z-up STL rests flat on Y=0
      const positions = new Float32Array(triangles.length * 9);
      const normals = new Float32Array(triangles.length * 9);
      for (let i = 0; i < triangles.length; i++) {
        const t = triangles[i];
        const base = i * 9;
        for (let k = 0; k < 3; k++) {
          positions[base + k * 3] = t.v[k][0] - cx;
          positions[base + k * 3 + 1] = t.v[k][2] - minZ;
          positions[base + k * 3 + 2] = -(t.v[k][1] - cy);

          normals[base + k * 3] = t.n[0];
          normals[base + k * 3 + 1] = t.n[2];
          normals[base + k * 3 + 2] = -t.n[1];
        }
      }
      const solidGeom = new THREE.BufferGeometry();
      solidGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      solidGeom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
      solidGeom.computeVertexNormals();

      const solidMat = new THREE.MeshStandardMaterial({
        color: parsedColor,
        roughness: 0.42,
        metalness: 0.08,
      });
      solidGroup.add(new THREE.Mesh(solidGeom, solidMat));

      // Sliced toolpaths mapped into exact same Y-up bed coordinates
      if (sliceResult) {
        const buckets: Record<keyof Omit<SliceLayer, 'z'>, number[]> = {
          outer: [],
          inner: [],
          infill: [],
          support: [],
          skirt: [],
        };
        const pushSeg = (arr: number[], x1: number, y1: number, z: number, x2: number, y2: number) => {
          arr.push(x1 - cx, z - minZ, -(y1 - cy), x2 - cx, z - minZ, -(y2 - cy));
        };

        for (const layer of sliceResult.layers) {
          for (const s of layer.outer) pushSeg(buckets.outer, s[0], s[1], layer.z, s[2], s[3]);
          for (const s of layer.inner) pushSeg(buckets.inner, s[0], s[1], layer.z, s[2], s[3]);
          for (const s of layer.infill) pushSeg(buckets.infill, s[0], s[1], layer.z, s[2], s[3]);
          for (const s of layer.support) pushSeg(buckets.support, s[0], s[1], layer.z, s[2], s[3]);
          for (const s of layer.skirt) pushSeg(buckets.skirt, s[0], s[1], layer.z, s[2], s[3]);
        }

        const palette: [keyof typeof buckets, number][] = [
          ['outer', 0xff5722],
          ['inner', 0xff9800],
          ['infill', 0xffc107],
          ['support', 0x00bcd4],
          ['skirt', 0x4caf50],
        ];

        for (const [key, hex] of palette) {
          const pts = buckets[key];
          if (pts.length === 0) continue;
          const geom = new THREE.BufferGeometry();
          geom.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
          const mat = new THREE.LineBasicMaterial({
            color: hex,
            clippingPlanes: [clipPlaneRef.current],
            clipShadows: false,
          });
          slicedGroup.add(new THREE.LineSegments(geom, mat));
        }
      }

      const fitKey = `tri_${triangles.length}`;
      if (camera && controls && cameraFittedKeyRef.current !== fitKey) {
        cameraFittedKeyRef.current = fitKey;
        const maxDim = Math.max(25, bounds.sizeX, bounds.sizeY, bounds.sizeZ);
        const dist = maxDim * 1.9;
        camera.position.set(dist * 0.72, Math.max(dist * 0.56, bounds.sizeZ * 0.8), dist * 0.78);
        controls.target.set(0, bounds.sizeZ * 0.45, 0);
        controls.update();
      }
    } else {
      // Clean dimensional bounding reference prism when file was uploaded without client binary buffer
      const sx = Math.max(12, dimensions.x || 60);
      const sy = Math.max(12, dimensions.z || 40);
      const sz = Math.max(12, dimensions.y || 60);
      const boxGeom = new THREE.BoxGeometry(sx, sy, sz);
      const boxMesh = new THREE.Mesh(
        boxGeom,
        new THREE.MeshStandardMaterial({ color: parsedColor, roughness: 0.45, metalness: 0.1 })
      );
      if (rotationDeg) {
        const rx = ((rotationDeg.x || 0) * Math.PI) / 180;
        const ry = ((rotationDeg.y || 0) * Math.PI) / 180;
        const rz = ((rotationDeg.z || 0) * Math.PI) / 180;
        // Map STL Z-up Euler (x, y, z) to Three.js Y-up space (x, z, -y)
        boxMesh.rotation.set(rx, rz, -ry);
        boxMesh.updateMatrixWorld();
        const boxBounds = new THREE.Box3().setFromObject(boxMesh);
        boxMesh.position.y = -boxBounds.min.y;
      } else {
        boxMesh.position.y = sy / 2;
      }
      solidGroup.add(boxMesh);

      const fitKey = `box_${sx}_${sy}_${sz}`;
      if (camera && controls && cameraFittedKeyRef.current !== fitKey) {
        cameraFittedKeyRef.current = fitKey;
        const maxDim = Math.max(25, sx, sy, sz);
        const dist = maxDim * 1.9;
        camera.position.set(dist * 0.7, dist * 0.6, dist * 0.8);
        controls.target.set(0, sy * 0.45, 0);
        controls.update();
      }
    }
  }, [
    triangles,
    sliceResult,
    dimensions.x,
    dimensions.y,
    dimensions.z,
    rotationDeg?.x,
    rotationDeg?.y,
    rotationDeg?.z,
    filamentColor,
  ]);

  // Update Solid color cleanly on swatch change without re-slicing
  useEffect(() => {
    solidGroupRef.current?.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.color.set(filamentColor || '#64B5F6');
      }
    });
  }, [filamentColor]);

  // Toggle visibility & Y-clip plane for layer slider
  useEffect(() => {
    if (solidGroupRef.current) solidGroupRef.current.visible = viewMode === 'solid';
    if (slicedGroupRef.current) slicedGroupRef.current.visible = viewMode === 'sliced';

    if (sliceResult && sliceResult.layers.length > 0 && triangles) {
      const bounds = computeSTLBounds(triangles);
      const clampedIdx = Math.max(1, Math.min(layerIdx, sliceResult.layers.length));
      const zWorld = sliceResult.layers[clampedIdx - 1].z - bounds.minZ + 0.08;
      clipPlaneRef.current.constant = zWorld;
    } else {
      clipPlaneRef.current.constant = 1000;
    }
  }, [viewMode, layerIdx, sliceResult, triangles]);

  const handleResetView = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    const maxDim = Math.max(25, dimensions.x || 60, dimensions.y || 60, dimensions.z || 40);
    const dist = maxDim * 1.9;
    cameraRef.current.position.set(dist * 0.72, dist * 0.58, dist * 0.78);
    controlsRef.current.target.set(0, (dimensions.z || 40) * 0.45, 0);
    controlsRef.current.update();
  };

  const canSlice = Boolean(sliceResult && sliceResult.layers.length > 0);

  return (
    <div className="space-y-3">
      {/* Mode & Camera Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-[#DCEAF5] bg-[#F0F8FF] p-1">
          <button
            type="button"
            onClick={() => setViewMode('solid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              viewMode === 'solid' ? 'bg-white text-[#123B5D] shadow-xs' : 'text-[#263746]/80 hover:text-[#123B5D]'
            }`}
          >
            <Box className="w-3.5 h-3.5 text-[#42A5F5]" />
            <span>Solid 3D View</span>
          </button>
          <button
            type="button"
            disabled={!canSlice}
            onClick={() => {
              if (!canSlice) return;
              setViewMode('sliced');
              if (layerIdx >= totalSliderLayers) setLayerIdx(totalSliderLayers);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              viewMode === 'sliced'
                ? 'bg-white text-[#123B5D] shadow-xs'
                : canSlice
                ? 'text-[#263746]/80 hover:text-[#123B5D]'
                : 'text-[#263746]/40 cursor-not-allowed'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#ff5722]" />
            <span>Sliced Layer Preview</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleResetView}
          className="px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white hover:bg-[#F0F8FF] text-xs font-semibold text-[#123B5D] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#42A5F5]" />
          <span>Reset Camera</span>
        </button>
      </div>

      {/* Viewport */}
      <div className="relative rounded-2xl overflow-hidden border border-[#DCEAF5] bg-[#0f172a] h-[360px] sm:h-[420px]">
        {webglUnsupported ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-200 space-y-2">
            <Sparkles className="w-7 h-7 text-[#64B5F6]" />
            <div className="font-display font-semibold">3D Preview Unavailable on Current Browser</div>
            <div className="text-xs text-slate-400">
              Your CAD dimensions ({dimensions.x.toFixed(1)} × {dimensions.y.toFixed(1)} × {dimensions.z.toFixed(1)} mm) remain calculated below.
            </div>
          </div>
        ) : (
          <div ref={containerRef} className="w-full h-full" />
        )}

        {contextLost && (
          <div className="absolute inset-0 bg-[#0f172a]/90 flex items-center justify-center text-sm text-white">
            Restoring 3D graphics context...
          </div>
        )}

        {/* Top-left telemetry badge */}
        <div className="absolute top-3 left-3 pointer-events-none bg-slate-950/80 border border-white/10 backdrop-blur-xs rounded-lg px-3 py-1.5 text-[11px] font-mono text-slate-100 tabular-nums">
          {dimensions.x > 0
            ? `${dimensions.x.toFixed(1)} × ${dimensions.y.toFixed(1)} × ${dimensions.z.toFixed(1)} mm`
            : '250 × 250 × 250 mm Print Bed'}
          {sliceResult
            ? ` · ${sliceResult.stats.totalLayers} layers · ~${sliceResult.stats.estMinutes} min · ${
                sliceResult.stats.supportActive
                  ? `Supports Auto (${sliceResult.stats.supportGrams.toFixed(1)}g)`
                  : 'No Supports Needed'
              }`
            : ''}
        </div>

        {/* Sliced Legend */}
        {viewMode === 'sliced' && (
          <div className="absolute bottom-3 left-3 pointer-events-none bg-slate-950/80 border border-white/10 rounded-lg px-3 py-2 flex flex-wrap gap-3 text-[11px] text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#ff5722]" /> Outer Wall
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#ff9800]" /> Inner Wall
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#ffc107]" /> Infill
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#00bcd4]" /> Support
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#4caf50]" /> Skirt
            </span>
          </div>
        )}
      </div>

      {/* Sliced Playback Controls */}
      {viewMode === 'sliced' && sliceResult && (
        <div className="rounded-xl border border-[#DCEAF5] bg-[#F0F8FF] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (layerIdx >= totalSliderLayers) setLayerIdx(1);
                  setPlaying((p) => !p);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#64B5F6] hover:bg-[#42A5F5] text-white font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Pause' : 'Animate Layers'}</span>
              </button>
              <select
                value={playSpeed}
                onChange={(e) => setPlaySpeed(Number(e.target.value))}
                aria-label="Animation speed"
                className="px-2.5 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs font-mono text-[#123B5D]"
              >
                <option value={0.5}>0.5×</option>
                <option value={1}>1×</option>
                <option value={2}>2×</option>
                <option value={4}>4×</option>
                <option value={8}>8×</option>
              </select>
            </div>
            <div className="font-mono font-semibold text-[#123B5D] tabular-nums">
              Slice {layerIdx} / {totalSliderLayers} ({sliceResult.stats.totalLayers} print layers · {sliceResult.stats.filamentGrams.toFixed(1)} g)
            </div>
          </div>

          <input
            type="range"
            min={1}
            max={totalSliderLayers}
            value={layerIdx}
            onChange={(e) => {
              setPlaying(false);
              setLayerIdx(Number(e.target.value));
            }}
            className="w-full accent-[#42A5F5]"
          />
        </div>
      )}
    </div>
  );
};

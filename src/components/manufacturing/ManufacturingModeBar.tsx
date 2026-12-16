import React from 'react';
import { CircuitBoard, Layers, Scissors } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export type ManufacturingMode = '3d-printing' | 'pcb' | 'laser';

interface ManufacturingModeBarProps {
  activeMode?: ManufacturingMode;
}

const MODES: { id: ManufacturingMode; label: string; sub: string; href: string; icon: React.ReactNode }[] = [
  {
    id: '3d-printing',
    label: '🖨️ 3D Printing',
    sub: 'STL / OBJ / STEP · Toolpath Preview',
    href: '/3d-printing',
    icon: <Layers className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'pcb',
    label: '🔌 PCB Fabrication',
    sub: 'RS-274X Gerber · Excellon · PCBA',
    href: '/services/pcb-design',
    icon: <CircuitBoard className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'laser',
    label: '🔦 Laser Cutting',
    sub: 'DXF Vector · 500×500 mm Sheet',
    href: '/cnc-laser-fabrication-nagpur',
    icon: <Scissors className="w-4 h-4 shrink-0" />,
  },
];

export const ManufacturingModeBar: React.FC<ManufacturingModeBarProps> = ({ activeMode }) => {
  const { navigate } = usePlatform();

  return (
    <div className="bg-white border border-[#DCEAF5] rounded-2xl p-2 shadow-xs">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {MODES.map((m) => {
          const isActive = Boolean(activeMode && m.id === activeMode);
          return (
            <a
              key={m.id}
              href={m.href}
              onClick={(e) => {
                e.preventDefault();
                navigate(m.href);
              }}
              className={`rounded-xl px-4 py-3 border transition-colors flex items-center gap-3 ${
                isActive
                  ? 'bg-[#F0F8FF] border-[#64B5F6] text-[#123B5D]'
                  : 'bg-white border-transparent hover:bg-[#F8FBFE] hover:border-[#DCEAF5] text-[#263746]'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive ? 'bg-[#64B5F6] text-white' : 'bg-[#F0F8FF] text-[#42A5F5]'
                }`}
              >
                {m.icon}
              </div>
              <div className="min-w-0">
                <div className={`font-display text-sm font-bold truncate ${isActive ? 'text-[#123B5D]' : 'text-[#123B5D]'}`}>
                  {m.label}
                </div>
                <div className="text-[11px] font-mono text-[#263746]/70 truncate">{m.sub}</div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
};

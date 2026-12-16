import React from 'react';
import { ArrowRight, Mail, MessageSquare, PhoneCall } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export interface CoreServiceLinkItem {
  id:
    | 'krashivantri'
    | 'hardware-store'
    | '3d-printing'
    | 'pcb-fabrication'
    | 'laser-cutting'
    | 'project-development'
    | 'drone-repair';
  title: string;
  subtitle: string;
  to: string;
}

export const CORE_SERVICE_VERTICALS: CoreServiceLinkItem[] = [
  {
    id: 'krashivantri',
    title: 'KRASHIVANTRI Agricultural Drone Ecosystem',
    subtitle: 'Agricultural spraying drones, AI crop monitoring, precision farming & DaaS portals.',
    to: '/krashivantri',
  },
  {
    id: 'hardware-store',
    title: 'Hardware, Drones & Components Store',
    subtitle: 'Agricultural drones, motors, flight controllers, ESCs, robotics & embedded spares.',
    to: '/hardware-store',
  },
  {
    id: '3d-printing',
    title: '🖨️ 3D Printing & Slicer',
    subtitle: 'FDM & resin 3D printing, live STL toolpath slicer, CAD modelling & rapid prototyping.',
    to: '/3d-printing',
  },
  {
    id: 'pcb-fabrication',
    title: '🔌 PCB Fabrication',
    subtitle: 'RS-274X Gerber & Excellon viewer, 2/4/6-layer FR4 quoting, solder mask & PCBA.',
    to: '/services/pcb-design',
  },
  {
    id: 'laser-cutting',
    title: '🔦 Laser Cutting',
    subtitle: '2D DXF 500×500 mm sheet preview, cut length estimation & Acrylic/MDF/ABS fabrication.',
    to: '/cnc-laser-fabrication-nagpur',
  },
  {
    id: 'project-development',
    title: 'Project Development',
    subtitle: 'AI, ML, IoT, robotics, embedded systems, drones & custom engineering development.',
    to: '/project-development',
  },
  {
    id: 'drone-repair',
    title: 'Drone Repair & Diagnostics Service',
    subtitle: 'Hardware diagnostics, flight controller tuning, motor/ESC swap & agri-drone servicing.',
    to: '/drone-repair',
  },
];

export const ServiceContactActions: React.FC<{
  serviceName: string;
  quoteHref?: string;
  quoteLabel?: string;
}> = ({ serviceName, quoteHref, quoteLabel = 'Get a Quote' }) => {
  const { settings, navigate } = usePlatform();
  const company = settings.companyInfo;
  const email = company?.customerCareEmail || company?.email || 'info@nexustekfusion.in';
  const rawPhone = String(company?.contactPhone || '').trim();
  const phoneDigits = rawPhone.replace(/\D/g, '');
  const hasRealPhone = phoneDigits.length >= 10 && !phoneDigits.endsWith('9876543210');
  const waHref = hasRealPhone
    ? `https://wa.me/${phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits}?text=${encodeURIComponent(
        `Hello NexusTekFusion, I would like an enquiry for ${serviceName}.`
      )}`
    : undefined;

  return (
    <div className="rounded-2xl border border-[#DCEAF5] bg-[#F0F8FF] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      <div className="space-y-1.5 max-w-2xl">
        <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
          NEXUSTEKFUSION PRIVATE LIMITED · NAGPUR ENGINEERING DESK
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123B5D]">
          Need Pricing or Technical Assistance for {serviceName}?
        </h2>
        <p className="text-sm text-[#263746]">
          Speak directly with our Nagpur engineering desk for quotations, technical specifications, institutional orders, or pan-India dispatch.
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5 shrink-0">
        {quoteHref && (
          <a
            href={quoteHref}
            onClick={(e) => {
              if (!quoteHref.startsWith('#')) {
                e.preventDefault();
                navigate(quoteHref);
              }
            }}
            className="px-4 py-2.5 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <span>{quoteLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        )}
        <a
          href="/contact"
          onClick={(e) => {
            e.preventDefault();
            navigate('/contact');
          }}
          className="px-4 py-2.5 border border-[#90CAF9] bg-white hover:bg-[#E3F2FD] text-[#123B5D] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#42A5F5]" />
          <span>Contact Us</span>
        </a>
        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 border border-[#90CAF9] bg-white hover:bg-[#E3F2FD] text-[#123B5D] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5 text-[#42A5F5]" />
            <span>WhatsApp Enquiry</span>
          </a>
        ) : null}
        <a
          href={`mailto:${email}?subject=${encodeURIComponent(`${serviceName} — Quotation & Technical Enquiry`)}`}
          className="px-4 py-2.5 border border-[#DCEAF5] bg-white hover:bg-[#E3F2FD] text-[#123B5D] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
        >
          <Mail className="w-3.5 h-3.5 text-[#42A5F5]" />
          <span>{email}</span>
        </a>
      </div>
    </div>
  );
};

export const RelatedServicesSection: React.FC<{
  currentId: CoreServiceLinkItem['id'];
}> = ({ currentId }) => {
  const { navigate } = usePlatform();
  const others = CORE_SERVICE_VERTICALS.filter((item) => item.id !== currentId);

  return (
    <section className="space-y-5 pt-4 border-t border-[#DCEAF5]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
            Related NexusTekFusion Divisions
          </div>
          <h2 className="font-display text-2xl font-bold text-[#123B5D]">
            Explore Our Other Engineering &amp; Technology Services
          </h2>
        </div>
        <a
          href="/services"
          onClick={(e) => {
            e.preventDefault();
            navigate('/services');
          }}
          className="text-xs font-semibold text-[#42A5F5] hover:text-[#123B5D] inline-flex items-center gap-1"
        >
          All Services Overview <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {others.map((item) => (
          <a
            key={item.id}
            href={item.to}
            onClick={(e) => {
              e.preventDefault();
              navigate(item.to);
            }}
            className="rounded-xl border border-[#DCEAF5] bg-white hover:border-[#64B5F6] hover:bg-[#F0F8FF]/60 p-5 flex flex-col justify-between space-y-3 transition-colors shadow-xs"
          >
            <div className="space-y-1.5">
              <div className="font-display font-bold text-sm text-[#123B5D]">{item.title}</div>
              <p className="text-xs text-[#263746] leading-relaxed">{item.subtitle}</p>
            </div>
            <div className="text-xs font-semibold text-[#42A5F5] inline-flex items-center gap-1">
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};

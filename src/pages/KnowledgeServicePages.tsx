import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Compass, Cpu, Factory, Layers, Scissors } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { buildFaqSchema, buildServiceSchema } from '../lib/seo';
import { RelatedServicesSection, ServiceContactActions } from '../components/ServiceSeoSections';
import { ManufacturingModeBar } from '../components/manufacturing/ManufacturingModeBar';
import { LaserWorkbench } from '../components/manufacturing/LaserWorkbench';

interface DedicatedServiceSpec {
  id: 'rapid-prototyping' | 'cad-design' | 'industries';
  eyebrow: string;
  title: string;
  subtitle: string;
  heroCtaHref: string;
  heroCtaLabel: string;
  url: string;
  serviceType: string;
  capabilities: string[];
  workflow: { step: string; title: string; detail: string }[];
  inclusions: string[];
  formats: string[];
  faqs: { q: string; a: string }[];
}

const LASER_FAQS = [
  {
    q: 'What CAD vector formats are accepted for CNC & laser cutting in Nagpur?',
    a: 'Upload 2D DXF files exported in millimeters (supporting LINE, LWPOLYLINE, POLYLINE, CIRCLE, ARC, SPLINE, and ELLIPSE entities) directly in the workbench above, or share SVG/STEP files with our engineering desk.',
  },
  {
    q: 'What sheet materials and thicknesses are supported on the 500 × 500 mm laser bed?',
    a: 'We process cast acrylic (2 mm to 5 mm in clear, black, white, tinted, textured, and mirror finishes), MDF boards (2 mm to 5 mm), ABS sheets (2 mm to 5 mm), and polycarbonate sheets (2 mm to 3 mm).',
  },
  {
    q: 'Do you fabricate custom enclosures and drone plates combining 3D printing and laser cutting?',
    a: 'Yes. Many robotics, UAV frame, and electronics enclosure projects pair laser-cut carbon/acrylic structural plates with FDM 3D-printed brackets and custom PCBs.',
  },
];

export const LaserCncServicePage: React.FC = () => {
  const { navigate, setDynamicSeo } = usePlatform();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setDynamicSeo({
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Services', url: '/services' },
        { name: 'CNC, Laser Cutting & Fabrication', url: '/cnc-laser-fabrication-nagpur' },
      ],
      schemas: [
        buildServiceSchema({
          name: 'CNC Machining, Laser Cutting & Fabrication in Nagpur',
          serviceType: 'Precision DXF Laser Cutting, Sheet Fabrication & Custom Enclosures',
          description:
            'Upload DXF files for instant 500 × 500 mm laser bed preview and fabrication quotes in acrylic, MDF, ABS, and polycarbonate at NexusTekFusion Private Limited, Nagpur.',
          url: '/cnc-laser-fabrication-nagpur',
        }),
        buildFaqSchema(LASER_FAQS),
      ],
    });
    return () => setDynamicSeo(null);
  }, [setDynamicSeo]);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#FFFFFF] via-[#F0F8FF] to-[#E3F2FD] text-[#123B5D] border-b border-[#DCEAF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#42A5F5] font-semibold">
              Nagpur Fabrication Lab · DXF Laser &amp; Sheet Cut
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="text-xs font-medium text-[#42A5F5] hover:text-[#123B5D] transition-colors whitespace-nowrap"
            >
              ← Back to All Services
            </button>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#123B5D] max-w-4xl">
            CNC, Laser Cutting &amp; Sheet Fabrication in Nagpur
          </h1>
          <p className="text-base text-[#263746] leading-relaxed max-w-3xl">
            Upload 2D DXF drawings to preview cut geometry on a 500 × 500 mm sheet bed, check bounding fit and kerf path length, and request fast fabrication in acrylic, MDF, ABS, and polycarbonate.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <ManufacturingModeBar activeMode="laser" />

        <LaserWorkbench />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FBFE] p-6 space-y-2">
            <Scissors className="w-5 h-5 text-[#42A5F5]" />
            <h2 className="font-display font-bold text-[#123B5D]">Supported Sheet Materials</h2>
            <p className="text-xs text-[#263746] leading-relaxed">
              Cast &amp; mirror acrylic (2–5 mm), MDF boards (2–5 mm), ABS structural sheets (2–5 mm), and polycarbonate panels (2–3 mm).
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FBFE] p-6 space-y-2">
            <Layers className="w-5 h-5 text-[#42A5F5]" />
            <h2 className="font-display font-bold text-[#123B5D]">Enclosures &amp; Frame Plates</h2>
            <p className="text-xs text-[#263746] leading-relaxed">
              Precision mounting plates, electronics front panels, instrument housings, and custom fixture cutouts with clean kerf accuracy.
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FBFE] p-6 space-y-2">
            <Cpu className="w-5 h-5 text-[#42A5F5]" />
            <h2 className="font-display font-bold text-[#123B5D]">Integrated Prototyping Stack</h2>
            <p className="text-xs text-[#263746] leading-relaxed">
              Pair sheet fabrication directly with 3D-printed brackets and custom PCB assemblies under a single Nagpur engineering desk.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#123B5D]">Laser Cutting &amp; Fabrication FAQs</h2>
          <div className="divide-y divide-[#DCEAF5] border border-[#DCEAF5] rounded-xl bg-white">
            {LASER_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F0F8FF] transition-colors"
                  >
                    <span className="font-medium text-sm sm:text-base text-[#123B5D]">{item.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-[#42A5F5]' : ''}`} />
                  </button>
                  {isOpen && <div className="px-6 pb-5 text-sm text-[#263746] leading-relaxed">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>

        <ServiceContactActions
          serviceName="CNC & Laser Cutting Fabrication"
          quoteHref="/contact"
          quoteLabel="Discuss Custom Sheet Job"
        />

        <RelatedServicesSection currentId="laser-cutting" />
      </div>
    </div>
  );
};

const KnowledgeServiceTemplate: React.FC<{ spec: DedicatedServiceSpec }> = ({ spec }) => {
  const { navigate, setDynamicSeo } = usePlatform();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setDynamicSeo({
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Services', url: '/services' },
        { name: spec.title, url: spec.url },
      ],
      schemas: [
        buildServiceSchema({
          name: spec.title,
          serviceType: spec.serviceType,
          description: spec.subtitle,
          url: spec.url,
        }),
        buildFaqSchema(spec.faqs),
      ],
    });
    return () => setDynamicSeo(null);
  }, [spec, setDynamicSeo]);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#FFFFFF] via-[#F0F8FF] to-[#E3F2FD] text-[#123B5D] border-b border-[#DCEAF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#42A5F5] font-semibold">
              {spec.eyebrow}
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="text-xs font-medium text-[#42A5F5] hover:text-[#123B5D] whitespace-nowrap"
            >
              ← Back to All Services
            </button>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#123B5D] max-w-4xl">
            {spec.title}
          </h1>
          <p className="text-base text-[#263746] leading-relaxed max-w-3xl">{spec.subtitle}</p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(spec.heroCtaHref)}
              className="px-5 py-2.5 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>{spec.heroCtaLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-5 py-2.5 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-sm font-semibold rounded-lg whitespace-nowrap"
            >
              Discuss Your Project
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {spec.capabilities.map((cap) => (
            <div
              key={cap}
              className="rounded-xl border border-[#DCEAF5] bg-[#F8FBFE] p-4 flex items-start gap-2.5 text-sm font-medium text-[#123B5D]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#42A5F5] shrink-0 mt-0.5" />
              <span>{cap}</span>
            </div>
          ))}
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#123B5D]">Engineering Workflow</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {spec.workflow.map((w) => (
              <div key={w.step} className="rounded-xl border border-[#DCEAF5] bg-white p-5 space-y-2 shadow-xs">
                <div className="font-mono text-lg font-bold text-[#42A5F5] tabular-nums">{w.step}</div>
                <h3 className="font-display font-bold text-[#123B5D]">{w.title}</h3>
                <p className="text-xs text-[#263746] leading-relaxed">{w.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#123B5D]">Deliverables &amp; Scope</h2>
            <ul className="space-y-2 text-sm text-[#263746]">
              {spec.inclusions.map((inc) => (
                <li key={inc} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#42A5F5] shrink-0 mt-0.5" />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-[#DCEAF5] bg-[#F0F8FF] p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#123B5D]">Accepted Technical Inputs</h2>
            <div className="flex flex-wrap gap-2">
              {spec.formats.map((f) => (
                <span key={f} className="px-3 py-1.5 rounded-lg bg-white border border-[#DCEAF5] text-xs font-mono text-[#123B5D]">
                  {f}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#123B5D]">Frequently Asked Questions</h2>
          <div className="divide-y divide-[#DCEAF5] border border-[#DCEAF5] rounded-xl bg-white">
            {spec.faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F0F8FF]"
                  >
                    <span className="font-medium text-sm sm:text-base text-[#123B5D]">{item.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-[#42A5F5]' : ''}`} />
                  </button>
                  {isOpen && <div className="px-6 pb-5 text-sm text-[#263746] leading-relaxed">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>

        <ServiceContactActions serviceName={spec.title} quoteHref={spec.heroCtaHref} quoteLabel={spec.heroCtaLabel} />
        <RelatedServicesSection currentId="project-development" />
      </div>
    </div>
  );
};

export const RapidPrototypingPage: React.FC = () => (
  <KnowledgeServiceTemplate
    spec={{
      id: 'rapid-prototyping',
      eyebrow: 'Concept-to-Prototype Engineering · Nagpur, India',
      title: 'Rapid Prototyping & Product Development',
      subtitle:
        'Convert early hardware concepts, enclosures, and embedded proof-of-concepts into functional physical prototypes combining 3D printing, CNC/laser fabrication, custom electronics, and iterative mechanical validation.',
      heroCtaHref: '/3d-printing',
      heroCtaLabel: 'Open 3D Printing & Slicer',
      url: '/rapid-prototyping-product-development',
      serviceType: 'Rapid Prototyping & Hardware Product Development',
      capabilities: [
        'Iterative enclosure & mechanical fit prototyping',
        'Multi-material FDM & high-detail resin prototypes',
        'Laser-cut structural brackets & panel assemblies',
        'Embedded sensor, controller & PCB integration',
        'Design-for-Manufacturing (DFM) refinement before batch runs',
        'Functional test rigs, fixtures & startup MVPs',
      ],
      workflow: [
        { step: '01', title: 'Concept Brief', detail: 'Share functional targets, dimensions, sketches, or reference hardware.' },
        { step: '02', title: 'CAD & Architecture', detail: 'Engineer 3D assemblies, clearances, and electronics packaging.' },
        { step: '03', title: 'Multi-Process Build', detail: 'Produce parts across 3D printing, laser cutting, and PCB assembly.' },
        { step: '04', title: 'Fit & Bench Validation', detail: 'Verify assembly tolerances and refine revisions prior to small-batch runs.' },
      ],
      inclusions: [
        'Engineering consultation on polymers, tolerances, and wall strength',
        'Iterative prototype revisions tracked in My Account',
        'Seamless handoff into small-batch fabrication across India',
      ],
      formats: ['.STL', '.STEP / .STP', '.OBJ', '.3MF', '.DXF', 'PDF Sketches', 'Gerber ZIP'],
      faqs: [
        {
          q: 'How is rapid prototyping different from standalone 3D printing?',
          a: 'Rapid prototyping pairs CAD engineering, tolerance iteration, enclosure fitment, electronics integration, and multi-process fabrication rather than printing a single isolated mesh.',
        },
        {
          q: 'Can startups develop hardware MVPs in Nagpur with pan-India delivery?',
          a: 'Yes. Teams across Maharashtra and India collaborate with our Nagpur engineering desk from initial CAD through tested hardware prototypes.',
        },
      ],
    }}
  />
);

export const CadDesignPage: React.FC = () => (
  <KnowledgeServiceTemplate
    spec={{
      id: 'cad-design',
      eyebrow: '3D Modelling & Reverse Engineering',
      title: 'CAD Design & Mechanical Engineering',
      subtitle:
        'Parametric 3D CAD modelling, product enclosure engineering, physical-part reverse engineering, sheet-metal flat patterns, and printable STL/STEP export for manufacturing.',
      heroCtaHref: '/register-project',
      heroCtaLabel: 'Submit CAD Project Brief',
      url: '/cad-design-mechanical-engineering',
      serviceType: 'CAD Design, 3D Modelling & Mechanical Engineering',
      capabilities: [
        'Parametric 3D part & multi-body enclosure design',
        'Concept sketch / physical sample to 3D CAD conversion',
        'Tolerance & snap-fit mechanical assembly design',
        'Sheet-metal & laser-cut DXF flat pattern drafting',
        'UAV airframe mounts, payload brackets & sensor housings',
        'Manufacturing drawings & STEP/STL deliverable packages',
      ],
      workflow: [
        { step: '01', title: 'Dimension Capture', detail: 'Submit sketches, reference dimensions, or physical samples.' },
        { step: '02', title: 'Parametric Modelling', detail: 'Construct clean native CAD geometry with verified wall & thread clearances.' },
        { step: '03', title: 'DFM Check', detail: 'Validate overhang angles, fastener bosses, and assembly tolerances.' },
        { step: '04', title: 'CAD Export', detail: 'Deliver .STEP, .STL, .DXF, and production-ready 2D engineering views.' },
      ],
      inclusions: [
        'Native STEP (.stp) and printable mesh (.stl / .3mf) outputs',
        'Optional immediate transition into 3D printing or laser cutting',
        'Dedicated revision cycle against mechanical fit feedback',
      ],
      formats: ['Hand Sketches', '2D PDF Drawings', '.DXF', '.STEP / .IGES', 'Reference Photos'],
      faqs: [
        {
          q: 'Can you design a 3D printable file if I only have rough measurements or a sketch?',
          a: 'Yes. Share dimensions, photos, or functional requirements and our CAD team will build printable STEP and STL assemblies.',
        },
        {
          q: 'Will I receive the editable STEP files after completion?',
          a: 'Yes, engineering CAD engagements include STEP and manufacturing DXF/STL exports as specified in your quotation.',
        },
      ],
    }}
  />
);

export const IndustriesPage: React.FC = () => {
  const { navigate, setDynamicSeo } = usePlatform();

  useEffect(() => {
    setDynamicSeo({
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Industries Served', url: '/industries' },
      ],
      schemas: [
        buildServiceSchema({
          name: 'Industries & Sectors Served by NexusTekFusion',
          serviceType: 'Engineering, Rapid Prototyping, Agriculture Drone & Institutional Solutions',
          description:
            'NexusTekFusion Private Limited serves hardware startups, MSMEs, manufacturing units, agricultural stakeholders, academic R&D labs, and robotics teams across Nagpur and India.',
          url: '/industries',
        }),
      ],
    });
    return () => setDynamicSeo(null);
  }, [setDynamicSeo]);

  const sectors = [
    {
      title: 'Startups & Hardware Founders',
      detail: 'Concept-to-prototype enclosures, PCB fabrication, and small-batch functional components without heavyweight tooling.',
      icon: <Cpu className="w-5 h-5 text-[#42A5F5]" />,
    },
    {
      title: 'MSMEs & Manufacturing Units',
      detail: 'Jigs, fixtures, replacement brackets, DXF sheet panels, and embedded control sub-assemblies built to specification.',
      icon: <Factory className="w-5 h-5 text-[#42A5F5]" />,
    },
    {
      title: 'Agriculture & Agri-Tech Organizations',
      detail: 'Indigenous KRASHIVANTRI agricultural spraying drone platforms, spare parts, field diagnostics, and FPO/service-partner ecosystems.',
      icon: <Compass className="w-5 h-5 text-[#42A5F5]" />,
    },
    {
      title: 'Engineering Colleges & Academic R&D Labs',
      detail: 'Custom AI, IoT, robotics, embedded prototypes, 3D-printed mechanisms, and multi-layer PCBs for research teams and innovation labs.',
      icon: <Layers className="w-5 h-5 text-[#42A5F5]" />,
    },
  ];

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#FFFFFF] via-[#F0F8FF] to-[#E3F2FD] text-[#123B5D] border-b border-[#DCEAF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-4">
          <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#42A5F5] font-semibold">
            Sectors &amp; Applications
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#123B5D] max-w-4xl">
            Industries &amp; Teams We Support
          </h1>
          <p className="text-base text-[#263746] leading-relaxed max-w-3xl">
            From Nagpur and Vidarbha across India, NexusTekFusion Private Limited collaborates with builders, agribusinesses, and institutional research labs.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sectors.map((s) => (
            <div key={s.title} className="rounded-2xl border border-[#DCEAF5] bg-[#F8FBFE] p-6 space-y-3">
              {s.icon}
              <h2 className="font-display text-xl font-bold text-[#123B5D]">{s.title}</h2>
              <p className="text-sm text-[#263746] leading-relaxed">{s.detail}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/3d-printing')}
            className="px-5 py-2.5 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg"
          >
            Explore 3D Printing &amp; Slicer
          </button>
          <button
            type="button"
            onClick={() => navigate('/krashivantri')}
            className="px-5 py-2.5 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-sm font-semibold rounded-lg"
          >
            Explore KRASHIVANTRI Ecosystem
          </button>
        </div>

        <ServiceContactActions serviceName="Engineering & Prototyping Solutions" quoteHref="/contact" quoteLabel="Discuss Your Project" />
      </div>
    </div>
  );
};

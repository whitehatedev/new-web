import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Upload,
  CheckCircle2,
  CircuitBoard,
  Printer,
  Cpu,
  Wrench,
  ChevronDown,
  MapPin,
  Clock,
  Scissors,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { buildFaqSchema, buildServiceSchema } from '../lib/seo';
import { RelatedServicesSection, ServiceContactActions } from '../components/ServiceSeoSections';
import { ManufacturingModeBar } from '../components/manufacturing/ManufacturingModeBar';
import { PcbWorkbench } from '../components/manufacturing/PcbWorkbench';
import { ExtractedGerberBundle, MASK_COLORS, PcbConfig, PcbPricing } from '../lib/gerberParser';

const ROBOTICS_PROJECT_IMG = '/src/assets/images/service_robotics_automation_1794981063545.jpg';
const DRONE_REPAIR_WORKSHOP_IMG = '/src/assets/images/service_drone_repair_1794987205295.jpg';
const KRASHI_ECOSYSTEM_IMG = '/src/assets/images/krashivantri_x_field_1795013369836.jpg';
const HARDWARE_STORE_IMG = '/src/assets/images/service_pcb_electronics_1794981062614.jpg';
const PRINTING_SERVICE_IMG = '/src/assets/images/service_3d_printing_1794981063445.jpg';

export const PRINTING_3D_CAPABILITIES: string[] = [
  'FDM 3D Printing',
  'Custom 3D Prototyping',
  'Functional Mechanical Parts',
  'Product Design & Development',
  'Engineering Models',
  'Customized Components',
  'Rapid Prototyping',
  'Mechanical Component Fabrication',
  'Prototype Testing & Iteration',
  'Small-Batch Manufacturing',
];

export const PRINTING_3D_DESCRIPTION =
  'Transform digital designs into physical products through professional 3D printing, rapid prototyping, custom component manufacturing, product development and precision fabrication.';

export const PRINTING_3D_WORKFLOW: string[] = [
  'Upload your 3D CAD file.',
  'Select material and printing parameters.',
  'Configure infill, layer height, supports and quantity.',
  'Receive an estimated quotation.',
  'Complete payment.',
  'Track your printing order.',
  'Download your invoice and receive the finished product.',
];

export const PROJECT_DEVELOPMENT_DESCRIPTION =
  'End-to-end engineering project development covering hardware prototyping, electronics integration, embedded programming, robotics, IoT, AI/ML, PCB design and customized academic and industrial engineering solutions.';

export const PROJECT_CAPABILITY_GROUPS: Array<{
  title: string;
  code: string;
  items: string[];
}> = [
  {
    title: 'Academic & Student Engineering Projects',
    code: 'ACAD',
    items: [
      'Engineering Student Projects (BE / B.Tech / M.Tech)',
      'Mini Projects & Demonstration Models',
      'Research & Innovation Prototypes',
      'Custom Product Development',
    ],
  },
  {
    title: 'Artificial Intelligence & Software',
    code: 'AI/SW',
    items: [
      'AI & Machine Learning',
      'Computer Vision & Edge AI',
      'Intelligent Automation Workflows',
      'Hardware & Software Integration',
    ],
  },
  {
    title: 'IoT, Electronics & Embedded Systems',
    code: 'IOT/ELEC',
    items: [
      'IoT Development & Cloud Telemetry',
      'Embedded Systems (ESP32, STM32, Raspberry Pi)',
      'PCB Design & Development',
      'Sensor Integration & Industrial Nodes',
    ],
  },
  {
    title: 'Robotics, Automation & Drone Development',
    code: 'ROBO/UAV',
    items: [
      'Robotics & Automation',
      'Drone & UAV Development',
      'Autonomous Systems & ROS2 Navigation',
      'Custom Hardware Prototyping',
    ],
  },
];

export const PROJECT_DEVELOPMENT_CAPABILITIES: string[] = PROJECT_CAPABILITY_GROUPS.flatMap(
  (group) => group.items
);

export const PROJECT_DEVELOPMENT_PROCESS: Array<{
  step: string;
  title: string;
  detail: string;
}> = [
  {
    step: '01',
    title: 'Submit requirements',
    detail: 'Share technical problem statement, functional constraints, reference papers or hardware target specs.',
  },
  {
    step: '02',
    title: 'Technical consultation & feasibility',
    detail: 'Engineers evaluate architecture, bill of materials, sensor compatibility and fabrication tolerances.',
  },
  {
    step: '03',
    title: 'Quotation & timeline',
    detail: 'Receive an itemized engineering estimate, component schedule and 50% advance milestone plan.',
  },
  {
    step: '04',
    title: 'Design & engineering development',
    detail: 'CAD assembly, PCB layout, embedded firmware, AI/ML models and system integration are built in-house.',
  },
  {
    step: '05',
    title: 'Prototype manufacturing & testing',
    detail: 'Hardware fabrication, subsystem bench testing, calibration and iterative validation rounds.',
  },
  {
    step: '06',
    title: 'Final demonstration & handover',
    detail: 'Verified operational handover with source files, schematics, technical documentation and deployment support.',
  },
];

export const CUSTOM_ENGINEERING_CAPABILITIES = PROJECT_DEVELOPMENT_CAPABILITIES;
export const CUSTOM_ENGINEERING_DESCRIPTION = PROJECT_DEVELOPMENT_DESCRIPTION;

export const DRONE_REPAIR_DESCRIPTION =
  'Professional agricultural UAV maintenance and technical diagnostics through our Nagpur service centre and mobile field engineering support. We provide technical inspection, troubleshooting, component replacement, calibration and operational verification for agricultural and commercial drone platforms.';

export const DRONE_REPAIR_COVERAGE: string[] = [
  'Drone Hardware Diagnostics',
  'Flight Controller Troubleshooting',
  'Motor & ESC Replacement',
  'Battery & Power System Inspection',
  'Firmware Configuration & Calibration',
  'Preventive Maintenance',
  'Agricultural Drone Servicing',
  'Mobile Field Engineer Visits',
  'Nagpur Service Centre Drop-Offs',
  'Structural Airframe Rebuilds & Carbon Booms',
  'PID / IMU, Compass & Telemetry Tuning',
  'RTK GPS & Spray Pump Overhaul',
  'Pre-Repair Technical Inspection',
  'Verified Hover & Load Testing',
];

export const DRONE_REPAIR_WORKFLOW: Array<{
  step: string;
  title: string;
  detail: string;
}> = [
  {
    step: '01',
    title: 'Submit Repair or Inspection Request',
    detail: 'Select Nagpur Service Centre drop-off or on-site Mobile Field Engineer visit and log fault details.',
  },
  {
    step: '02',
    title: 'Media & Telemetry Intake',
    detail: 'Attach crash photos, diagnostic video, flight logs or ESC error notes for preliminary triage.',
  },
  {
    step: '03',
    title: 'Pre-Repair Technical Inspection',
    detail: 'Bench teardown or on-site frame, propulsion, wiring, pump and flight controller diagnostics.',
  },
  {
    step: '04',
    title: 'Itemized Repair Quotation',
    detail: 'Receive spare part requirements, labour breakdown and inspection report inside My Account.',
  },
  {
    step: '05',
    title: 'Customer Approval & Settlement',
    detail: 'Approve the verified quotation and complete secure payment to authorize component replacement.',
  },
  {
    step: '06',
    title: 'Precision Repair & Assembly',
    detail: 'Boom replacement, motor/ESC installation, solder harness rework and spray system overhaul.',
  },
  {
    step: '07',
    title: 'Sensor, Radio & Flight Calibration',
    detail: 'PID / IMU, compass, telemetry link and RTK GPS calibration tailored to payload weight.',
  },
  {
    step: '08',
    title: 'Verified Hover & Load Testing',
    detail: 'Controlled hover stability, failsafe checks and loaded spray test prior to customer handover.',
  },
];

interface FaqItem {
  q: string;
  a: string;
}

const FaqAccordion: React.FC<{ items: FaqItem[] }> = ({ items }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div className="divide-y divide-[#DCEAF5] border border-[#DCEAF5] rounded-xl bg-white">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F0F8FF] transition-colors"
            >
              <span className="font-medium text-sm sm:text-base text-[#123B5D]">{item.q}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#263746]/70 shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#42A5F5]' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm text-[#263746] leading-relaxed">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const ServicesOverviewPage: React.FC = () => {
  const { navigate, setDynamicSeo } = usePlatform();

  useEffect(() => {
    setDynamicSeo({
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Engineering Services', url: '/services' },
      ],
      schemas: [
        buildServiceSchema({
          name: 'KRASHIVANTRI Agricultural Drone Ecosystem',
          serviceType: 'Agricultural Drone Spraying, Precision Farming & DaaS',
          description:
            'Agricultural drone spraying, crop monitoring, precision farming, AI crop disease detection, smart farming IoT, and DaaS.',
          url: '/krashivantri',
        }),
        buildServiceSchema({
          name: 'Hardware, Drones & Components Store',
          serviceType: 'Drone Parts, Robotics & Electronics Supply',
          description:
            'Agricultural drones, motors, propellers, flight controllers, ESCs, robotics components, sensors, and spare parts.',
          url: '/hardware-store',
        }),
        buildServiceSchema({
          name: '3D Printing & Rapid Prototyping',
          serviceType: 'Additive Manufacturing & Product Fabrication',
          description: PRINTING_3D_DESCRIPTION,
          url: '/3d-printing',
        }),
        buildServiceSchema({
          name: 'PCB Fabrication & Gerber Workbench',
          serviceType: 'PCB Manufacturing, Gerber Inspection & PCBA',
          description:
            'RS-274X Gerber & Excellon browser inspection, 2/4/6-layer FR4 PCB fabrication, HASL/ENIG finishes, solder mask customization, and PCBA assembly.',
          url: '/services/pcb-design',
        }),
        buildServiceSchema({
          name: 'Laser Cutting & CNC Sheet Fabrication',
          serviceType: '2D DXF Laser Cutting & Precision Sheet Fabrication',
          description:
            '2D DXF upload with 500x500 mm laser bed preview, cut path measurement, and sheet cutting in Acrylic, MDF, ABS, and Polycarbonate.',
          url: '/cnc-laser-fabrication-nagpur',
        }),
        buildServiceSchema({
          name: 'Custom Engineering Project Development',
          serviceType: 'Engineering Research, Development & Prototyping',
          description: PROJECT_DEVELOPMENT_DESCRIPTION,
          url: '/project-development',
        }),
        buildServiceSchema({
          name: 'Drone Repair & Diagnostics Service',
          serviceType: 'UAV Maintenance, Repair & Technical Support',
          description: DRONE_REPAIR_DESCRIPTION,
          url: '/drone-repair',
        }),
      ],
    });
    return () => setDynamicSeo(null);
  }, [setDynamicSeo]);

  return (
    <div className="bg-white">
      {/* Light Blue & White Header Band */}
      <section className="bg-gradient-to-br from-[#FFFFFF] via-[#F0F8FF] to-[#E3F2FD] text-[#123B5D] border-b border-[#DCEAF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 space-y-6">
          <div className="space-y-4 max-w-4xl">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#42A5F5] font-semibold">
              NEXUSTEKFUSION PRIVATE LIMITED · ENGINEERING · INNOVATION · TECHNOLOGY
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#123B5D] leading-[1.12]">
              Our Services &amp; Digital Manufacturing Studio
            </h1>
            <p className="text-base sm:text-lg text-[#123B5D] font-medium leading-relaxed max-w-3xl">
              Agricultural drone technology, drone &amp; electronics hardware supply, 3D printing &amp; STL slicing, RS-274X PCB fabrication, DXF laser cutting, custom engineering R&amp;D, and UAV diagnostics from Nagpur, India.
            </p>
            <p className="text-sm sm:text-base text-[#263746] leading-relaxed max-w-3xl">
              Launch our interactive browser workbenches for instant quoting or explore dedicated NexusTekFusion divisions serving farmers, pilots, engineering teams, startups, and industrial clients.
            </p>
          </div>

          <div className="pt-4 border-t border-[#DCEAF5] flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#123B5D] font-medium">
            <div className="inline-flex items-center gap-2">
              <Printer className="w-4 h-4 text-[#42A5F5] shrink-0" />
              <span>3D Printing &amp; Live STL Slicer</span>
            </div>
            <div className="inline-flex items-center gap-2">
              <CircuitBoard className="w-4 h-4 text-[#42A5F5] shrink-0" />
              <span>PCB Fabrication &amp; Gerber Viewer</span>
            </div>
            <div className="inline-flex items-center gap-2">
              <Scissors className="w-4 h-4 text-[#42A5F5] shrink-0" />
              <span>Laser Cutting &amp; 500×500 mm DXF</span>
            </div>
            <div className="inline-flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#42A5F5] shrink-0" />
              <span>Project Dev &amp; UAV Diagnostics</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Digital Manufacturing Studio Switcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              Interactive Browser Fabrication Workbenches
            </div>
            <h2 className="font-display text-xl font-bold text-[#123B5D]">
              Launch Instant File Upload &amp; Quoting Tools
            </h2>
          </div>
        </div>
        <ManufacturingModeBar />
      </section>

      {/* Core Business Verticals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="rounded-2xl border border-[#DCEAF5] bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-[#64B5F6] transition-all shadow-sm">
            <div className="sm:col-span-5 aspect-[16/10] sm:aspect-auto bg-[#F0F8FF]">
              <img
                src={KRASHI_ECOSYSTEM_IMG}
                alt="KRASHIVANTRI agricultural spraying drone operating in crop field"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
                  01 · Agricultural UAV Division
                </div>
                <h2 className="font-display text-xl font-bold text-[#123B5D]">
                  KRASHIVANTRI Agricultural Drone Ecosystem
                </h2>
                <p className="text-sm text-[#263746] leading-relaxed">
                  Agricultural drone spraying, crop monitoring, precision farming, AI crop disease detection, smart farming IoT, DaaS, and farmer-pilot portals.
                </p>
              </div>
              <a
                href="/krashivantri"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/krashivantri');
                }}
                className="w-full py-2.5 px-4 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Explore KRASHIVANTRI</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </article>

          <article className="rounded-2xl border border-[#DCEAF5] bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-[#64B5F6] transition-all shadow-sm">
            <div className="sm:col-span-5 aspect-[16/10] sm:aspect-auto bg-[#F0F8FF]">
              <img
                src={HARDWARE_STORE_IMG}
                alt="Drone motors, flight controllers, ESCs and embedded hardware components"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
                  02 · E-Commerce &amp; B2B Supply
                </div>
                <h2 className="font-display text-xl font-bold text-[#123B5D]">
                  Hardware, Drones &amp; Components Store
                </h2>
                <p className="text-sm text-[#263746] leading-relaxed">
                  Agricultural drones, brushless motors &amp; propellers, flight controllers, ESCs, robotics components, sensors, embedded systems, and spare parts.
                </p>
              </div>
              <a
                href="/hardware-store"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/hardware-store');
                }}
                className="w-full py-2.5 px-4 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Open Hardware Store</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </article>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {/* SERVICE 01: 3D PRINTING & RAPID PROTOTYPING */}
          <article className="rounded-2xl border border-[#DCEAF5] bg-white hover:border-[#64B5F6] hover:shadow-md transition-all flex flex-col justify-between overflow-hidden shadow-sm">
            <div>
              <div className="bg-[#F0F8FF] text-[#123B5D] px-6 py-5 border-b border-[#DCEAF5] flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#42A5F5] font-semibold">
                    Additive Manufacturing &amp; Product Fabrication
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#123B5D] tabular-nums">01</div>
                </div>
                <div className="w-10 h-10 rounded-lg border border-[#DCEAF5] bg-white flex items-center justify-center shrink-0">
                  <Printer className="w-5 h-5 text-[#42A5F5]" />
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-bold text-[#123B5D]">
                    3D Printing &amp; Rapid Prototyping
                  </h2>
                  <p className="text-sm text-[#263746] leading-relaxed">
                    {PRINTING_3D_DESCRIPTION}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#DCEAF5]">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#123B5D]">
                    Service Capabilities
                  </div>
                  <ul className="grid grid-cols-1 gap-1.5 text-xs text-[#263746]">
                    {PRINTING_3D_CAPABILITIES.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#42A5F5] shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#DCEAF5] bg-[#F0F8FF] px-3.5 py-2.5 space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#42A5F5]">
                    Supported File Formats
                  </div>
                  <div className="text-xs font-mono font-semibold text-[#123B5D]">
                    STL · OBJ · 3MF · STEP/STP · IGES/IGS
                  </div>
                </div>

                <details className="group border border-[#DCEAF5] rounded-lg bg-[#F0F8FF]/60">
                  <summary className="px-3.5 py-2.5 text-xs font-semibold text-[#123B5D] cursor-pointer flex items-center justify-between list-none">
                    <span>Customer Workflow (7 Steps)</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#42A5F5] group-open:rotate-180 transition-transform" />
                  </summary>
                  <ol className="px-3.5 pb-3 pt-1 space-y-1.5 text-xs text-[#263746] border-t border-[#DCEAF5]">
                    {PRINTING_3D_WORKFLOW.map((step, i) => (
                      <li key={step} className="flex items-start gap-2">
                        <span className="font-mono font-semibold text-[#42A5F5] tabular-nums">
                          {String(i + 1).padStart(2, '0')}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </details>
              </div>
            </div>

            <div className="px-6 pb-6 pt-2 flex flex-col gap-2">
              <a
                href="/3d-printing"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/3d-printing');
                }}
                className="w-full py-2.5 px-4 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>Explore 3D Printing</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/3d-printing#cad-upload')}
                  className="py-2 px-3 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Upload 3D File
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/3d-printing#custom-quote-enquiry')}
                  className="py-2 px-3 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Request Custom Quote
                </button>
              </div>
            </div>
          </article>

          {/* SERVICE 02: PROJECT DEVELOPMENT */}
          <article className="rounded-2xl border border-[#DCEAF5] bg-white hover:border-[#64B5F6] hover:shadow-md transition-all flex flex-col justify-between overflow-hidden shadow-sm">
            <div>
              <div className="bg-[#F0F8FF] text-[#123B5D] px-6 py-5 border-b border-[#DCEAF5] flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#42A5F5] font-semibold">
                    Engineering Research, Development &amp; Prototyping
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#123B5D] tabular-nums">02</div>
                </div>
                <div className="w-10 h-10 rounded-lg border border-[#DCEAF5] bg-white flex items-center justify-center shrink-0">
                  <Cpu className="w-5 h-5 text-[#42A5F5]" />
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-bold text-[#123B5D]">
                    Project Development
                  </h2>
                  <p className="text-sm text-[#263746] leading-relaxed">
                    {PROJECT_DEVELOPMENT_DESCRIPTION}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#DCEAF5]">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#123B5D]">
                    Project Capabilities
                  </div>
                  <div className="space-y-3">
                    {PROJECT_CAPABILITY_GROUPS.map((group) => (
                      <div key={group.title} className="space-y-1">
                        <div className="text-xs font-semibold text-[#123B5D]">{group.title}</div>
                        <ul className="space-y-1 text-xs text-[#263746]">
                          {group.items.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#42A5F5] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                <details className="group border border-[#DCEAF5] rounded-lg bg-[#F0F8FF]/60">
                  <summary className="px-3.5 py-2.5 text-xs font-semibold text-[#123B5D] cursor-pointer flex items-center justify-between list-none">
                    <span>Development Process (6 Steps)</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#42A5F5] group-open:rotate-180 transition-transform" />
                  </summary>
                  <ol className="px-3.5 pb-3 pt-1 space-y-1.5 text-xs text-[#263746] border-t border-[#DCEAF5]">
                    {PROJECT_DEVELOPMENT_PROCESS.map((p) => (
                      <li key={p.step} className="flex items-start gap-2">
                        <span className="font-mono font-semibold text-[#42A5F5] tabular-nums">
                          {p.step}.
                        </span>
                        <span>{p.title}</span>
                      </li>
                    ))}
                  </ol>
                </details>
              </div>
            </div>

            <div className="px-6 pb-6 pt-2 flex flex-col gap-2">
              <a
                href="/project-development"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/project-development');
                }}
                className="w-full py-2.5 px-4 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>Explore Project Development</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/register-project')}
                  className="py-2 px-3 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Register Your Project
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/project-development#consultation-form')}
                  className="py-2 px-3 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Request Consultation
                </button>
              </div>
            </div>
          </article>

          {/* SERVICE 03: DRONE REPAIR & DIAGNOSTICS SERVICE */}
          <article className="rounded-2xl border border-[#DCEAF5] bg-white hover:border-[#64B5F6] hover:shadow-md transition-all flex flex-col justify-between overflow-hidden md:col-span-2 lg:col-span-1 shadow-sm">
            <div>
              <div className="bg-[#F0F8FF] text-[#123B5D] px-6 py-5 border-b border-[#DCEAF5] flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#42A5F5] font-semibold">
                    UAV Maintenance, Repair &amp; Technical Support
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#123B5D] tabular-nums">03</div>
                </div>
                <div className="w-10 h-10 rounded-lg border border-[#DCEAF5] bg-white flex items-center justify-center shrink-0">
                  <Wrench className="w-5 h-5 text-[#42A5F5]" />
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-bold text-[#123B5D]">
                    Drone Repair &amp; Diagnostics Service
                  </h2>
                  <p className="text-sm text-[#263746] leading-relaxed">
                    {DRONE_REPAIR_DESCRIPTION}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#DCEAF5]">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#123B5D]">
                    Diagnostics &amp; Repair Coverage
                  </div>
                  <ul className="grid grid-cols-1 gap-1.5 text-xs text-[#263746]">
                    {DRONE_REPAIR_COVERAGE.map((cov) => (
                      <li key={cov} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#42A5F5] shrink-0 mt-0.5" />
                        <span>{cov}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <details className="group border border-[#DCEAF5] rounded-lg bg-[#F0F8FF]/60">
                  <summary className="px-3.5 py-2.5 text-xs font-semibold text-[#123B5D] cursor-pointer flex items-center justify-between list-none">
                    <span>Customer Service Workflow (8 Steps)</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#42A5F5] group-open:rotate-180 transition-transform" />
                  </summary>
                  <ol className="px-3.5 pb-3 pt-1 space-y-1.5 text-xs text-[#263746] border-t border-[#DCEAF5]">
                    {DRONE_REPAIR_WORKFLOW.map((w) => (
                      <li key={w.step} className="flex items-start gap-2">
                        <span className="font-mono font-semibold text-[#42A5F5] tabular-nums">
                          {w.step}.
                        </span>
                        <span>{w.title}</span>
                      </li>
                    ))}
                  </ol>
                </details>
              </div>
            </div>

            <div className="px-6 pb-6 pt-2 flex flex-col gap-2">
              <a
                href="/drone-repair"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/drone-repair');
                }}
                className="w-full py-2.5 px-4 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>Book Drone Repair</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/drone-repair#service-desk')}
                  className="py-2 px-3 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Contact Service Desk
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/drone-repair#repair-booking-form')}
                  className="py-2 px-3 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Request Technical Inspection
                </button>
              </div>
            </div>
          </article>

          {/* SERVICE 04: PCB FABRICATION & GERBER WORKBENCH */}
          <article className="rounded-2xl border border-[#DCEAF5] bg-white hover:border-[#64B5F6] hover:shadow-md transition-all flex flex-col justify-between overflow-hidden shadow-sm">
            <div>
              <div className="bg-[#F0F8FF] text-[#123B5D] px-6 py-5 border-b border-[#DCEAF5] flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#42A5F5] font-semibold">
                    RS-274X Gerber &amp; Make-in-India PCBA
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#123B5D] tabular-nums">04</div>
                </div>
                <div className="w-10 h-10 rounded-lg border border-[#DCEAF5] bg-white flex items-center justify-center shrink-0">
                  <CircuitBoard className="w-5 h-5 text-[#42A5F5]" />
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-bold text-[#123B5D]">
                    🔌 PCB Fabrication &amp; Gerber Workbench
                  </h2>
                  <p className="text-sm text-[#263746] leading-relaxed">
                    Upload Gerber ZIPs and Excellon drill files to inspect Top &amp; Bottom copper, solder mask, and silkscreen layers live, configure FR4 stackups, and request fabrication or PCBA assembly quotes.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#DCEAF5]">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#123B5D]">
                    Fabrication Capabilities
                  </div>
                  <ul className="grid grid-cols-1 gap-1.5 text-xs text-[#263746]">
                    {[
                      '2, 4 & 6 Layer FR4-TG135 / TG155 / TG175',
                      'Photorealistic & CAD Top/Bottom Gerber Preview',
                      'HASL, Lead-Free HASL & ENIG Gold Finishes',
                      'Green, White, Red, Blue & Black Solder Masks',
                      'Standard, Rush, Super Rush & Flash Lead Times',
                      'Optional BOM Upload & SMD/THT Assembly (PCBA)',
                    ].map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#42A5F5] shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#DCEAF5] bg-[#F0F8FF] px-3.5 py-2.5 space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#42A5F5]">
                    Supported File Formats
                  </div>
                  <div className="text-xs font-mono font-semibold text-[#123B5D]">
                    ZIP · GBR · GTL/GBL · DRL (Excellon) · BOM CSV/XLSX
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 pt-2 flex flex-col gap-2">
              <a
                href="/services/pcb-design"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/services/pcb-design');
                }}
                className="w-full py-2.5 px-4 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>Open PCB Fabrication Workbench</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </article>

          {/* SERVICE 05: LASER CUTTING & CNC DXF FABRICATION */}
          <article className="rounded-2xl border border-[#DCEAF5] bg-white hover:border-[#64B5F6] hover:shadow-md transition-all flex flex-col justify-between overflow-hidden shadow-sm md:col-span-2 lg:col-span-2">
            <div>
              <div className="bg-[#F0F8FF] text-[#123B5D] px-6 py-5 border-b border-[#DCEAF5] flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#42A5F5] font-semibold">
                    2D DXF Vector Cutting · 500 × 500 mm Sheet Bed
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#123B5D] tabular-nums">05</div>
                </div>
                <div className="w-10 h-10 rounded-lg border border-[#DCEAF5] bg-white flex items-center justify-center shrink-0">
                  <Scissors className="w-5 h-5 text-[#42A5F5]" />
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-bold text-[#123B5D]">
                    🔦 Laser Cutting &amp; CNC Sheet Fabrication
                  </h2>
                  <p className="text-sm text-[#263746] leading-relaxed">
                    Upload millimeter 2D DXF vector drawings to inspect cut paths on a 500 × 500 mm laser bed, check entity counts and bounding fit, choose sheet materials and acrylic colors, and submit instant fabrication quotes.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#DCEAF5]">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#123B5D]">
                      Sheet Materials &amp; Thicknesses
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#263746]">
                      {[
                        'Acrylic 2–5 mm (Clear, Mirror Gold, Black, White, Colors)',
                        'MDF Boards 2–5 mm for Enclosures & Mockups',
                        'ABS Sheets 2–5 mm for Functional Robotics Brackets',
                        'Mirror Acrylic, Polycarbonate & Textured Acrylic',
                      ].map((cap) => (
                        <li key={cap} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#42A5F5] shrink-0 mt-0.5" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-[#DCEAF5] bg-[#F0F8FF] p-4 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#42A5F5]">
                      Supported DXF Geometry
                    </div>
                    <div className="text-xs font-mono font-semibold text-[#123B5D]">
                      LINE · LWPOLYLINE · POLYLINE · CIRCLE · ARC · SPLINE · ELLIPSE
                    </div>
                    <p className="text-xs text-[#263746]">
                      Automatic cut-length measurement, 500 × 500 mm sheet boundary check, and instant GST-inclusive estimate.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 pt-2 flex flex-col sm:flex-row gap-2.5">
              <a
                href="/cnc-laser-fabrication-nagpur"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/cnc-laser-fabrication-nagpur');
                }}
                className="flex-1 py-2.5 px-4 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>Open Laser Cutting Workbench</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="py-2.5 px-4 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
              >
                Discuss Custom CNC Job
              </button>
            </div>
          </article>
        </div>

        {/* Corporate Execution Standards Strip */}
        <div className="rounded-2xl border border-[#DCEAF5] bg-[#F0F8FF] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              01 · Design &amp; CAD Verification
            </div>
            <h3 className="font-display font-bold text-[#123B5D]">Engineering Review Before Production</h3>
            <p className="text-xs text-[#263746] leading-relaxed">
              Every CAD upload, PCB stackup or system architecture undergoes tolerance, strength and feasibility checks prior to execution.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              02 · Transparent Milestone Billing
            </div>
            <h3 className="font-display font-bold text-[#123B5D]">Itemized Quotations &amp; GST Invoicing</h3>
            <p className="text-xs text-[#263746] leading-relaxed">
              Upfront slicing estimates for 3D prints, 50% + 50% project milestones and approved repair estimates managed cleanly in your account.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              03 · Nagpur Facility &amp; Field Dispatch
            </div>
            <h3 className="font-display font-bold text-[#123B5D]">Workshop Precision &amp; Field Support</h3>
            <p className="text-xs text-[#263746] leading-relaxed">
              Dedicated additive manufacturing bays, electronics R&amp;D bench and agricultural UAV diagnostics hub serving pan-India clients.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export const CustomEngineeringServicePage: React.FC = () => {
  const { dbUser, apiFetch, notify, navigate, setDynamicSeo } = usePlatform();
  const [consultForm, setConsultForm] = useState({
    name: dbUser?.fullName || '',
    email: dbUser?.email || '',
    mobile: dbUser?.mobile || '',
    domain: 'Academic Engineering Projects',
    organization: dbUser?.companyOrCollege || '',
    brief: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [ticketRef, setTicketRef] = useState('');

  const projectFaqs: FaqItem[] = [
    {
      q: 'What deliverables are included upon project completion?',
      a: 'Depending on your quotation scope, handovers include the tested physical hardware prototype, 3D CAD enclosures/parts, circuit schematics or PCB Gerbers, commented source code/firmware, wiring documentation and functional demonstration walkthrough.',
    },
    {
      q: 'Do you support both college final-year engineering teams and commercial startups?',
      a: 'Yes. We maintain dedicated tracks for BE/B.Tech/M.Tech academic demonstration models as well as proprietary hardware prototypes, IoT sensor nodes and automation rigs for startups and industrial R&D clients.',
    },
    {
      q: 'How long does custom project development typically take?',
      a: 'Standard academic or embedded proof-of-concept systems take 2 to 4 weeks depending on component availability. Multi-layer custom PCBs, CNC/3D enclosures and autonomous robotics platforms are scheduled in your formal quotation.',
    },
    {
      q: 'Can you sign an NDA for proprietary industrial prototypes?',
      a: 'Yes. Industrial clients and startups can request mutual NDA protection before uploading schematics or confidential product briefs during consultation.',
    },
  ];

  useEffect(() => {
    setDynamicSeo({
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Services', url: '/services' },
        { name: 'Project Development', url: '/project-development' },
      ],
      schemas: [
        buildServiceSchema({
          name: 'AI, IoT, Robotics & Engineering Project Development',
          serviceType: 'AI, ML, IoT, Robotics, Embedded Systems, Drone & Custom Product Development',
          description: PROJECT_DEVELOPMENT_DESCRIPTION,
          url: '/project-development',
        }),
        buildFaqSchema(projectFaqs),
      ],
    });
    return () => setDynamicSeo(null);
  }, [setDynamicSeo]);

  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ ticket: { ticketNumber: string } }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: consultForm.name,
          email: consultForm.email,
          mobile: consultForm.mobile,
          subject: `Project Consultation: ${consultForm.domain}${
            consultForm.organization ? ` (${consultForm.organization})` : ''
          }`,
          serviceCategory: 'Project Development',
          message: `Domain: ${consultForm.domain}\nInstitution/Company: ${
            consultForm.organization || 'Individual / Independent'
          }\n\nRequirement Brief:\n${consultForm.brief}`,
        }),
      });
      setTicketRef(res.ticket.ticketNumber);
      notify(`Consultation ticket ${res.ticket.ticketNumber} submitted.`, 'success');
    } catch (err: any) {
      notify(err?.message || 'Unable to submit consultation request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Corporate Header */}
      <section className="bg-gradient-to-br from-[#FFFFFF] via-[#F0F8FF] to-[#E3F2FD] text-[#123B5D] border-b border-[#DCEAF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#42A5F5] font-semibold">
              02 · Engineering Research, Development &amp; Prototyping
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="text-xs font-medium text-[#123B5D] hover:text-[#42A5F5] transition-colors whitespace-nowrap"
            >
              ← Back to All Services
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#123B5D]">
                Project Development
              </h1>
              <p className="text-base text-[#263746] leading-relaxed max-w-3xl">
                {PROJECT_DEVELOPMENT_DESCRIPTION}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/register-project')}
                  className="px-5 py-2.5 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <span>Register Your Project</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/project-development#consultation-form')}
                  className="px-5 py-2.5 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-sm font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Request Consultation
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/services/pcb-design')}
                  className="px-5 py-2.5 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-sm font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  PCB Design &amp; Gerber Enquiry
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#DCEAF5] bg-[#F0F8FF] shadow-sm">
                <img
                  src={ROBOTICS_PROJECT_IMG}
                  alt="AI, IoT, robotics and embedded engineering project development at NexusTekFusion Nagpur"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-14">
        {/* 4 Categorized Capability Groups */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              Technical Domains
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123B5D]">
              Engineering Capabilities Across Four Disciplines
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PROJECT_CAPABILITY_GROUPS.map((group) => (
              <div
                key={group.title}
                className="rounded-xl border border-[#DCEAF5] bg-white p-6 space-y-4 hover:border-[#64B5F6] transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-[#DCEAF5] pb-3">
                  <h3 className="font-display text-lg font-bold text-[#123B5D]">{group.title}</h3>
                  <span className="font-mono text-xs font-semibold text-[#42A5F5]">{group.code}</span>
                </div>
                <ul className="space-y-2 text-sm text-[#263746]">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#42A5F5] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 6-Step Development Process */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              Execution Methodology
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123B5D]">
              Six-Stage Development Workflow
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROJECT_DEVELOPMENT_PROCESS.map((stage) => (
              <div key={stage.step} className="rounded-xl border border-[#DCEAF5] bg-[#F0F8FF] p-5 space-y-2">
                <div className="font-mono text-xl font-bold text-[#42A5F5] tabular-nums">{stage.step}</div>
                <h3 className="font-display font-bold text-[#123B5D]">{stage.title}</h3>
                <p className="text-xs text-[#263746] leading-relaxed">{stage.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Quotation & Milestone Structure */}
        <section className="rounded-2xl border border-[#90CAF9] bg-gradient-to-br from-[#FFFFFF] via-[#F0F8FF] to-[#E3F2FD] p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm">
          <div className="lg:col-span-8 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              Quotation &amp; Milestone Pricing
            </div>
            <h2 className="font-display text-2xl font-bold text-[#123B5D]">
              Transparent 50% Advance + 50% Final Handover Structure
            </h2>
            <p className="text-sm text-[#263746] leading-relaxed">
              Every project is quoted based on verified bill-of-materials cost, custom PCB/CAD fabrication hours, firmware/software complexity and testing deliverables. Development starts upon 50% advance clearance with weekly status logs inside My Account; final handover and source code release occur upon 100% completion.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <button
              type="button"
              onClick={() => navigate('/register-project')}
              className="px-5 py-3 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
            >
              <span>Submit Full Project Intake</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/3d-printing')}
              className="px-5 py-2.5 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
            >
              Explore 3D Prototyping Workbench
            </button>
          </div>
        </section>

        {/* Direct Technical Consultation Enquiry Form */}
        <section id="consultation-form" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              Technical Advisory
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123B5D]">
              Request Project Consultation
            </h2>
            <p className="text-sm text-[#263746] leading-relaxed">
              Discuss component feasibility, academic project requirements, industrial automation scopes or embedded prototypes directly with our engineering desk.
            </p>
            <div className="rounded-xl border border-[#DCEAF5] bg-[#F0F8FF] p-5 space-y-3 text-xs text-[#263746]">
              <div className="font-semibold text-[#123B5D]">Included in Technical Consultation:</div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#42A5F5] shrink-0 mt-0.5" />
                <span>Architecture &amp; controller selection (ESP32, STM32, Raspberry Pi, Jetson, Pixhawk)</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#42A5F5] shrink-0 mt-0.5" />
                <span>Preliminary BOM cost range &amp; fabrication lead time</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#42A5F5] shrink-0 mt-0.5" />
                <span>Already have CAD, abstracts or synopsis PDFs? Use Full Project Registration instead.</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {ticketRef ? (
              <div className="rounded-xl border border-[#90CAF9] bg-[#F0F8FF] p-8 space-y-3">
                <div className="text-xs font-mono font-semibold text-[#42A5F5]">CONSULTATION LOGGED</div>
                <h3 className="font-display text-xl font-bold text-[#123B5D]">
                  Reference Number: {ticketRef}
                </h3>
                <p className="text-sm text-[#263746]">
                  Our engineering team has received your project consultation brief and will respond with feasibility notes and next steps.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/register-project')}
                    className="px-4 py-2 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                  >
                    Register Full Project Specifications
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketRef('')}
                    className="px-4 py-2 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                  >
                    Submit Another Query
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConsultSubmit} className="rounded-xl border border-[#DCEAF5] bg-white p-6 sm:p-8 space-y-4 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#263746] mb-1">Full Name *</label>
                    <input
                      required
                      value={consultForm.name}
                      onChange={(e) => setConsultForm({ ...consultForm, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#263746] mb-1">Email Address *</label>
                    <input
                      required
                      type="email"
                      value={consultForm.email}
                      onChange={(e) => setConsultForm({ ...consultForm, email: e.target.value })}
                      placeholder="name@example.com"
                      className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#263746] mb-1">Mobile Number *</label>
                    <input
                      required
                      value={consultForm.mobile}
                      onChange={(e) => setConsultForm({ ...consultForm, mobile: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#263746] mb-1">Project Domain</label>
                    <select
                      value={consultForm.domain}
                      onChange={(e) => setConsultForm({ ...consultForm, domain: e.target.value })}
                      className="w-full rounded-lg border border-[#DCEAF5] px-3.5 py-2.5 text-sm bg-white text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                    >
                      {PROJECT_CAPABILITY_GROUPS.map((g) => (
                        <option key={g.title} value={g.title}>
                          {g.title}
                        </option>
                      ))}
                      <option value="Industrial R&D Prototype">Industrial R&amp;D Prototype</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#263746] mb-1">Institution / Company Name</label>
                  <input
                    value={consultForm.organization}
                    onChange={(e) => setConsultForm({ ...consultForm, organization: e.target.value })}
                    placeholder="University, Startup, or Enterprise Name"
                    className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#263746] mb-1">Technical Requirement Brief *</label>
                  <textarea
                    required
                    rows={4}
                    value={consultForm.brief}
                    onChange={(e) => setConsultForm({ ...consultForm, brief: e.target.value })}
                    placeholder="Outline your project objective, required hardware/sensors, software or AI stack, and target deadline..."
                    className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 disabled:opacity-50 whitespace-nowrap transition-colors"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>{submitting ? 'Submitting Consultation...' : 'Submit Consultation Request'}</span>
                </button>
              </form>
            )}
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-5">
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">FAQ</div>
            <h2 className="font-display text-2xl font-bold text-[#123B5D]">Project Development Questions</h2>
          </div>
          <FaqAccordion items={projectFaqs} />
        </section>

        <ServiceContactActions
          serviceName="Project Development (AI, IoT, Robotics & Embedded)"
          quoteHref="/register-project"
          quoteLabel="Register Your Project"
        />

        <RelatedServicesSection currentId="project-development" />
      </div>
    </div>
  );
};

export const PcbServicePage: React.FC = () => {
  const { isSignedIn, dbUser, openAuthModal, apiFetch, notify, navigate, setDynamicSeo } = usePlatform();
  const [pcbConfig, setPcbConfig] = useState<PcbConfig>({
    layers: 2,
    traceWidthMil: '6/6',
    holeSizeMm: '0.30',
    highDrill: 'no',
    differentDesigns: 1,
    boardType: 'single',
    boardThicknessMm: '1.6',
    boardWidthMm: 100,
    boardHeightMm: 80,
    quantity: 5,
    maskColor: 'green',
    surfaceFinish: 'HASL',
    copperThickness: '1oz',
    materialGrade: 'FR4-TG135',
    leadTime: 'std',
    assemblyEnabled: false,
    assemblyQty: 5,
    assemblySide: 'top',
    smdComponents: 25,
    thComponents: 4,
  });
  const [gerberBundle, setGerberBundle] = useState<ExtractedGerberBundle | null>(null);
  const [gerberFile, setGerberFile] = useState<File | null>(null);
  const [bomFile, setBomFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    customerName: dbUser?.fullName || '',
    email: dbUser?.email || '',
    mobile: dbUser?.mobile || '',
    boardDimensionsMm: '100 x 80',
    layerCount: 2,
    boardQuantity: 5,
    assemblyRequired: false,
    surfaceFinish: 'HASL',
    specialInstructions: '',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState('');

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      boardDimensionsMm: `${pcbConfig.boardWidthMm} x ${pcbConfig.boardHeightMm}`,
      layerCount: pcbConfig.layers,
      boardQuantity: pcbConfig.quantity,
      assemblyRequired: pcbConfig.assemblyEnabled,
      surfaceFinish:
        pcbConfig.surfaceFinish === 'ENIG'
          ? 'ENIG Gold'
          : pcbConfig.surfaceFinish === 'Lead-Free HASL'
          ? 'HASL Lead-Free'
          : 'HASL',
    }));
  }, [
    pcbConfig.boardWidthMm,
    pcbConfig.boardHeightMm,
    pcbConfig.layers,
    pcbConfig.quantity,
    pcbConfig.assemblyEnabled,
    pcbConfig.surfaceFinish,
  ]);

  const handleGerberLoaded = (bundle: ExtractedGerberBundle | null, rawFile: File | null) => {
    setGerberBundle(bundle);
    setGerberFile(rawFile);
    if (rawFile) {
      setFiles((prev) => {
        const filtered = prev.filter((f) => f.name !== rawFile.name);
        return [rawFile, ...filtered];
      });
    }
  };

  const handleBomFileChange = (picked: File | null) => {
    setBomFile(picked);
    if (picked) {
      setFiles((prev) => {
        const filtered = prev.filter((f) => f.name !== picked.name);
        return [...filtered, picked];
      });
    }
  };

  const handleJumpToSubmit = (pricing: PcbPricing) => {
    const specSummary = [
      `Stackup: ${pcbConfig.layers}L ${pcbConfig.materialGrade}, ${pcbConfig.boardThicknessMm} mm, ${pcbConfig.copperThickness} Cu, Mask ${MASK_COLORS[pcbConfig.maskColor].name}`,
      `Track/Hole: ${pcbConfig.traceWidthMil} mil / ${pcbConfig.holeSizeMm} mm`,
      `Turnaround: ${pricing.leadBadge} (${pricing.leadLabel}, est. dispatch ${pricing.dispatchDateStr})`,
      `Estimated Quote (incl. GST): ₹${pricing.total.toLocaleString('en-IN')}`,
    ].join(' | ');
    setForm((prev) => ({
      ...prev,
      specialInstructions: prev.specialInstructions ? `${specSummary}\n${prev.specialInstructions}` : specSummary,
    }));
    const el = document.getElementById('pcb-quote-form');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    setDynamicSeo({
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Services', url: '/services' },
        { name: 'PCB Design & Fabrication', url: '/services/pcb-design' },
      ],
      schemas: [
        buildServiceSchema({
          name: 'PCB Design, Gerber Inspection, Fabrication & Assembly Services',
          serviceType: 'Electronics Hardware & PCB Fabrication',
          description:
            'Custom PCB layout, RS-274X Gerber & Excellon drill inspection, stackup engineering, BOM review and SMD/Through-Hole electronics assembly in Nagpur, India.',
          url: '/services/pcb-design',
        }),
      ],
    });
    return () => setDynamicSeo(null);
  }, [setDynamicSeo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      openAuthModal('login');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      const attachList = files.length > 0 ? files : [gerberFile, bomFile].filter(Boolean) as File[];
      attachList.forEach((f) => fd.append('attachments', f));

      const res = await apiFetch<{ enquiry: { enquiryNumber: string } }>('/api/pcb-enquiries', {
        method: 'POST',
        body: fd,
      });
      setSubmittedCode(res.enquiry.enquiryNumber);
      notify(`PCB enquiry ${res.enquiry.enquiryNumber} submitted for engineering quotation.`, 'success');
    } catch (err: any) {
      notify(err?.message || 'Failed to submit PCB enquiry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#FFFFFF] via-[#F0F8FF] to-[#E3F2FD] text-[#123B5D] border-b border-[#DCEAF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#42A5F5] font-semibold">
              Electronics &amp; Embedded Hardware · PCB Fabrication
            </div>
            <button
              type="button"
              onClick={() => navigate('/project-development')}
              className="text-xs font-medium text-[#42A5F5] hover:text-[#123B5D] transition-colors whitespace-nowrap"
            >
              ← Back to Project Development
            </button>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#123B5D] max-w-4xl">
            Custom PCB Design, Gerber Inspection &amp; Assembly
          </h1>
          <p className="text-[#263746] text-sm sm:text-base leading-relaxed max-w-3xl">
            Inspect RS-274X Gerber archives and Excellon drill files directly in your browser, configure stackup specs and lead times, and submit your BOM for engineering review and quotation.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <ManufacturingModeBar activeMode="pcb" />

        <PcbWorkbench
          config={pcbConfig}
          onChangeConfig={setPcbConfig}
          gerberBundle={gerberBundle}
          onGerberLoaded={handleGerberLoaded}
          bomFile={bomFile}
          onBomFileChange={handleBomFileChange}
          onJumpToSubmit={handleJumpToSubmit}
        />

        {submittedCode ? (
          <div id="pcb-quote-form" className="rounded-xl border border-[#90CAF9] bg-[#F0F8FF] p-8 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#123B5D]">
              PCB Enquiry Submitted — {submittedCode}
            </h2>
            <p className="text-sm text-[#263746]">
              Our engineers are reviewing your files and specifications. Once quoted, you can pay directly from your Account Dashboard.
            </p>
            <button
              onClick={() => navigate('/my-account')}
              className="px-4 py-2 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
            >
              View in My Account
            </button>
          </div>
        ) : (
          <form id="pcb-quote-form" onSubmit={handleSubmit} className="rounded-xl border border-[#DCEAF5] bg-white p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="border-b border-[#DCEAF5] pb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-[#123B5D]">Request PCB Quotation</h2>
                <p className="text-xs text-[#263746]/70">Upload Gerber (.zip/.gbr), schematics (.pdf), or BOM (.csv/.xlsx)</p>
              </div>
              {!isSignedIn && (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="px-4 py-2 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Sign In via Email OTP
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                required
                placeholder="Full Name *"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
              />
              <input
                required
                type="email"
                placeholder="Email Address *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
              />
              <input
                required
                placeholder="Mobile Number *"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#263746] mb-1">Board Dimensions (mm) *</label>
                <input
                  required
                  placeholder="e.g. 100 x 80"
                  value={form.boardDimensionsMm}
                  onChange={(e) => setForm({ ...form, boardDimensionsMm: e.target.value })}
                  className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm font-mono text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#263746] mb-1">Layer Count</label>
                <select
                  value={form.layerCount}
                  onChange={(e) => setForm({ ...form, layerCount: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#DCEAF5] px-3.5 py-2.5 text-sm bg-white text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                >
                  {[1, 2, 4, 6, 8].map((l) => (
                    <option key={l} value={l}>{l} Layers</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#263746] mb-1">Board Quantity</label>
                <input
                  type="number"
                  min={1}
                  value={form.boardQuantity}
                  onChange={(e) => setForm({ ...form, boardQuantity: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm font-mono text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#263746] mb-1">Surface Finish</label>
                <select
                  value={form.surfaceFinish}
                  onChange={(e) => setForm({ ...form, surfaceFinish: e.target.value })}
                  className="w-full rounded-lg border border-[#DCEAF5] px-3.5 py-2.5 text-sm bg-white text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                >
                  <option value="HASL Lead-Free">HASL Lead-Free</option>
                  <option value="ENIG Gold">ENIG Gold</option>
                  <option value="OSP">OSP</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-[#263746]">
              <input
                type="checkbox"
                checked={form.assemblyRequired}
                onChange={(e) => setForm({ ...form, assemblyRequired: e.target.checked })}
                className="rounded border-[#DCEAF5] accent-[#64B5F6]"
              />
              Include SMD / Through-Hole Component Assembly (PCBA)
            </label>

            <div>
              <label className="block text-xs font-medium text-[#263746] mb-1">
                Upload Gerber / Schematics / BOM / Diagrams
              </label>
              <label className="flex items-center justify-center gap-2 border border-dashed border-[#90CAF9] bg-[#F0F8FF]/50 rounded-lg p-5 cursor-pointer hover:bg-[#F0F8FF] text-sm text-[#263746] transition-colors">
                <Upload className="w-4 h-4 text-[#42A5F5]" />
                <span>{files.length > 0 ? `${files.length} file(s) selected` : 'Select files (.zip, .gbr, .pdf, .csv, .xlsx)'}</span>
                <input
                  type="file"
                  multiple
                  accept=".zip,.rar,.gbr,.gerber,.pdf,.csv,.xlsx,.png,.jpg,.jpeg"
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              rows={4}
              placeholder="Special instructions, impedance requirements, copper weight, or design scope..."
              value={form.specialInstructions}
              onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })}
              className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
            />

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg disabled:opacity-50 whitespace-nowrap transition-colors"
            >
              {submitting ? 'Submitting...' : isSignedIn ? 'Submit PCB Quotation Request' : 'Sign In & Submit Request'}
            </button>
          </form>
        )}

        <ServiceContactActions
          serviceName="PCB Fabrication & PCBA Assembly"
          quoteHref="#pcb-quote-form"
          quoteLabel="Submit PCB Quote"
        />

        <RelatedServicesSection currentId="pcb-fabrication" />
      </div>
    </div>
  );
};

export const DroneRepairServicePage: React.FC = () => {
  const { isSignedIn, dbUser, openAuthModal, apiFetch, notify, navigate, setDynamicSeo } = usePlatform();
  const [form, setForm] = useState({
    serviceMode: 'service_centre' as 'service_centre' | 'field_visit',
    customerName: dbUser?.fullName || '',
    mobile: dbUser?.mobile || '',
    email: dbUser?.email || '',
    address: '',
    city: '',
    district: '',
    pinCode: '',
    droneBrandModel: '',
    droneType: 'Agriculture',
    problemDescription: '',
    preferredDate: '',
    preferredTime: 'Morning (10 AM - 1 PM)',
    additionalInfo: '',
  });
  const [photos, setPhotos] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');

  // Quick Service Desk Enquiry state (works without file upload)
  const [deskForm, setDeskForm] = useState({
    name: dbUser?.fullName || '',
    email: dbUser?.email || '',
    mobile: dbUser?.mobile || '',
    message: '',
  });
  const [deskBusy, setDeskBusy] = useState(false);
  const [deskTicket, setDeskTicket] = useState('');

  const droneRepairFaqs: FaqItem[] = [
    {
      q: 'Do you repair agricultural drones from other manufacturers alongside KRASHIVANTRI platforms?',
      a: 'Yes. Our workshop services multirotor agricultural spraying platforms, survey/mapping UAVs and custom commercial airframes across carbon boom structural rebuilds, ESC/motor swaps, flight controller tuning, RTK GPS and spray pumps.',
    },
    {
      q: 'When is a Mobile Field Engineer Visit recommended versus Nagpur Service Centre drop-off?',
      a: 'Calibration issues, spray pump maintenance, telemetry linking and minor boom or motor swaps can often be resolved via Mobile Field Engineer visit. Severe crash rebuilds, full frame alignment and harness overhauls are best completed at our Nagpur Service Centre bench.',
    },
    {
      q: 'How are spare parts and repair charges approved?',
      a: 'Following pre-repair technical inspection, our team posts an itemized estimate to your My Account dashboard. No component replacement or repair billing proceeds until you review and approve the quotation.',
    },
    {
      q: 'Do repaired aircraft undergo test flights prior to return?',
      a: 'Yes. Every serviced UAV undergoes bench motor balance verification, radio failsafe testing, PID/IMU/compass calibration and controlled hover & load testing before handover.',
    },
  ];

  useEffect(() => {
    setDynamicSeo({
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Services', url: '/services' },
        { name: 'Drone Repair & Diagnostics', url: '/drone-repair' },
      ],
      schemas: [
        buildServiceSchema({
          name: 'Drone Repair, Maintenance & Diagnostics in Nagpur',
          serviceType: 'Drone Hardware Diagnostics, Flight Controller Troubleshooting & Agricultural Drone Servicing',
          description: DRONE_REPAIR_DESCRIPTION,
          url: '/drone-repair',
        }),
        buildFaqSchema(droneRepairFaqs),
      ],
    });
    return () => setDynamicSeo(null);
  }, [setDynamicSeo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      openAuthModal('login');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      photos.forEach((f) => fd.append('photos', f));
      if (video) fd.append('video', video);

      const res = await apiFetch<{ booking: { referenceNumber: string } }>('/api/drone-repairs', {
        method: 'POST',
        body: fd,
      });
      setSubmittedRef(res.booking.referenceNumber);
      notify(`Drone repair booking ${res.booking.referenceNumber} logged.`, 'success');
    } catch (err: any) {
      notify(err?.message || 'Failed to submit drone repair booking.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeskBusy(true);
    try {
      const res = await apiFetch<{ ticket: { ticketNumber: string } }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: deskForm.name,
          email: deskForm.email,
          mobile: deskForm.mobile,
          subject: 'UAV Service Desk Technical Enquiry',
          serviceCategory: 'Drone Repair & Diagnostics',
          message: deskForm.message,
        }),
      });
      setDeskTicket(res.ticket.ticketNumber);
      notify(`Service desk enquiry ${res.ticket.ticketNumber} submitted.`, 'success');
    } catch (err: any) {
      notify(err?.message || 'Unable to submit service desk enquiry.', 'error');
    } finally {
      setDeskBusy(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Corporate Header — Zero Images */}
      <section className="bg-gradient-to-br from-[#FFFFFF] via-[#F0F8FF] to-[#E3F2FD] text-[#123B5D] border-b border-[#DCEAF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#42A5F5] font-semibold">
              03 · UAV Maintenance, Repair &amp; Technical Support
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="text-xs font-medium text-[#42A5F5] hover:text-[#123B5D] transition-colors whitespace-nowrap"
            >
              ← Back to All Services
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#123B5D]">
                Drone Repair &amp; Diagnostics Service
              </h1>
              <p className="text-base text-[#263746] leading-relaxed max-w-3xl">
                {DRONE_REPAIR_DESCRIPTION}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/drone-repair#repair-booking-form')}
                  className="px-5 py-2.5 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <span>Book Drone Repair</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/drone-repair#service-desk')}
                  className="px-5 py-2.5 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-sm font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Contact Service Desk
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/drone-repair#repair-booking-form')}
                  className="px-5 py-2.5 border border-[#DCEAF5] bg-white text-[#263746] hover:bg-[#F0F8FF] text-sm font-semibold rounded-lg whitespace-nowrap transition-colors"
                >
                  Request Technical Inspection
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#DCEAF5] bg-[#F0F8FF] shadow-sm">
                <img
                  src={DRONE_REPAIR_WORKSHOP_IMG}
                  alt="Agricultural and commercial drone repair, flight controller diagnostics and motor calibration in Nagpur"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-14">
        {/* 14-Item Diagnostics & Repair Coverage */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              Workshop &amp; Field Scope
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123B5D]">
              Complete UAV Maintenance &amp; Diagnostics Coverage
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {DRONE_REPAIR_COVERAGE.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 rounded-xl border border-[#DCEAF5] bg-[#F0F8FF] px-4 py-3 text-sm font-medium text-[#123B5D]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#42A5F5] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 8-Step Customer Service Workflow */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              Service Protocol
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123B5D]">
              Eight-Step Inspection, Repair &amp; Verification Workflow
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DRONE_REPAIR_WORKFLOW.map((step) => (
              <div key={step.step} className="rounded-xl border border-[#DCEAF5] bg-white p-5 space-y-2 shadow-sm">
                <div className="font-mono text-lg font-bold text-[#42A5F5] tabular-nums">{step.step}</div>
                <h3 className="font-display text-sm font-bold text-[#123B5D]">{step.title}</h3>
                <p className="text-xs text-[#263746] leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Inspection & Repair Quotation Info */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-2xl border border-[#DCEAF5] bg-[#F0F8FF] p-6 sm:p-8">
          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold text-[#42A5F5]">PRE-REPAIR INSPECTION</div>
            <h3 className="font-display font-bold text-[#123B5D]">Bench or On-Site Triage</h3>
            <p className="text-xs text-[#263746] leading-relaxed">
              Standard workshop diagnostics check propulsion, ESC synchronization, flight controller IMU/compass health, wiring continuity and pump load prior to repair approval.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold text-[#42A5F5]">ITEMIZED REPAIR ESTIMATE</div>
            <h3 className="font-display font-bold text-[#123B5D]">Transparent Spares &amp; Labour</h3>
            <p className="text-xs text-[#263746] leading-relaxed">
              No unplanned replacements. Our engineers issue a clear component + labour quotation in My Account so you approve charges before work begins.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold text-[#42A5F5]">POST-REPAIR VERIFICATION</div>
            <h3 className="font-display font-bold text-[#123B5D]">Hover &amp; Load Sign-Off</h3>
            <p className="text-xs text-[#263746] leading-relaxed">
              Every agricultural or commercial UAV undergoes PID tuning verification, telemetry range test and loaded hover stabilization before release.
            </p>
          </div>
        </section>

        {/* Booking Form (#repair-booking-form) */}
        <section id="repair-booking-form" className="space-y-4">
          {submittedRef ? (
            <div className="rounded-xl border border-[#90CAF9] bg-[#F0F8FF] p-8 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#123B5D]">
                Repair Booking Confirmed — {submittedRef}
              </h2>
              <p className="text-sm text-[#263746]">
                Your UAV diagnostics booking has been queued for our Nagpur engineering team. Track technician assignment and quotes from your account.
              </p>
              <button
                onClick={() => navigate('/my-account')}
                className="px-4 py-2 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
              >
                View Repair Status in My Account
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="rounded-xl border border-[#DCEAF5] bg-white p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="border-b border-[#DCEAF5] pb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#123B5D]">
                    Book Drone Repair or Technical Inspection
                  </h2>
                  <p className="text-xs text-[#263746]/70">
                    Upload clear photos/video of structural damage, wiring faults or flight controller errors
                  </p>
                </div>
                {!isSignedIn && (
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="px-4 py-2 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                  >
                    Sign In via Email OTP
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  ['service_centre', 'Nagpur Service Centre Drop-off / Courier', 'Send or bring UAV to our Ganjipeth, Nagpur workshop'],
                  ['field_visit', 'Mobile Field Engineer Visit', 'Request engineer dispatch for farm or commercial fleet UAVs'],
                ].map(([mode, title, desc]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setForm({ ...form, serviceMode: mode as 'service_centre' | 'field_visit' })}
                    className={`text-left rounded-xl border p-4 transition-colors ${
                      form.serviceMode === mode ? 'border-[#64B5F6] bg-[#F0F8FF]' : 'border-[#DCEAF5] bg-white hover:bg-[#F0F8FF]/50'
                    }`}
                  >
                    <div className="font-semibold text-sm text-[#123B5D]">{title}</div>
                    <div className="text-xs text-[#263746]/80 mt-0.5">{desc}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  required
                  placeholder="Customer Name *"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
                <input
                  required
                  placeholder="Mobile Number *"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <input
                  required
                  placeholder="Drone Brand / Model *"
                  value={form.droneBrandModel}
                  onChange={(e) => setForm({ ...form, droneBrandModel: e.target.value })}
                  className="sm:col-span-2 rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
                <select
                  value={form.droneType}
                  onChange={(e) => setForm({ ...form, droneType: e.target.value })}
                  className="rounded-lg border border-[#DCEAF5] px-3.5 py-2.5 text-sm bg-white text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                >
                  <option value="Agriculture">Agricultural Spraying Drone</option>
                  <option value="Survey / Mapping">Mapping / Survey UAV</option>
                  <option value="FPV / Custom">Custom / FPV Multirotor</option>
                  <option value="Industrial">Industrial Inspection UAV</option>
                </select>
                <input
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                  className="rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm font-mono text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <input
                  placeholder="Address / Farm Location"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="sm:col-span-2 rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
                <input
                  placeholder="City / District"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value, district: e.target.value })}
                  className="rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
                <input
                  placeholder="PIN Code"
                  value={form.pinCode}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                  className="rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm font-mono text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
              </div>

              <textarea
                required
                rows={4}
                placeholder="Describe fault symptoms, crash damage, carbon boom cracks, flight controller errors, pump/nozzle or ESC issues *"
                value={form.problemDescription}
                onChange={(e) => setForm({ ...form, problemDescription: e.target.value })}
                className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3.5 py-2.5 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex items-center justify-center gap-2 border border-dashed border-[#90CAF9] bg-[#F0F8FF]/50 rounded-lg p-4 cursor-pointer hover:bg-[#F0F8FF] text-xs text-[#263746] transition-colors">
                  <Upload className="w-4 h-4 text-[#42A5F5]" />
                  <span>{photos.length > 0 ? `${photos.length} photo(s) selected` : 'Upload Damage Photos (max 5)'}</span>
                  <input
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.webp"
                    onChange={(e) => setPhotos(Array.from(e.target.files || []))}
                    className="hidden"
                  />
                </label>
                <label className="flex items-center justify-center gap-2 border border-dashed border-[#90CAF9] bg-[#F0F8FF]/50 rounded-lg p-4 cursor-pointer hover:bg-[#F0F8FF] text-xs text-[#263746] transition-colors">
                  <Upload className="w-4 h-4 text-[#42A5F5]" />
                  <span>{video ? video.name : 'Upload Diagnostic Video (optional)'}</span>
                  <input
                    type="file"
                    accept=".mp4,.mov"
                    onChange={(e) => setVideo(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-sm font-semibold rounded-lg disabled:opacity-50 whitespace-nowrap transition-colors"
              >
                {submitting ? 'Submitting Booking...' : isSignedIn ? 'Submit Drone Repair Request' : 'Sign In & Submit Request'}
              </button>
            </form>
          )}
        </section>

        {/* Service Desk Direct Contact (#service-desk) */}
        <section id="service-desk" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-xl border border-[#DCEAF5] bg-[#F0F8FF] p-6 space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">
              Nagpur Service Centre Desk
            </div>
            <h2 className="font-display text-xl font-bold text-[#123B5D]">
              Direct UAV Technical Desk
            </h2>
            <div className="space-y-3 text-sm text-[#263746]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#42A5F5] shrink-0 mt-1" />
                <div>
                  <div className="font-semibold text-[#123B5D]">Workshop Address</div>
                  <div className="text-xs text-[#263746]/80">
                    NexusTekFusion Private Limited, Ganjipeth, Nagpur, Maharashtra — 440018
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#42A5F5] shrink-0 mt-1" />
                <div>
                  <div className="font-semibold text-[#123B5D]">Diagnostics Hours</div>
                  <div className="text-xs text-[#263746]/80">Monday – Saturday · 10:00 AM to 6:30 PM IST</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#42A5F5] shrink-0 mt-1" />
                <div>
                  <div className="font-semibold text-[#123B5D]">Fleet &amp; Field Dispatch</div>
                  <div className="text-xs text-[#263746]/80">
                    Supporting Vidarbha &amp; pan-Maharashtra agricultural drone operators with mobile field technician visits.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {deskTicket ? (
              <div className="rounded-xl border border-[#90CAF9] bg-[#F0F8FF] p-6 space-y-2">
                <div className="text-xs font-mono font-semibold text-[#42A5F5]">SERVICE DESK TICKET OPENED</div>
                <div className="font-display text-lg font-bold text-[#123B5D]">Reference: {deskTicket}</div>
                <p className="text-xs text-[#263746]">
                  Our Nagpur UAV support desk has logged your query and will reach out promptly.
                </p>
                <button
                  type="button"
                  onClick={() => setDeskTicket('')}
                  className="px-4 py-2 border border-[#90CAF9] bg-white hover:bg-[#F0F8FF] text-[#123B5D] text-xs font-semibold rounded-lg transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleDeskSubmit} className="rounded-xl border border-[#DCEAF5] bg-white p-6 space-y-4 shadow-sm">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#123B5D]">Contact Service Desk</h3>
                  <p className="text-xs text-[#263746]/70">Need quick spare availability or diagnostics guidance before booking?</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Full Name *"
                    value={deskForm.name}
                    onChange={(e) => setDeskForm({ ...deskForm, name: e.target.value })}
                    className="rounded-lg border border-[#DCEAF5] bg-white px-3 py-2 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address *"
                    value={deskForm.email}
                    onChange={(e) => setDeskForm({ ...deskForm, email: e.target.value })}
                    className="rounded-lg border border-[#DCEAF5] bg-white px-3 py-2 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                  />
                  <input
                    required
                    placeholder="Mobile Number *"
                    value={deskForm.mobile}
                    onChange={(e) => setDeskForm({ ...deskForm, mobile: e.target.value })}
                    className="rounded-lg border border-[#DCEAF5] bg-white px-3 py-2 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="Ask about component stock, calibration scheduling, or fleet AMC support..."
                  value={deskForm.message}
                  onChange={(e) => setDeskForm({ ...deskForm, message: e.target.value })}
                  className="w-full rounded-lg border border-[#DCEAF5] bg-white px-3 py-2 text-sm text-[#263746] focus:outline-none focus:border-[#64B5F6]"
                />
                <button
                  type="submit"
                  disabled={deskBusy}
                  className="px-5 py-2.5 bg-[#64B5F6] hover:bg-[#42A5F5] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2 disabled:opacity-50 whitespace-nowrap transition-colors"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" />
                  <span>{deskBusy ? 'Sending...' : 'Send to Service Desk'}</span>
                </button>
              </form>
            )}
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-5">
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase tracking-wider text-[#42A5F5] font-semibold">FAQ</div>
            <h2 className="font-display text-2xl font-bold text-[#123B5D]">Drone Repair &amp; Diagnostics Questions</h2>
          </div>
          <FaqAccordion items={droneRepairFaqs} />
        </section>

        <ServiceContactActions
          serviceName="Drone Repair & Diagnostics Service"
          quoteHref="#repair-booking-form"
          quoteLabel="Book Drone Repair"
        />

        <RelatedServicesSection currentId="drone-repair" />
      </div>
    </div>
  );
};

import type {
  AboutUsCmsContent,
  ContactFooterCmsContent,
  ProjectGalleryCmsContent,
  SeoRouteEntry,
  ServiceCatalogItem,
  ServicesCmsContent,
  StoreCmsContent,
  TeamMemberProfile,
  WebsiteBannerItem,
  WebsiteCmsSectionsBundle,
} from '../types/platform.ts';

export const CMS_MEDIA_CATEGORIES = [
  'Company Branding',
  'Team Photographs',
  'Founder Profile',
  'Agricultural Drones',
  'KRASHIVANTRI Products',
  'Engineering Projects',
  'Robotics',
  'Manufacturing',
  'Services',
  'Banners',
  'Promotional Videos',
  'Company Events',
] as const;

export const NEUTRAL_AVATAR_URLS = [
  '/assets/avatars/neutral-avatar-1.svg',
  '/assets/avatars/neutral-avatar-2.svg',
  '/assets/avatars/neutral-avatar-3.svg',
  '/assets/avatars/neutral-avatar-4.svg',
] as const;

export function pickNeutralAvatar(seedText: string | number = 0): string {
  const s = String(seedText || 'ntf');
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  }
  return NEUTRAL_AVATAR_URLS[hash % NEUTRAL_AVATAR_URLS.length];
}

export const DEFAULT_ABOUT_US_CMS: AboutUsCmsContent = {
  heroKicker: 'NEXUSTEKFUSION PRIVATE LIMITED · EST. 2026 · NAGPUR, INDIA',
  heroTitle: 'Engineering Indigenous Agricultural Drones & Applied Intelligence.',
  heroDescription:
    'Transforming Ideas into Reality — Engineering the Future with Intelligence. Headquartered in Nagpur, Maharashtra, NexusTekFusion Private Limited is building India’s agricultural UAV hardware, robotics, embedded electronics, and precision spraying ecosystem.',
  heroImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
  heroVideoUrl: '',
  heroCapabilities: [
    {
      num: '01',
      title: 'KRASHIVANTRI UAVs',
      detail: 'Indigenous agricultural drone airframes, propulsion integration, and precision crop spraying architecture.',
    },
    {
      num: '02',
      title: 'Robotics & AI Systems',
      detail: 'Applied artificial intelligence, computer vision, IoT telemetry, and industrial automation platforms.',
    },
    {
      num: '03',
      title: 'Hardware & R&D Lab',
      detail: 'Single/double-layer PCB engineering, 3D rapid prototyping, drone diagnostics, and custom R&D execution.',
    },
  ],
  overviewTitle: 'Building Dependable Indigenous Engineering from Nagpur for India',
  overviewSubtitle: 'Corporate Profile & Strategic Mission',
  overviewParagraphs: [
    'NexusTekFusion Private Limited is an engineering, technology development, agricultural drone manufacturing, and innovation company headquartered in Nagpur, Maharashtra, India (CIN: U30305ME2026PTC474052).',
    'Founded in 2026 by Sahil Prakash Bhagat, the company unites indigenous agricultural UAV manufacturing, KRASHIVANTRI precision spraying technology, Drone-as-a-Service (DaaS) digital platforms, verified electronics hardware supply, and bespoke R&D engineering.',
    'From field-serviceable carbon-fiber agricultural airframes and brushless propulsion spares to milestone-backed academic, institutional, and industrial prototyping, our Nagpur engineering facility serves farmers, certified pilots, universities, startups, and industrial clients nationwide.',
  ],
  historyTitle: 'From Applied R&D Lab to Indigenous UAV Manufacturer',
  historyDescription:
    'Established in 2026 in Nagpur, Maharashtra, NexusTekFusion evolved from hands-on robotics, embedded electronics, and flight-control prototyping into a full-stack engineering enterprise powering KRASHIVANTRI agricultural drones, pan-India Drone-as-a-Service (DaaS) software ecosystems, and industrial hardware commerce.',
  visionTitle: 'Long-Term Corporate Vision',
  visionDescription:
    'To become India’s trusted agricultural drone manufacturing and multi-disciplinary engineering company—bridging aerospace hardware, intelligent software, and dependable local field support across every major agricultural and industrial corridor.',
  missionTitle: 'Strategic Mission Pillars',
  missionPoints: [
    'Design and manufacture indigenous agricultural spraying drones engineered for Indian climate and field durability.',
    'Expand Drone-as-a-Service (DaaS) missions connecting verified farmers with DGCA-certified drone pilots transparently.',
    'Deliver industrial-grade UAV components, embedded electronics, 3D printing, and custom engineering prototypes with rigorous quality control.',
    'Empower students, startups, researchers, and enterprises with structured end-to-end R&D execution.',
  ],
  verticalsSectionTitle: 'Integrated Engineering & Product Verticals',
  verticals: [
    {
      num: '01',
      title: 'KRASHIVANTRI Agricultural Drone Manufacturing',
      description:
        'Modular multi-rotor agricultural UAV systems engineered in Nagpur for high-uptime crop spraying, variable-rate payload deployment, and rapid in-field servicing.',
      imageUrl: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
      groupLabel: 'Flagship UAV Platforms',
      items: ['KRASHIVANTRI X Modular Agricultural UAV', 'KRASHIVANTRI X PRO Commercial Fleet Platform', 'Carbon-Fiber Airframes & Propulsion Integration', 'Field Telemetry & Precision Nozzle Control'],
      highlightNote: 'Indigenous manufacturing backed by Nagpur spares & diagnostic support.',
    },
    {
      num: '02',
      title: 'Agricultural Drone-as-a-Service (DaaS) & Portals',
      description:
        'Digital mission dispatch connecting Indian farmers and FPOs with certified drone pilots through verified farm polygon mapping, telemetry tracking, and instant digital escrow.',
      imageUrl: '/src/assets/images/service_agri_drone_1794981061744.jpg',
      groupLabel: 'Digital Ecosystem',
      items: ['KRASHIVANTRI Farmer Portal & Boundary Mapping', 'Drone Pilot Live GPS & Mission Execution Console', 'Geofenced Spraying Verification & Evidence Logs', 'Transparent Per-Acre Commercial Settlement'],
    },
    {
      num: '03',
      title: 'Drone & Electronics Hardware Store',
      description:
        'Curated direct-dispatch store providing genuine agricultural drone motors, FOC ESCs, dual-IMU flight controllers, smart LiPo batteries, spraying pumps, and embedded electronics.',
      imageUrl: '/src/assets/images/service_pcb_electronics_1794981062614.jpg',
      groupLabel: 'Hardware Distribution',
      items: ['High-Thrust Brushless UAV Propulsion', 'STM32/H743 Flight Avionics & RTK GPS', 'Industrial Connectors & BMS Power Boards', 'Additive PA12-CF & TPU UAV Mounts'],
    },
    {
      num: '04',
      title: 'Custom Engineering R&D, Repair & Rapid Prototyping',
      description:
        'Dedicated engineering division supporting students, researchers, startups, and industrial organizations with custom UAV/robotics prototyping and precision drone diagnostics.',
      imageUrl: '/src/assets/images/service_drone_repair_1794987205295.jpg',
      groupLabel: 'Technical Services',
      items: ['Drone Repair, Calibration & Flight Diagnostics', 'AI/ML, IoT, Embedded & Robotics Project Execution', 'FDM/SLA Rapid 3D Printing & CAD Modelling', 'Single & Double Layer PCB Design & Prototyping'],
    },
  ],
  techSectionTitle: 'Core Engineering & Technology Capabilities',
  techCapabilities: [
    { title: 'Agricultural UAV Engineering', desc: 'Structural airframe design, heavy-lift propulsion tuning, autonomous waypoints, and spraying payload integration.' },
    { title: 'Embedded Systems & PCB Design', desc: 'STM32/ESP32 firmware, CAN/RS485 telemetry buses, power distribution, and single/double-layer PCB layout.' },
    { title: 'Robotics & Industrial Automation', desc: 'Autonomous UGVs, ROS2 sensor fusion, PLC interfacing, and bespoke mechatronic actuator assemblies.' },
    { title: 'AI, Computer Vision & Cloud IoT', desc: 'Edge inference pipelines, agricultural analytics, real-time fleet telemetry dashboards, and mobile applications.' },
    { title: '3D Printing & Rapid Prototyping', desc: 'Functional PA12-CF carbon-nylon brackets, TPU vibration isolators, PETG housings, and SLA 8K engineering parts.' },
    { title: 'Diagnostics & Field Reliability', desc: 'Full thrust bench verification, ESC firmware calibration, ultrasonic cleaning, and pre-dispatch QA protocols.' },
  ],
  daasTitle: 'Nationwide Drone-as-a-Service (DaaS) Vision',
  daasDescription:
    'Bridging agricultural drone manufacturing with scalable rural service delivery across Maharashtra and India through connected farmer and pilot workflows.',
  daasHighlights: [
    'GPS polygon farm boundary mapping with verified acreage calculation',
    'DGCA-aligned pilot verification, drone UIN linkage & mission geofencing',
    'Live mission telemetry, photo/video spray evidence & automated settlement',
    'Centralized Nagpur fleet diagnostics, spare parts dispatch & pilot onboarding',
  ],
  daasImageUrl: '/src/assets/images/krashivantri_x_pro_1795013371537.jpg',
  krashiShowcaseTitle: 'KRASHIVANTRI Indigenous UAV Lineup',
  krashiShowcaseSubtitle: 'Two purpose-built agricultural drone architectures engineered for Indian field endurance.',
  leadershipTitle: 'Executive Leadership',
  leadershipSubtitle: 'Driven by engineering discipline, indigenous manufacturing, and scalable agritech innovation.',
  teamSectionTitle: 'Engineering & Innovation Team',
  teamSectionSubtitle: 'Multi-disciplinary engineers, UAV specialists, and software architects advancing NexusTekFusion.',
  coreValuesTitle: 'Corporate Engineering Values',
  coreValues: [
    { title: 'Engineering Integrity', desc: 'Every airframe, circuit board, and software module is validated against real operational loads before delivery.' },
    { title: 'Indigenous Self-Reliance', desc: 'Designed, assembled, tested, and supported in India to cut downtime and foreign dependency for Indian operators.' },
    { title: 'Field-First Practicality', desc: 'Modular construction and accessible spare parts keep agricultural drones flying during peak spraying windows.' },
    { title: 'Transparent Execution', desc: 'Milestone-backed project workflows, honest quotations, and traceable service records across every engagement.' },
  ],
  companyMediaGallery: [
    {
      id: 'gal-1',
      title: 'KRASHIVANTRI Precision Spraying Field Trial',
      caption: 'Indigenous agricultural multi-rotor airframe undergoing stability and spray dispersion calibration.',
      mediaType: 'image',
      url: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
    },
    {
      id: 'gal-2',
      title: 'Commercial Agricultural UAV Manufacturing',
      caption: 'KRASHIVANTRI X PRO carbon-composite propulsion architecture and spraying manifold assembly.',
      mediaType: 'image',
      url: '/src/assets/images/krashivantri_x_pro_1795013371537.jpg',
    },
    {
      id: 'gal-3',
      title: 'Avionics, Diagnostics & Rapid Prototyping Lab',
      caption: 'Flight controller bench calibration, ESC testing, and additive manufacturing at our Nagpur facility.',
      mediaType: 'image',
      url: '/src/assets/images/service_drone_repair_1794987205295.jpg',
    },
  ],
  ctaHeading: 'Partner with NexusTekFusion for UAV Fleet Deployment or Custom Engineering',
  ctaBody:
    'Connect with our Nagpur headquarters for KRASHIVANTRI demonstrations, enterprise DaaS collaborations, genuine drone components, or custom engineering R&D projects.',
  ctaPrimaryLabel: 'Contact Our Team',
  ctaPrimaryLink: '/contact',
  ctaSecondaryLabel: 'Explore KRASHIVANTRI',
  ctaSecondaryLink: '/krashivantri',
};

export const DEFAULT_SERVICES_CMS_ITEMS: ServiceCatalogItem[] = [
  {
    slug: '3d-printing',
    title: '3D Printing & Rapid Prototyping',
    shortDesc:
      'Transform your digital designs into physical products with professional 3D printing, rapid prototyping, custom component manufacturing, product development, and precision fabrication services.',
    fullDesc:
      'Transform your digital designs into physical products with professional 3D printing, rapid prototyping, custom component manufacturing, product development, and precision fabrication services.',
    visible: true,
    imageUrl: '/src/assets/images/service_3d_printing_1794981063445.jpg',
    videoUrl: '',
    benefits: [
      'FDM 3D Printing',
      'Resin (SLA) 3D Printing',
      'CAD Modelling & Product Prototyping',
      'Custom 3D-Printed Components',
      'CNC & Laser Engraving Support',
    ],
    capabilities: [
      'FDM 3D Printing',
      'SLA Resin 3D Printing',
      'CAD Modelling & Design',
      'Custom 3D-Printed Components',
      'Product Prototyping',
      'CNC & Laser Engraving Support',
    ],
    ctaLabel: 'Explore 3D Printing',
    ctaLink: '/3d-printing',
  },
  {
    slug: 'pcb-fabrication',
    title: '🔌 PCB Fabrication & Gerber Workbench',
    shortDesc:
      'Upload RS-274X Gerber & Excellon drill ZIP archives for Top/Bottom photorealistic inspection, 2/4/6-layer FR4 quoting, solder mask options, and SMD/THT assembly.',
    fullDesc:
      'Inspect RS-274X Gerber files and Excellon drill layers directly in your browser, configure 2/4/6-layer FR4 stackup tolerances, surface finishes (HASL, Lead-free HASL, ENIG), solder mask colors, and PCBA assembly.',
    visible: true,
    imageUrl: '/src/assets/images/service_pcb_single_double_1794987204677.jpg',
    videoUrl: '',
    benefits: [
      'RS-274X Gerber & Excellon Drill Browser Preview',
      '2 / 4 / 6 Layer FR4-TG135 to TG175 Stackups',
      'HASL, Lead-Free HASL & ENIG Finishes',
      'Green, White, Red, Blue & Black Solder Masks',
      'Optional BOM & SMD/THT PCBA Assembly',
    ],
    capabilities: [
      'RS-274X Gerber & Excellon Drill Inspection',
      'Single, Double & 4/6-Layer PCB Fabrication',
      '6 mil Standard & 4 mil Precision Routing',
      'Stackup PDF & PNG Inspection Export',
      'BOM & Placement PCBA Assembly',
    ],
    ctaLabel: 'Open PCB Fabrication',
    ctaLink: '/services/pcb-design',
  },
  {
    slug: 'laser-cutting',
    title: '🔦 Laser Cutting & CNC DXF Fabrication',
    shortDesc:
      'Upload 2D DXF drawings for 500×500 mm laser bed preview, kerf path calculation, and instant sheet quotes in Acrylic, MDF, ABS, and Polycarbonate.',
    fullDesc:
      'Upload millimeter DXF vector files with LINE, LWPOLYLINE, POLYLINE, CIRCLE, ARC, SPLINE, and ELLIPSE entities to inspect sheet fit on a 500×500 mm cutting bed and generate instant fabrication quotes.',
    visible: true,
    imageUrl: '/src/assets/images/service_pcb_electronics_1794981062614.jpg',
    videoUrl: '',
    benefits: [
      '2D DXF Upload & 500×500 mm Sheet Preview',
      'Cast Acrylic (2–5 mm) with Clear & Mirror Finishes',
      'MDF Boards (2–5 mm) & ABS Structural Sheets',
      'Polycarbonate (2–3 mm) & Textured Acrylic',
      'Instant Cut-Length Pricing & Production Quotes',
    ],
    capabilities: [
      'DXF Vector Entity Parsing & Kerf Measurement',
      '500×500 mm Sheet Bed Nesting Verification',
      'Acrylic, MDF, ABS & Polycarbonate Cutting',
      'Drone Mounting Plates & Instrument Enclosures',
    ],
    ctaLabel: 'Open Laser Cutting',
    ctaLink: '/cnc-laser-fabrication-nagpur',
  },
  {
    slug: 'custom-engineering-projects',
    title: 'Project Development',
    shortDesc:
      'End-to-end engineering project development covering AI & Machine Learning, IoT development, robotics & automation, embedded systems, drone development, and custom product engineering.',
    fullDesc:
      'End-to-end engineering project development covering AI & Machine Learning, IoT development, robotics & automation, embedded systems, drone development, engineering student projects, hardware & software integration, and custom product development.',
    visible: true,
    imageUrl: '/src/assets/images/service_robotics_automation_1794981063545.jpg',
    videoUrl: '',
    benefits: [
      'AI & Machine Learning Systems',
      'IoT Development & Cloud Telemetry',
      'Robotics, Automation & Drone R&D',
      'Embedded Systems & PCB Design',
      'Engineering Student & Custom Product Projects',
    ],
    capabilities: [
      'AI & Machine Learning',
      'IoT Development',
      'Robotics & Automation',
      'Embedded Systems',
      'Drone Development',
      'Engineering Student Projects',
      'Hardware & Software Integration',
      'Custom Product Development',
    ],
    ctaLabel: 'Explore Project Development',
    ctaLink: '/project-development',
    secondaryCtaLabel: 'Register Your Project',
    secondaryCtaLink: '/register-project',
  },
  {
    slug: 'drone-repair',
    title: 'Drone Repair & Diagnostics Service',
    shortDesc:
      'Complete drone hardware diagnostics, flight controller troubleshooting, motor & ESC replacement, battery inspection, firmware configuration, preventive maintenance, and agricultural drone servicing.',
    fullDesc:
      'Our Nagpur UAV service center and mobile field diagnostics engineers handle structural airframe rebuilds, motor & ESC swaps, flight controller troubleshooting and PID/IMU calibration, battery & power inspection, firmware configuration, and agricultural drone servicing.',
    visible: true,
    imageUrl: '/src/assets/images/service_drone_repair_1794987205295.jpg',
    videoUrl: '',
    benefits: [
      'Drone Hardware Diagnostics & Field Support',
      'Flight Controller Troubleshooting & Firmware Config',
      'Motor, ESC, Battery & Power System Inspection',
      'Preventive Maintenance & Agricultural Drone Servicing',
    ],
    capabilities: [
      'Agricultural Spraying Drones (10L–30L)',
      'Survey & Mapping Multirotors',
      'Custom R&D & Academic UAV Airframes',
      'Spray Pump & Nozzle Flow Diagnostics',
    ],
    ctaLabel: 'Book Drone Repair',
    ctaLink: '/drone-repair',
    secondaryCtaLabel: 'Contact Service Desk',
    secondaryCtaLink: '/contact',
  },
];

export const DEFAULT_SERVICES_CMS: ServicesCmsContent = {
  heroKicker: 'NEXUSTEKFUSION ENGINEERING SERVICES',
  heroTitle: '3D Printing, PCB Fabrication, Laser Cutting & Engineering',
  heroDescription:
    'Focused, accountable technical execution for agricultural UAV maintenance, rapid 3D printing, RS-274X PCB fabrication, DXF laser cutting, and custom engineering prototyping.',
  bannerImageUrl: '',
  bannerVideoUrl: '',
  services: DEFAULT_SERVICES_CMS_ITEMS,
};

export const DEFAULT_PROJECT_GALLERY_CMS: ProjectGalleryCmsContent = {
  heroKicker: 'APPLIED R&D & CASE STUDIES',
  heroTitle: 'Engineering R&D & Custom Project Gallery',
  heroDescription:
    'Explore indigenous agricultural UAV systems, autonomous robotics platforms, embedded electronics, and rapid additive prototypes engineered at NexusTekFusion Private Limited.',
  bannerImageUrl: '/src/assets/images/service_robotics_automation_1794981063545.jpg',
  featuredVideoUrl: '',
  categories: [
    {
      id: 'cat-uav',
      name: 'Agricultural & Custom UAVs',
      description: 'Indigenous multi-rotor airframes, spraying manifolds, RTK navigation, and telemetry links.',
      imageUrl: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
    },
    {
      id: 'cat-robotics',
      name: 'Robotics & Automation',
      description: 'ROS2 autonomous rovers, LiDAR SLAM platforms, and mechatronic actuators.',
      imageUrl: '/src/assets/images/service_robotics_automation_1794981063545.jpg',
    },
    {
      id: 'cat-embedded',
      name: 'Embedded Electronics & PCB',
      description: 'Single/double-layer power boards, STM32/ESP32 nodes, and industrial sensor interfaces.',
      imageUrl: '/src/assets/images/service_pcb_single_double_1794987204677.jpg',
    },
    {
      id: 'cat-3dp',
      name: '3D Printing & Rapid Prototypes',
      description: 'PA12-CF gearboxes, TPU vibration isolators, and custom functional enclosures.',
      imageUrl: '/src/assets/images/service_3d_printing_1794981063445.jpg',
    },
  ],
};

export const DEFAULT_STORE_CMS: StoreCmsContent = {
  promoBannerEnabled: true,
  promoBannerKicker: 'DIRECT-DISPATCH HARDWARE STORE',
  promoBannerTitle: 'Agricultural Drone Parts, Avionics & Precision Engineering Spares',
  promoBannerSubtitle:
    'Genuine propulsion motors, FOC ESCs, STM32 flight controllers, spraying pumps, GPS modules, and PA12-CF 3D printed UAV hardware dispatched from Nagpur.',
  promoBannerImageUrl: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
  promoBannerVideoUrl: '',
  promoBannerCtaLabel: 'Explore KRASHIVANTRI Fleet',
  promoBannerCtaLink: '/krashivantri',
  categoryDescriptions: {
    'agricultural-drones': 'Complete indigenous agricultural spraying UAV platforms engineered for field endurance.',
    'agricultural-drone-parts': 'Carbon landing skids, folding arm clamps, tanks, and modular maintenance spares.',
    'drone-motors-propulsion': 'High-thrust brushless agricultural motors and carbon folding propeller pairs.',
    'escs-flight-controllers': 'Dual-IMU autopilot stacks, heavy-duty FOC ESCs, and CAN telemetry avionics.',
    'spraying-pumps-nozzles': 'High-pressure brushless diaphragm spraying pumps, flat-fan nozzles, and flowmeters.',
    '3d-printed-products': 'Ready-to-ship PA12-CF gearboxes, TPU GPS mounts, and additive engineering parts.',
  },
};

export const DEFAULT_CONTACT_FOOTER_CMS: ContactFooterCmsContent = {
  contactHeroKicker: 'NAGPUR HEADQUARTERS & ENGINEERING DESK',
  contactHeroTitle: 'Contact & Engineering Support Desk',
  contactHeroSubtitle:
    'Reach NexusTekFusion Private Limited for KRASHIVANTRI drone demonstrations, DaaS partnerships, custom engineering projects, store orders, or service centre support.',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=NIT+Sankul+New+Cotton+Market+Ganjipeth+Nagpur+440018',
  supportHeadline: 'Direct Engineering Support',
  supportDescription:
    'Submit technical enquiries, request KRASHIVANTRI fleet demonstrations, or ask about existing project quotes and hardware dispatches.',
  footerDescription:
    'Transforming Ideas into Reality — Engineering the Future with Intelligence. Agricultural drone manufacturing, KRASHIVANTRI UAV platforms, electronics hardware store, and custom R&D engineering from Nagpur, Maharashtra.',
  newsletterTitle: 'Engineering Dispatch & KRASHIVANTRI Updates',
  newsletterDescription:
    'Receive product releases, agricultural drone manufacturing news, and engineering case studies from Nagpur.',
  copyrightText: '© 2026 NEXUSTEKFUSION PRIVATE LIMITED · CIN: U30305ME2026PTC474052 · Nagpur, Maharashtra, India',
};

export const DEFAULT_SEO_ROUTES: SeoRouteEntry[] = [
  {
    route: '/',
    label: 'Homepage',
    title: 'NexusTekFusion | Engineering, 3D Printing & Drone Services in Nagpur',
    description:
      'NexusTekFusion Private Limited offers 3D printing, rapid prototyping, PCB design, CNC/laser fabrication, robotics, IoT, and agricultural drone solutions in Nagpur, Maharashtra.',
    keywords: 'NexusTekFusion, NexusTekFusion Private Limited, KRASHIVANTRI, 3D printing Nagpur, rapid prototyping Nagpur, PCB fabrication, laser cutting DXF Nagpur, drone repair Nagpur',
    ogImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
    socialDescription: 'Transforming Ideas into Reality — 3D printing, rapid prototyping, PCB electronics, laser cutting, robotics, and KRASHIVANTRI agricultural drones from Nagpur, India.',
    canonicalUrl: 'https://nexustekfusion.in/',
    robots: 'index, follow',
  },
  {
    route: '/about-us',
    label: 'About NexusTekFusion',
    title: 'About NexusTekFusion Private Limited | Engineering & Agricultural Drone Innovator in Nagpur',
    description:
      'Founded in 2026 in Nagpur by Sahil Prakash Bhagat (CIN: U30305ME2026PTC474052), NexusTekFusion builds KRASHIVANTRI agricultural drones, rapid prototyping, PCB electronics, and robotics systems.',
    keywords: 'About NexusTekFusion, Sahil Prakash Bhagat, U30305ME2026PTC474052, Nagpur engineering company',
    ogImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
    socialDescription: 'Corporate profile, founder leadership, and indigenous engineering mission of NexusTekFusion Private Limited.',
    canonicalUrl: 'https://nexustekfusion.in/about-us',
    robots: 'index, follow',
  },
  {
    route: '/krashivantri',
    label: 'KRASHIVANTRI Agricultural Drone Ecosystem',
    title: 'Agricultural Drone Services & Precision Farming | KRASHIVANTRI',
    description:
      'KRASHIVANTRI by NexusTekFusion: agricultural drone spraying, crop monitoring, precision farming, AI crop disease detection, smart farming IoT, Drone-as-a-Service (DaaS), and farmer-pilot portals.',
    keywords: 'KRASHIVANTRI, agricultural drone services, precision farming India, KRASHIVANTRI X, KRASHIVANTRI X PRO, DaaS portal India',
    ogImageUrl: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
    socialDescription: 'Smart Agriculture. Precision Spraying. Explore indigenous KRASHIVANTRI UAV platforms, AI precision farming, and DaaS portals.',
    canonicalUrl: 'https://nexustekfusion.in/krashivantri',
    robots: 'index, follow',
  },
  {
    route: '/krashivantri-x',
    label: 'KRASHIVANTRI X',
    title: 'KRASHIVANTRI X Agricultural Drone — ₹4,50,000 | NexusTekFusion',
    description:
      'Smart Agriculture. Precision Spraying. Buy or enquire for KRASHIVANTRI X agricultural spraying drone by NexusTekFusion Private Limited.',
    keywords: 'KRASHIVANTRI X, agricultural spraying drone, NexusTekFusion drone price',
    ogImageUrl: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
    socialDescription: 'KRASHIVANTRI X — Smart Agriculture. Precision Spraying. ₹4,50,000.',
    canonicalUrl: 'https://nexustekfusion.in/krashivantri-x',
    robots: 'index, follow',
  },
  {
    route: '/krashivantri-x-pro',
    label: 'KRASHIVANTRI X PRO',
    title: 'KRASHIVANTRI X PRO Agricultural Drone — ₹5,60,000 | NexusTekFusion',
    description:
      'Advanced Intelligence. Precision Agriculture. Buy or enquire for KRASHIVANTRI X PRO agricultural drone by NexusTekFusion Private Limited.',
    keywords: 'KRASHIVANTRI X PRO, commercial agriculture drone, NexusTekFusion',
    ogImageUrl: '/src/assets/images/krashivantri_x_pro_1795013371537.jpg',
    socialDescription: 'KRASHIVANTRI X PRO — Advanced Intelligence. Precision Agriculture. ₹5,60,000.',
    canonicalUrl: 'https://nexustekfusion.in/krashivantri-x-pro',
    robots: 'index, follow',
  },
  {
    route: '/krashivantri/compare',
    label: 'KRASHIVANTRI Comparison',
    title: 'Compare KRASHIVANTRI X vs KRASHIVANTRI X PRO | NexusTekFusion',
    description: 'Side-by-side comparison of KRASHIVANTRI X and KRASHIVANTRI X PRO agricultural drones.',
    keywords: 'compare KRASHIVANTRI X KRASHIVANTRI X PRO',
    ogImageUrl: '/src/assets/images/krashivantri_x_pro_1795013371537.jpg',
    socialDescription: 'Compare KRASHIVANTRI X and KRASHIVANTRI X PRO pricing and briefing specifications.',
    canonicalUrl: 'https://nexustekfusion.in/krashivantri/compare',
    robots: 'index, follow',
  },
  {
    route: '/krashivantri/enquiry',
    label: 'KRASHIVANTRI Enquiry',
    title: 'Enquire for KRASHIVANTRI Agricultural Drones | NexusTekFusion',
    description: 'Submit an official product enquiry or fleet briefing request for KRASHIVANTRI X and KRASHIVANTRI X PRO.',
    keywords: 'KRASHIVANTRI enquiry, buy agricultural drone India',
    ogImageUrl: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
    socialDescription: 'Submit a KRASHIVANTRI agricultural drone enquiry directly to NexusTekFusion.',
    canonicalUrl: 'https://nexustekfusion.in/krashivantri/enquiry',
    robots: 'index, follow',
  },
  {
    route: '/services',
    label: 'Our Services Overview',
    title: 'Our Services — Drones, Hardware Store, 3D Printing, Projects & Repair | NexusTekFusion',
    description:
      'KRASHIVANTRI agricultural drones, hardware & components store, 3D printing & rapid prototyping, AI/IoT/robotics project development, and drone repair & diagnostics in Nagpur, India.',
    keywords: '3D printing Nagpur, drone repair Nagpur, UAV diagnostics, custom engineering projects, hardware store',
    ogImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
    socialDescription: 'Precision 3D printing, custom R&D project execution, hardware store, and certified UAV diagnostics.',
    canonicalUrl: 'https://nexustekfusion.in/services',
    robots: 'index, follow',
  },
  {
    route: '/3d-printing',
    label: '3D Printing & Rapid Prototyping',
    title: '3D Printing & Rapid Prototyping Services in Nagpur',
    description:
      'Professional FDM & resin 3D printing, custom 3D-printed components, CAD modelling, product prototyping, CNC machining, and laser engraving by NexusTekFusion in Nagpur.',
    keywords: '3D printing services in Nagpur, FDM SLA 3D printing, CAD modelling, rapid prototyping, CNC machining, laser engraving',
    ogImageUrl: '/src/assets/images/service_3d_printing_1794981063445.jpg',
    socialDescription: 'Upload CAD models and receive instant 3D printing volume and cost calculation in Nagpur.',
    canonicalUrl: 'https://nexustekfusion.in/3d-printing',
    robots: 'index, follow',
  },
  {
    route: '/services/3d-printing',
    label: '3D Printing (Alias)',
    title: '3D Printing & Rapid Prototyping Services in Nagpur',
    description:
      'Professional FDM & resin 3D printing, custom 3D-printed components, CAD modelling, product prototyping, CNC machining, and laser engraving by NexusTekFusion in Nagpur.',
    keywords: '3D printing services in Nagpur, FDM SLA 3D printing India, STL online quote, rapid prototyping',
    ogImageUrl: '/src/assets/images/service_3d_printing_1794981063445.jpg',
    socialDescription: 'Upload CAD models and receive instant 3D printing volume and cost calculation.',
    canonicalUrl: 'https://nexustekfusion.in/3d-printing',
    robots: 'index, follow',
  },
  {
    route: '/project-development',
    label: 'Project Development',
    title: 'AI, IoT, Robotics & Engineering Project Development',
    description:
      'End-to-end AI & Machine Learning, IoT development, robotics & automation, embedded systems, drone development, engineering student projects, and custom product development by NexusTekFusion.',
    keywords: 'AI IoT robotics project development, embedded systems Nagpur, engineering student projects, custom product development',
    ogImageUrl: '/src/assets/images/service_robotics_automation_1794981063545.jpg',
    socialDescription: 'Milestone-backed AI, IoT, robotics, embedded systems, and custom product development.',
    canonicalUrl: 'https://nexustekfusion.in/project-development',
    robots: 'index, follow',
  },
  {
    route: '/services/custom-engineering',
    label: 'Project Development (Alias)',
    title: 'AI, IoT, Robotics & Engineering Project Development',
    description:
      'End-to-end AI & Machine Learning, IoT development, robotics & automation, embedded systems, drone development, engineering student projects, and custom product development by NexusTekFusion.',
    keywords: 'custom engineering project development, final year engineering projects, hardware prototyping Nagpur',
    ogImageUrl: '/src/assets/images/service_robotics_automation_1794981063545.jpg',
    socialDescription: 'Milestone-backed custom engineering R&D, embedded systems, and prototyping.',
    canonicalUrl: 'https://nexustekfusion.in/project-development',
    robots: 'index, follow',
  },
  {
    route: '/drone-repair',
    label: 'Drone Repair & Diagnostics',
    title: 'Drone Repair, Maintenance & Diagnostics in Nagpur',
    description:
      'Complete agricultural and commercial drone hardware diagnostics, flight controller troubleshooting, motor & ESC replacement, battery inspection, firmware configuration, and preventive maintenance in Nagpur.',
    keywords: 'drone repair in Nagpur, drone maintenance Nagpur, agricultural drone servicing, UAV diagnostics center India',
    ogImageUrl: '/src/assets/images/service_drone_repair_1794987205295.jpg',
    socialDescription: 'Authorized agricultural and commercial drone diagnostics, troubleshooting, and calibration in Nagpur.',
    canonicalUrl: 'https://nexustekfusion.in/drone-repair',
    robots: 'index, follow',
  },
  {
    route: '/services/drone-repair',
    label: 'Drone Repair (Alias)',
    title: 'Drone Repair, Maintenance & Diagnostics in Nagpur',
    description:
      'Complete agricultural and commercial drone hardware diagnostics, flight controller troubleshooting, motor & ESC replacement, battery inspection, firmware configuration, and preventive maintenance in Nagpur.',
    keywords: 'drone repair Nagpur, agricultural drone servicing, UAV diagnostics center India',
    ogImageUrl: '/src/assets/images/service_drone_repair_1794987205295.jpg',
    socialDescription: 'Authorized agricultural and commercial drone diagnostics and calibration.',
    canonicalUrl: 'https://nexustekfusion.in/drone-repair',
    robots: 'index, follow',
  },
  {
    route: '/services/pcb-design',
    label: 'PCB Design & Fabrication',
    title: 'Single & Double-Layer PCB Design & Gerber Quoting | NexusTekFusion',
    description:
      'Upload Gerber files and BOM for single-layer and double-layer PCB fabrication, DFM inspection, and custom electronics assembly.',
    keywords: 'PCB fabrication Nagpur, Gerber online quote, single double layer PCB India',
    ogImageUrl: '/src/assets/images/service_pcb_single_double_1794987204677.jpg',
    socialDescription: 'Single & double-layer PCB fabrication and Gerber file engineering review.',
    canonicalUrl: 'https://nexustekfusion.in/services/pcb-design',
    robots: 'index, follow',
  },
  {
    route: '/hardware-store',
    label: 'Hardware, Drones & Components Store',
    title: 'Drone Parts, Robotics & Electronics Components | NexusTekFusion',
    description:
      'Shop agricultural drones, drone motors & propellers, flight controllers, ESCs, robotics components, sensors, embedded systems, and drone spare parts from NexusTekFusion.',
    keywords: 'drone parts store India, robotics components, flight controllers, ESCs, agricultural drone spare parts, NexusTekFusion',
    ogImageUrl: '/src/assets/images/krashivantri_x_pro_1795013371537.jpg',
    socialDescription: 'Genuine agricultural drone components, robotics hardware, and electronics dispatched pan-India from Nagpur.',
    canonicalUrl: 'https://nexustekfusion.in/hardware-store',
    robots: 'index, follow',
  },
  {
    route: '/store',
    label: 'Engineering Store (/store)',
    title: 'Drone Parts, Robotics & Electronics Components | NexusTekFusion',
    description:
      'Shop agricultural drones, drone motors & propellers, flight controllers, ESCs, robotics components, sensors, embedded systems, and drone spare parts from NexusTekFusion.',
    keywords: 'drone parts store India, agricultural drone motors, flight controller, spraying nozzles, ESCs',
    ogImageUrl: '/src/assets/images/krashivantri_x_pro_1795013371537.jpg',
    socialDescription: 'Genuine agricultural drone components, avionics, and engineering hardware dispatched pan-India from Nagpur.',
    canonicalUrl: 'https://nexustekfusion.in/hardware-store',
    robots: 'index, follow',
  },
  {
    route: '/shop',
    label: 'Hardware Store (/shop)',
    title: 'Drone Parts, Robotics & Electronics Components | NexusTekFusion',
    description:
      'Shop agricultural drones, drone motors & propellers, flight controllers, ESCs, robotics components, sensors, embedded systems, and drone spare parts from NexusTekFusion.',
    keywords: 'drone parts store India, agricultural drone components, brushless motors, flight controllers',
    ogImageUrl: '/src/assets/images/krashivantri_x_pro_1795013371537.jpg',
    socialDescription: 'Genuine agricultural drone components, avionics, and engineering hardware dispatched pan-India from Nagpur.',
    canonicalUrl: 'https://nexustekfusion.in/hardware-store',
    robots: 'index, follow',
  },
  {
    route: '/store/3d-printed-products',
    label: '3D Printed Products Store',
    title: '3D Printed UAV & Mechanical Products Store | NexusTekFusion',
    description: 'Ready-to-ship PA12-CF, PETG, and TPU 3D printed drone mounts, gearboxes, and engineering hardware.',
    keywords: '3D printed drone parts, PA12-CF UAV mounts, additive hardware store',
    ogImageUrl: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
    socialDescription: 'Ready-to-dispatch industrial 3D printed UAV and robotics components.',
    canonicalUrl: 'https://nexustekfusion.in/store/3d-printed-products',
    robots: 'index, follow',
  },
  {
    route: '/projects',
    label: 'Project Gallery',
    title: 'Engineering R&D Showcase & Project Gallery | NexusTekFusion',
    description:
      'View deployed KRASHIVANTRI UAV architectures, autonomous ROS2 rovers, embedded hardware, and custom R&D engineering case studies.',
    keywords: 'engineering R&D gallery, robotics projects, UAV case studies, NexusTekFusion portfolio',
    ogImageUrl: '/src/assets/images/service_robotics_automation_1794981063545.jpg',
    socialDescription: 'Applied UAV, robotics, and embedded electronics projects engineered by NexusTekFusion.',
    canonicalUrl: 'https://nexustekfusion.in/projects',
    robots: 'index, follow',
  },
  {
    route: '/register-project',
    label: 'Register Project',
    title: 'Register Your Custom Engineering Project | NexusTekFusion Portal',
    description:
      'Submit your custom hardware, software, AI/ML, IoT, robotics, drone, or PCB project specification for technical evaluation and quotation.',
    keywords: 'register engineering project, custom prototype quote, final year engineering project India',
    ogImageUrl: '/src/assets/images/hero_nexustek_engineering_1794981062404.jpg',
    socialDescription: 'Register your engineering project for milestone-backed technical review and prototype delivery.',
    canonicalUrl: 'https://nexustekfusion.in/register-project',
    robots: 'index, follow',
  },
  {
    route: '/b2b',
    label: 'B2B Procurement',
    title: 'B2B, FPO & Institutional Bulk Procurement Portal | NexusTekFusion',
    description:
      'Volume quotations and institutional procurement for agricultural drone fleets, spare parts, 3D printed batches, and custom R&D labs.',
    keywords: 'B2B drone procurement, institutional robotics lab equipment, FPO drone fleet',
    ogImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
    socialDescription: 'Volume pricing and institutional hardware procurement for FPOs, colleges, and enterprises.',
    canonicalUrl: 'https://nexustekfusion.in/b2b',
    robots: 'index, follow',
  },
  {
    route: '/blogs',
    label: 'Engineering Journal',
    title: 'Engineering Journal — Agricultural Drones, 3D Printing & Robotics | NexusTekFusion',
    description:
      'Technical articles covering Agricultural Drone Technology, 3D Printing & Manufacturing, Engineering & Robotics, and Drone Maintenance.',
    keywords: 'agricultural drone blog, 3D printing articles, robotics engineering India, drone maintenance guide',
    ogImageUrl: '/src/assets/images/service_agri_drone_1794981061744.jpg',
    socialDescription: 'In-depth engineering articles from NexusTekFusion Nagpur.',
    canonicalUrl: 'https://nexustekfusion.in/blogs',
    robots: 'index, follow',
  },
  {
    route: '/nagpur',
    label: 'Nagpur Engineering & UAV Hub',
    title: 'Agricultural Drones, 3D Printing & Engineering Services in Nagpur | NexusTekFusion',
    description:
      'Visit NexusTekFusion Private Limited in Ganjipeth, Nagpur for KRASHIVANTRI agricultural drones, drone repair workshop, 3D printing, and engineering project development.',
    keywords: 'drone company in Nagpur, agricultural drone Nagpur, 3D printing Nagpur, drone repair Nagpur',
    ogImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
    socialDescription: 'NexusTekFusion Private Limited Nagpur headquarters — Agricultural UAV manufacturing, 3D printing, and R&D services.',
    canonicalUrl: 'https://nexustekfusion.in/nagpur',
    robots: 'index, follow',
  },
  {
    route: '/maharashtra',
    label: 'Maharashtra UAV & Engineering Coverage',
    title: 'Agricultural Drone Manufacturer & Engineering Partner Across Maharashtra | NexusTekFusion',
    description:
      'Serving Nagpur, Vidarbha, Amravati, Wardha, Pune, Nashik, and pan-Maharashtra with KRASHIVANTRI spraying drones, field UAV service, and custom engineering.',
    keywords: 'agricultural drone Maharashtra, Vidarbha crop spraying drone, drone manufacturer Maharashtra',
    ogImageUrl: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
    socialDescription: 'Indigenous agricultural drones, rapid prototyping, and hardware dispatch across Maharashtra.',
    canonicalUrl: 'https://nexustekfusion.in/maharashtra',
    robots: 'index, follow',
  },
  {
    route: '/contact',
    label: 'Contact Us',
    title: 'Contact NexusTekFusion Private Limited — Nagpur Headquarters',
    description:
      'Get in touch with NexusTekFusion Private Limited at Ganjipeth, Nagpur for KRASHIVANTRI enquiries, drone repair, hardware orders, and R&D projects.',
    keywords: 'contact NexusTekFusion, Nagpur drone manufacturer address, engineering support',
    ogImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
    socialDescription: 'Reach our Nagpur engineering & manufacturing headquarters.',
    canonicalUrl: 'https://nexustekfusion.in/contact',
    robots: 'index, follow',
  },
  {
    route: '/faq',
    label: 'FAQ',
    title: 'Frequently Asked Questions — Drones, Store, 3D Printing & Projects | NexusTekFusion',
    description:
      'Answers on KRASHIVANTRI agricultural drones, pan-India shipping, GST invoicing, 3D printing file formats, PCB quoting, and project milestones.',
    keywords: 'NexusTekFusion FAQ, agricultural drone FAQ, 3D printing file formats',
    ogImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
    socialDescription: 'Technical and commercial answers for NexusTekFusion products and engineering services.',
    canonicalUrl: 'https://nexustekfusion.in/faq',
    robots: 'index, follow',
  },
  {
    route: '/cnc-laser-fabrication-nagpur',
    label: 'CNC & Laser Cutting (DXF)',
    title: 'CNC, Laser Cutting & Sheet Fabrication in Nagpur | NexusTekFusion',
    description:
      'Upload 2D DXF files for 500x500 mm laser bed preview, kerf path calculation, and instant quotes across acrylic, MDF, ABS, and polycarbonate sheets in Nagpur.',
    keywords: 'laser cutting Nagpur, DXF laser cutting, acrylic sheet cutting Nagpur, CNC fabrication NexusTekFusion',
    ogImageUrl: '/src/assets/images/service_3d_printing_1794981063445.jpg',
    socialDescription: 'Interactive 2D DXF laser cutting & sheet fabrication workbench in Nagpur.',
    canonicalUrl: 'https://nexustekfusion.in/cnc-laser-fabrication-nagpur',
    robots: 'index, follow',
  },
  {
    route: '/rapid-prototyping-product-development',
    label: 'Rapid Prototyping & Product Development',
    title: 'Rapid Prototyping & Product Development in Nagpur | NexusTekFusion',
    description:
      'Concept-to-prototype engineering combining CAD, FDM/SLA 3D printing, laser fabrication, and embedded PCB integration in Nagpur, India.',
    keywords: 'rapid prototyping Nagpur, product development India, hardware MVP prototyping',
    ogImageUrl: '/src/assets/images/service_3d_printing_1794981063445.jpg',
    socialDescription: 'Iterative hardware MVP prototyping & enclosure engineering in Nagpur.',
    canonicalUrl: 'https://nexustekfusion.in/rapid-prototyping-product-development',
    robots: 'index, follow',
  },
  {
    route: '/cad-design-mechanical-engineering',
    label: 'CAD Design & Mechanical Engineering',
    title: 'CAD Design & Mechanical Engineering Services | NexusTekFusion',
    description:
      'Parametric 3D CAD modelling, enclosure design, reverse engineering, and STEP/STL/DXF drafting for manufacturing.',
    keywords: 'CAD design services Nagpur, 3D modelling India, mechanical engineering drafting',
    ogImageUrl: '/src/assets/images/hero_nexustek_engineering_1794981062404.jpg',
    socialDescription: 'Parametric CAD engineering, enclosure design, and STEP/STL export.',
    canonicalUrl: 'https://nexustekfusion.in/cad-design-mechanical-engineering',
    robots: 'index, follow',
  },
  {
    route: '/industries',
    label: 'Industries Served',
    title: 'Industries & Sectors Served | NexusTekFusion Private Limited',
    description:
      'Supporting hardware startups, MSMEs, manufacturing units, agricultural stakeholders, and engineering academic labs across Nagpur and India.',
    keywords: 'hardware startup prototyping, MSME manufacturing Nagpur, academic R&D engineering',
    ogImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
    socialDescription: 'Startups, MSMEs, agribusinesses, and engineering institutions served by NexusTekFusion.',
    canonicalUrl: 'https://nexustekfusion.in/industries',
    robots: 'index, follow',
  },
];

export const DEFAULT_SEO_CONFIG = {
  defaultTitle: 'NexusTekFusion | Engineering, 3D Printing & Drone Services in Nagpur',
  defaultDescription:
    'NexusTekFusion Private Limited offers 3D printing, rapid prototyping, PCB design, CNC/laser fabrication, robotics, IoT, and agricultural drone solutions in Nagpur, Maharashtra.',
  defaultKeywords:
    'NexusTekFusion, KRASHIVANTRI, agricultural drone manufacturing, Nagpur UAV, 3D printing Nagpur, PCB fabrication, DXF laser cutting, drone repair Nagpur',
  defaultOgImageUrl: '/src/assets/images/hero_agri_drone_mfg_1795013369288.jpg',
  defaultSocialDescription:
    'Transforming Ideas into Reality — 3D printing, rapid prototyping, PCB electronics, DXF laser cutting, robotics, and KRASHIVANTRI agricultural drones.',
  ga4MeasurementId: '',
  googleSiteVerification: '',
  routes: DEFAULT_SEO_ROUTES,
};

export const DEFAULT_CMS_BUNDLE: WebsiteCmsSectionsBundle = {
  aboutUs: DEFAULT_ABOUT_US_CMS,
  services: DEFAULT_SERVICES_CMS,
  projectGallery: DEFAULT_PROJECT_GALLERY_CMS,
  storeContent: DEFAULT_STORE_CMS,
  contactFooter: DEFAULT_CONTACT_FOOTER_CMS,
  krashivantriVideoUrl: '',
};

export const DEFAULT_TEAM_MEMBERS_SEED: TeamMemberProfile[] = [
  {
    id: 'sahil-prakash-bhagat',
    name: 'Sahil Prakash Bhagat',
    designation: 'Founder & Chief Executive Officer',
    department: 'Executive Leadership',
    professionalCategory: 'Executive Leadership',
    qualifications:
      'Bachelor of Engineering – YCCE, Nagpur · MBA – JD College of Engineering & Management',
    experience: 'Agricultural UAV Manufacturing, Applied R&D, Strategy & Technology Commercialization',
    biography:
      'Sahil Prakash Bhagat is the Founder and CEO of NexusTekFusion Private Limited. He leads the company’s strategic vision, engineering innovation, product development, and business growth. His focus areas include indigenous agricultural drone manufacturing, nationwide Drone-as-a-Service expansion, AI-powered agriculture, robotics, embedded systems, and advanced engineering solutions.',
    detailedBiography:
      'As Founder & Chief Executive Officer of NexusTekFusion Private Limited, Sahil Prakash Bhagat directs corporate strategy, indigenous agricultural drone architecture under the KRASHIVANTRI product line, institutional R&D partnerships, and nationwide Drone-as-a-Service (DaaS) deployment from Nagpur, Maharashtra.',
    responsibilities:
      'Corporate strategy and business development · Agricultural drone manufacturing · KRASHIVANTRI product development · Nationwide DaaS expansion · Technology commercialization · Strategic partnerships and investor relations · Research and innovation',
    skills: [
      'Agricultural UAV Strategy',
      'Product Engineering',
      'Drone-as-a-Service (DaaS)',
      'Applied Robotics & AI',
      'Technology Commercialization',
    ],
    linkedinUrl: '',
    photoUrl: NEUTRAL_AVATAR_URLS[0],
    photoAlt: 'Sahil Prakash Bhagat — Founder & Chief Executive Officer, NexusTekFusion Private Limited',
    displayOrder: 1,
    status: 'published',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'anchal-joshi',
    name: 'Anchal Joshi',
    designation: 'Engineering & Innovation Team',
    department: 'Engineering & Innovation',
    professionalCategory: 'Engineering & Innovation',
    qualifications: 'Engineering & Technology Specialist',
    experience: 'Applied R&D, Embedded Prototyping & Technical Systems Support',
    biography:
      'Member of the Engineering & Innovation division contributing to applied technology prototyping, system integration, and technical project workflows at NexusTekFusion Private Limited.',
    detailedBiography:
      'Anchal Joshi supports engineering development, technical project coordination, and hardware-software validation across NexusTekFusion’s R&D and innovation initiatives in Nagpur.',
    responsibilities: 'Engineering research · Prototype validation · Technical documentation & execution',
    skills: ['Applied Engineering', 'System Integration', 'Technical Documentation'],
    linkedinUrl: '',
    photoUrl: NEUTRAL_AVATAR_URLS[1],
    photoAlt: 'Anchal Joshi — Engineering & Innovation Team, NexusTekFusion Private Limited',
    displayOrder: 2,
    status: 'published',
    isFeatured: false,
    isActive: true,
  },
];

export const DEFAULT_WEBSITE_BANNERS_SEED: WebsiteBannerItem[] = [
  {
    bannerKey: 'homepage-krashivantri-flagship',
    title: 'KRASHIVANTRI Agricultural Drone Series',
    subtitle:
      'Indigenous multi-rotor spraying platforms engineered in Nagpur for dependable acreage coverage, modular servicing, and DaaS fleet operations.',
    placement: 'homepage_promo',
    imageUrl: '/src/assets/images/krashivantri_x_field_1795013369836.jpg',
    videoUrl: '',
    ctaLabel: 'Explore KRASHIVANTRI',
    ctaLink: '/krashivantri',
    sortOrder: 1,
    isActive: true,
    status: 'published',
  },
  {
    bannerKey: 'store-drone-components',
    title: 'Genuine UAV Propulsion, Avionics & Spraying Hardware',
    subtitle:
      'Industrial motors, FOC ESCs, flight controllers, spraying pumps, and PA12-CF 3D printed mounts dispatched nationwide from Nagpur.',
    placement: 'store',
    imageUrl: '/src/assets/images/krashivantri_x_pro_1795013371537.jpg',
    videoUrl: '',
    ctaLabel: 'Browse Hardware Catalog',
    ctaLink: '/shop',
    sortOrder: 2,
    isActive: true,
    status: 'published',
  },
];

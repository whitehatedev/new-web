import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Boxes,
  Briefcase,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Factory,
  FolderKanban,
  Globe,
  Headphones,
  Home,
  KeyRound,
  LogOut,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import type { AdminTab } from '../../pages/AdminDashboardPage';
import { AdminNotificationsPopover } from './AdminNotificationsPopover';

const COMPANY_LOGO = '/assets/aistudio/image_1a5ac752.png';

export interface ZohoModuleItem {
  id: AdminTab;
  label: string;
  description?: string;
}

export interface ZohoAppSuite {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ReactNode;
  modules: ZohoModuleItem[];
}

export const ZOHO_APP_SUITES: ZohoAppSuite[] = [
  {
    id: 'home',
    label: 'Home',
    shortLabel: 'Home',
    description: 'Executive metrics, priority action queue, and live revenue',
    icon: <Home className="w-4 h-4" />,
    modules: [
      { id: 'overview', label: 'Executive Overview', description: 'Live business KPIs, charts, and priority queue' },
    ],
  },
  {
    id: 'crm_suite',
    label: 'CRM & Leads',
    shortLabel: 'CRM',
    description: 'Sales pipeline, enquiries, and drone deal tracking',
    icon: <TrendingUp className="w-4 h-4" />,
    modules: [
      { id: 'crm', label: 'Leads Pipeline', description: 'Kanban board and deal notes' },
      { id: 'enquiries', label: 'All Enquiries', description: 'Unified website and service enquiries' },
      { id: 'product_enquiries', label: 'Drone Enquiries', description: 'KRASHIVANTRI institutional & farm leads' },
    ],
  },
  {
    id: 'books',
    label: 'Books & Finance',
    shortLabel: 'Books',
    description: 'GST invoices, verified payments, dues, and templates',
    icon: <BookOpen className="w-4 h-4" />,
    modules: [
      { id: 'payments_invoices', label: 'Payments & GST Invoices' },
      { id: 'project_finance', label: 'Project Finance & Dues' },
      { id: 'project_payment_settings', label: 'Split & Email Rules' },
      { id: 'document_settings', label: 'Letterhead & Stamp' },
    ],
  },
  {
    id: 'inventory_suite',
    label: 'Inventory & Store',
    shortLabel: 'Inventory',
    description: 'Orders, hardware catalog, stock levels, and coupons',
    icon: <Boxes className="w-4 h-4" />,
    modules: [
      { id: 'store_orders', label: 'Orders & Packing Slips' },
      { id: 'store_products', label: 'Products & CSV' },
      { id: 'inventory', label: 'Stock Ledger' },
      { id: 'categories_brands', label: 'Categories & Brands' },
      { id: 'coupons', label: 'Coupons & Discounts' },
    ],
  },
  {
    id: 'projects_suite',
    label: 'Projects & Services',
    shortLabel: 'Projects',
    description: 'Engineering projects, quotations, and service records',
    icon: <FolderKanban className="w-4 h-4" />,
    modules: [
      { id: 'projects', label: 'Projects & Quotations' },
      { id: 'service_records', label: 'Service Records' },
      { id: 'rd_projects', label: 'R&D Case Studies' },
    ],
  },
  {
    id: 'mfg_suite',
    label: 'Manufacturing Lab',
    shortLabel: 'Lab',
    description: '3D printing orders, PCB fabrication, and laser B2B quotes',
    icon: <Factory className="w-4 h-4" />,
    modules: [
      { id: 'printing', label: '3D Printing & Slicing Lab' },
      { id: 'pcb_b2b', label: 'PCB & Laser B2B Quotes' },
    ],
  },
  {
    id: 'desk_suite',
    label: 'Service Desk',
    shortLabel: 'Desk',
    description: 'Customer support tickets and drone repair diagnostics',
    icon: <Headphones className="w-4 h-4" />,
    modules: [
      { id: 'support', label: 'Tickets & Drone Repairs' },
    ],
  },
  {
    id: 'people_suite',
    label: 'People & Access',
    shortLabel: 'People',
    description: 'Customer directory, staff roles, and leadership profiles',
    icon: <Users className="w-4 h-4" />,
    modules: [
      { id: 'customers', label: 'Customer Directory' },
      { id: 'users', label: 'Staff Roles & Access' },
      { id: 'about_team', label: 'Team & Leadership' },
    ],
  },
  {
    id: 'krashi_suite',
    label: 'KRASHIVANTRI Ops',
    shortLabel: 'Drones',
    description: 'Agri-drone dispatch, live GPS fleet, pilots, and payouts',
    icon: <Send className="w-4 h-4" />,
    modules: [
      { id: 'krash_orders_live', label: 'Bookings & Dispatch' },
      { id: 'krash_live_tracking', label: 'Live GPS Fleet' },
      { id: 'krash_farmers', label: 'Farmers & KYC' },
      { id: 'krash_pilots', label: 'Pilots & Drones' },
      { id: 'krash_farmer_payments', label: 'Farmer Payments' },
      { id: 'krash_pilot_payouts', label: 'Pilot Payouts' },
      { id: 'krash_penalties', label: 'Penalties & Appeals' },
      { id: 'krash_finance', label: 'Ops Finance & Config' },
    ],
  },
  {
    id: 'sites_suite',
    label: 'Sites & CMS',
    shortLabel: 'Sites',
    description: 'Website pages, menus, banners, SEO, blogs, and media',
    icon: <Globe className="w-4 h-4" />,
    modules: [
      { id: 'website_cms', label: 'Pages & Menus' },
      { id: 'krashivantri_cms', label: 'KRASHIVANTRI CMS' },
      { id: 'cms_services', label: 'Services Content' },
      { id: 'cms_projects', label: 'Project Gallery' },
      { id: 'cms_store_content', label: 'Store Copy' },
      { id: 'cms_banners', label: 'Promo Banners' },
      { id: 'cms_contact_footer', label: 'Contact & Footer' },
      { id: 'cms_seo', label: 'SEO & Social Cards' },
      { id: 'blogs', label: 'Engineering Blogs' },
      { id: 'media_library', label: 'Media Library' },
    ],
  },
  {
    id: 'setup_suite',
    label: 'Setup & Audit',
    shortLabel: 'Setup',
    description: 'Company tax/GST setup, shipping rules, and audit logs',
    icon: <Settings className="w-4 h-4" />,
    modules: [
      { id: 'settings', label: 'Company, GST & Shipping' },
      { id: 'audit', label: 'Activity & Audit Logs' },
    ],
  },
];

export function findSuiteForTab(tab: AdminTab): ZohoAppSuite {
  return (
    ZOHO_APP_SUITES.find((suite) => suite.modules.some((m) => m.id === tab)) ||
    ZOHO_APP_SUITES[0]
  );
}

interface SearchHit {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  action: () => void;
}

interface ZohoWorkspaceShellProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  dbUser: { fullName?: string; email?: string; role?: string } | null;
  realtimeActive: boolean;
  realtimeTick: number;
  loading: boolean;
  overview: any;
  products: any[];
  onRefresh: () => void;
  onSignOut: () => void;
  onNavigateRoute: (route: string) => void;
  onJumpToCustomer: (codeOrEmail: string) => void;
  onOpenOrderModal: (order: any) => void;
  onQuickCreateProduct: () => void;
  onQuickOpenProduct: (product: any) => void;
  children: React.ReactNode;
}

export const ZohoWorkspaceShell: React.FC<ZohoWorkspaceShellProps> = ({
  activeTab,
  onSelectTab,
  dbUser,
  realtimeActive,
  realtimeTick,
  loading,
  overview,
  products,
  onRefresh,
  onSignOut,
  onNavigateRoute,
  onJumpToCustomer,
  onOpenOrderModal,
  onQuickCreateProduct,
  onQuickOpenProduct,
  children,
}) => {
  const [railExpanded, setRailExpanded] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const cmdInputRef = useRef<HTMLInputElement | null>(null);
  const quickAddRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  const activeSuite = useMemo(() => findSuiteForTab(activeTab), [activeTab]);
  const activeModule = useMemo(
    () => activeSuite.modules.find((m) => m.id === activeTab) || activeSuite.modules[0],
    [activeSuite, activeTab]
  );

  // Suite-level live badge counts (displayed as clean unboxed tabular numerals)
  const suiteCounts = useMemo<Record<string, number>>(() => {
    const k = overview?.kpis || {};
    return {
      crm_suite: Number(k.newEnquiries ?? 0) + Number(k.openLeadsCount ?? 0),
      inventory_suite: Number(k.newOrders ?? 0) + Number(k.processingOrders ?? 0),
      projects_suite: Number(k.activeProjects ?? 0),
      desk_suite: (overview?.supportTickets || []).filter((t: any) => t.status !== 'Closed' && t.status !== 'Resolved').length,
    };
  }, [overview]);

  // Keyboard shortcuts: Ctrl+K / Cmd+K for Command Search, Escape to close popovers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setQuickAddOpen(false);
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (cmdOpen) {
      setTimeout(() => cmdInputRef.current?.focus(), 30);
    } else {
      setCmdQuery('');
    }
  }, [cmdOpen]);

  // Close dropdowns on outside click
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (quickAddRef.current && !quickAddRef.current.contains(e.target as Node)) {
        setQuickAddOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  // Global search hits across modules, customers, orders, products, projects, and leads
  const searchHits = useMemo<SearchHit[]>(() => {
    const q = cmdQuery.trim().toLowerCase();
    const hits: SearchHit[] = [];

    for (const suite of ZOHO_APP_SUITES) {
      for (const mod of suite.modules) {
        if (
          !q ||
          mod.label.toLowerCase().includes(q) ||
          suite.label.toLowerCase().includes(q) ||
          (mod.description || '').toLowerCase().includes(q)
        ) {
          hits.push({
            id: `mod:${mod.id}`,
            category: suite.label,
            title: mod.label,
            subtitle: mod.description || `Open ${suite.label} workspace`,
            action: () => {
              onSelectTab(mod.id);
              setCmdOpen(false);
            },
          });
        }
      }
    }

    if (q.length >= 2 && overview) {
      const custs = (overview.users || []).filter(
        (u: any) =>
          String(u.fullName || '').toLowerCase().includes(q) ||
          String(u.email || '').toLowerCase().includes(q) ||
          String(u.mobile || '').toLowerCase().includes(q) ||
          String(u.customerId || '').toLowerCase().includes(q)
      );
      for (const u of custs.slice(0, 6)) {
        hits.push({
          id: `user:${u.id}`,
          category: 'Customer',
          title: u.fullName || u.email,
          subtitle: [u.customerId, u.email, u.mobile].filter(Boolean).join(' · '),
          action: () => {
            onJumpToCustomer(u.customerId || u.email);
            setCmdOpen(false);
          },
        });
      }

      const orders = (overview.storeOrders || []).filter(
        (o: any) =>
          String(o.orderNumber || '').toLowerCase().includes(q) ||
          String(o.customerName || '').toLowerCase().includes(q) ||
          String(o.customerEmail || '').toLowerCase().includes(q)
      );
      for (const o of orders.slice(0, 6)) {
        hits.push({
          id: `order:${o.id}`,
          category: 'Store Order',
          title: `${o.orderNumber} · ${o.customerName || o.customerEmail || 'Customer'}`,
          subtitle: `₹${Number(o.totalInr || 0).toLocaleString('en-IN')} · ${o.orderStatus}`,
          action: () => {
            onSelectTab('store_orders');
            onOpenOrderModal(o);
            setCmdOpen(false);
          },
        });
      }

      const leads = (overview.crmLeads || []).filter(
        (l: any) =>
          String(l.name || '').toLowerCase().includes(q) ||
          String(l.email || '').toLowerCase().includes(q) ||
          String(l.companyOrCollege || '').toLowerCase().includes(q)
      );
      for (const l of leads.slice(0, 5)) {
        hits.push({
          id: `lead:${l.id}`,
          category: 'CRM Lead',
          title: l.name,
          subtitle: `${l.stage} · Est ₹${Number(l.estimatedValueInr || 0).toLocaleString('en-IN')}`,
          action: () => {
            onSelectTab('crm');
            setCmdOpen(false);
          },
        });
      }

      const projs = (overview.projectEnquiries || []).filter(
        (p: any) =>
          String(p.enquiryNumber || '').toLowerCase().includes(q) ||
          String(p.projectTitle || '').toLowerCase().includes(q) ||
          String(p.customerName || '').toLowerCase().includes(q)
      );
      for (const p of projs.slice(0, 5)) {
        hits.push({
          id: `proj:${p.id}`,
          category: 'Project',
          title: `${p.enquiryNumber || ''} · ${p.projectTitle}`,
          subtitle: `${p.status} · ${p.customerName || p.customerEmail || ''}`,
          action: () => {
            onSelectTab('projects');
            setCmdOpen(false);
          },
        });
      }

      const matchedProds = (products || []).filter(
        (p: any) =>
          String(p.name || '').toLowerCase().includes(q) ||
          String(p.sku || '').toLowerCase().includes(q)
      );
      for (const p of matchedProds.slice(0, 5)) {
        hits.push({
          id: `prod:${p.id}`,
          category: 'Product SKU',
          title: `${p.name} (${p.sku})`,
          subtitle: `₹${Number(p.priceInr || 0).toLocaleString('en-IN')} · Stock: ${p.stockQty}`,
          action: () => {
            onSelectTab('store_products');
            onQuickOpenProduct(p);
            setCmdOpen(false);
          },
        });
      }
    }

    return hits.slice(0, q ? 20 : 12);
  }, [cmdQuery, overview, products, onSelectTab, onJumpToCustomer, onOpenOrderModal, onQuickOpenProduct]);

  const userInitials = useMemo(() => {
    const src = String(dbUser?.fullName || dbUser?.email || 'AD').trim();
    const parts = src.split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return src.slice(0, 2).toUpperCase();
  }, [dbUser]);

  const formattedRole = String(dbUser?.role || 'staff')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-800 flex">
      {/* Left Zoho-One App Suite Rail (Desktop) */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#0F172A] text-slate-200 border-r border-slate-800 select-none transition-all duration-150 ${
          railExpanded ? 'w-56' : 'w-16'
        }`}
      >
        {/* Suite Brand Lockup */}
        <div className="h-14 px-3.5 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="flex items-center gap-2.5 min-w-0 text-left"
            title="NexusTekFusion Suite Home"
          >
            <div className="w-8 h-8 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
              <img src={COMPANY_LOGO} alt="NexusTekFusion" className="w-full h-full object-contain" />
            </div>
            {railExpanded && (
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-white truncate">NexusTek Suite</div>
                <div className="text-[11px] text-slate-400 truncate">Internal OS</div>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setRailExpanded((v) => !v)}
            aria-label={railExpanded ? 'Collapse app rail' : 'Expand app rail'}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 shrink-0"
          >
            {railExpanded ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* App Suites List */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {ZOHO_APP_SUITES.map((suite) => {
            const isActiveSuite = suite.id === activeSuite.id;
            const count = suiteCounts[suite.id] || 0;
            return (
              <button
                key={suite.id}
                type="button"
                title={railExpanded ? undefined : suite.label}
                onClick={() => {
                  const defaultModule = suite.modules[0]?.id;
                  if (defaultModule) onSelectTab(defaultModule);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  isActiveSuite
                    ? 'bg-[#1E88E5] text-white'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{suite.icon}</span>
                  {railExpanded && <span className="truncate">{suite.label}</span>}
                </span>
                {railExpanded && count > 0 && (
                  <span
                    className={`font-mono tabular-nums text-[11px] shrink-0 ${
                      isActiveSuite ? 'text-white/90' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Private Links */}
        <div className="p-2.5 border-t border-slate-800 space-y-1">
          <button
            type="button"
            onClick={() => onNavigateRoute('/admin/website-editor')}
            title="Visual Website Editor"
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
          >
            <Cpu className="w-4 h-4 shrink-0 text-sky-400" />
            {railExpanded && <span className="truncate">Visual Site Studio</span>}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            title="Sign Out"
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {railExpanded && <span className="truncate">Lock &amp; Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile App Rail Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-900/60 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-[#0F172A] text-slate-200 h-full flex flex-col border-r border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-14 px-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white p-1 flex items-center justify-center">
                  <img src={COMPANY_LOGO} alt="NexusTekFusion" className="w-full h-full object-contain" />
                </div>
                <span className="font-display font-bold text-sm text-white">NexusTek Suite</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {ZOHO_APP_SUITES.map((suite) => (
                <div key={suite.id} className="space-y-1">
                  <div className="px-2 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                    {suite.icon}
                    <span>{suite.label}</span>
                  </div>
                  {suite.modules.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(mod.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        activeTab === mod.id
                          ? 'bg-[#1E88E5] text-white'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {mod.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onSignOut}
                className="w-full py-2 px-3 rounded-lg bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Right Main Zoho Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Left: Mobile drawer button + Suite Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open suites navigation"
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline font-medium text-slate-500 whitespace-nowrap">
                {activeSuite.label}
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
              <span className="font-display font-bold text-slate-900 truncate">
                {activeModule.label}
              </span>
            </div>
          </div>

          {/* Center: Command Search Trigger */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="hidden md:flex items-center justify-between gap-3 w-80 lg:w-96 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-xs text-slate-500 transition-colors shrink-0"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">Jump to module, customer, order, SKU...</span>
            </span>
            <span className="font-mono text-[11px] text-slate-400 shrink-0">Ctrl+K</span>
          </button>

          {/* Right: Quick Create, Sync, Notifications, Storefront, User */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Global workspace search"
              className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* + Quick Create Dropdown */}
            <div ref={quickAddRef} className="relative">
              <button
                type="button"
                onClick={() => setQuickAddOpen((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-[#1E88E5] hover:bg-[#1565C0] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Quick Create</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {quickAddOpen && (
                <div className="absolute right-0 mt-1.5 w-60 rounded-xl border border-slate-200 bg-white shadow-xl py-1.5 z-50 text-xs">
                  <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400">
                    Create or Open Directly
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onSelectTab('crm');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-[#1E88E5]" />
                    <span>New CRM Lead</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onSelectTab('store_products');
                      onQuickCreateProduct();
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                  >
                    <Package className="w-3.5 h-3.5 text-[#1E88E5]" />
                    <span>New Store Product</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onSelectTab('projects');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                  >
                    <FolderKanban className="w-3.5 h-3.5 text-[#1E88E5]" />
                    <span>Projects &amp; Quotations</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onSelectTab('payments_invoices');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#1E88E5]" />
                    <span>Payment Links &amp; Invoices</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onNavigateRoute('/admin/website-editor');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#1E88E5]" />
                    <span>Visual Website Studio</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onRefresh}
              title={realtimeActive ? 'Realtime sync active — click to refresh' : 'Refresh workspace data'}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden xl:inline">{realtimeActive ? 'Live Sync' : 'Refresh'}</span>
            </button>

            <AdminNotificationsPopover realtimeTick={realtimeTick} onNavigateTab={onSelectTab} />

            <button
              type="button"
              onClick={() => onNavigateRoute('/')}
              title="Open Public Website"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden xl:inline">Live Site</span>
            </button>

            {/* Staff Account Menu */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors shrink-0"
              >
                <span className="w-7 h-7 rounded-md bg-slate-900 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  {userInitials}
                </span>
                <span className="hidden md:block text-left leading-tight">
                  <span className="block text-xs font-semibold text-slate-900 max-w-[120px] truncate">
                    {dbUser?.fullName || 'Admin Staff'}
                  </span>
                  <span className="block text-[11px] text-slate-500 max-w-[120px] truncate">
                    {formattedRole}
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white shadow-xl py-2 z-50 text-xs">
                  <div className="px-4 py-2 border-b border-slate-100 space-y-0.5">
                    <div className="font-semibold text-slate-900 truncate">
                      {dbUser?.fullName || 'Authorized Administrator'}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 truncate">{dbUser?.email}</div>
                    <div className="text-[11px] text-[#1E88E5] font-medium flex items-center gap-1 pt-0.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{formattedRole}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onSelectTab('users');
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                    <span>Staff Roles &amp; Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onSelectTab('settings');
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-500" />
                    <span>Company &amp; Tax Config</span>
                  </button>
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-red-50 flex items-center gap-2 text-red-700 font-semibold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out of Suite</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Zoho-Style Suite Sub-Module Horizontal Ribbon */}
        {activeSuite.modules.length > 1 && (
          <div className="bg-white border-b border-slate-200 px-4 sm:px-6 overflow-x-auto">
            <div className="flex items-center gap-1 min-w-max">
              {activeSuite.modules.map((mod) => {
                const active = activeTab === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onSelectTab(mod.id)}
                    className={`px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#1E88E5] text-[#1E88E5] font-semibold'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    {mod.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Module Workspace Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Global Command Search Modal (Ctrl+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                ref={cmdInputRef}
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Search modules, customers, orders, leads, projects, or SKUs..."
                className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="px-2 py-0.5 rounded border border-slate-200 text-[11px] font-mono text-slate-500 hover:bg-slate-50"
              >
                ESC
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {searchHits.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  No matching modules or records found for &ldquo;{cmdQuery}&rdquo;.
                </div>
              ) : (
                searchHits.map((hit) => (
                  <button
                    key={hit.id}
                    type="button"
                    onClick={hit.action}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">{hit.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">{hit.subtitle}</div>
                    </div>
                    <span className="text-[11px] font-medium text-[#1E88E5] whitespace-nowrap shrink-0">
                      {hit.category}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

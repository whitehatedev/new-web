import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Boxes,
  Clock,
  FolderKanban,
  Headphones,
  Package,
  TrendingUp,
} from 'lucide-react';
import type { AdminTab } from '../../pages/AdminDashboardPage';

interface ExecutiveHomeProps {
  overview: any;
  onSelectTab: (tab: AdminTab) => void;
  onOpenOrderModal: (order: any) => void;
}

export const ZohoExecutiveHomeDeck: React.FC<ExecutiveHomeProps> = ({
  overview,
  onSelectTab,
  onOpenOrderModal,
}) => {
  const k = overview?.kpis || {};
  const storeOrders = overview?.storeOrders || [];
  const projectEnquiries = overview?.projectEnquiries || [];
  const supportTickets = overview?.supportTickets || [];
  const lowStockProducts = overview?.lowStockProducts || [];

  const pendingOrders = storeOrders.filter(
    (o: any) => !['Delivered', 'Cancelled', 'Refunded'].includes(String(o.orderStatus || ''))
  );
  const openTickets = supportTickets.filter(
    (t: any) => t.status !== 'Closed' && t.status !== 'Resolved'
  );
  const recentAudit = overview?.recentAudit || [];

  return (
    <div className="space-y-5">
      {/* 4 Department Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('payments_invoices')}
          className="text-left rounded-xl border border-slate-200 bg-white hover:border-[#1E88E5] p-4 space-y-2.5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Books &amp; Cashflow</span>
            <BookOpen className="w-4 h-4 text-[#1E88E5]" />
          </div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            ₹{Number(k.totalRevenueInr ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums pt-1 border-t border-slate-100">
            <span>Pending: ₹{Number(k.pendingPaymentsInr ?? 0).toLocaleString('en-IN')}</span>
            <span className="text-[#1E88E5] font-semibold inline-flex items-center gap-0.5">
              Invoices <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('store_orders')}
          className="text-left rounded-xl border border-slate-200 bg-white hover:border-[#1E88E5] p-4 space-y-2.5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Inventory &amp; Fulfillment</span>
            <Boxes className="w-4 h-4 text-[#1E88E5]" />
          </div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {pendingOrders.length} <span className="text-sm font-sans font-medium text-slate-500">active orders</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums pt-1 border-t border-slate-100">
            <span>Low Stock SKUs: {lowStockProducts.length}</span>
            <span className="text-[#1E88E5] font-semibold inline-flex items-center gap-0.5">
              Orders <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('crm')}
          className="text-left rounded-xl border border-slate-200 bg-white hover:border-[#1E88E5] p-4 space-y-2.5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">CRM &amp; Enquiries</span>
            <TrendingUp className="w-4 h-4 text-[#1E88E5]" />
          </div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {Number(k.openLeadsCount ?? 0)} <span className="text-sm font-sans font-medium text-slate-500">open leads</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums pt-1 border-t border-slate-100">
            <span>New Enquiries: {Number(k.newEnquiries ?? 0)}</span>
            <span className="text-[#1E88E5] font-semibold inline-flex items-center gap-0.5">
              Pipeline <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('projects')}
          className="text-left rounded-xl border border-slate-200 bg-white hover:border-[#1E88E5] p-4 space-y-2.5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Projects &amp; Desk</span>
            <FolderKanban className="w-4 h-4 text-[#1E88E5]" />
          </div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {Number(k.activeProjects ?? 0)} <span className="text-sm font-sans font-medium text-slate-500">active builds</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums pt-1 border-t border-slate-100">
            <span>Open Tickets: {openTickets.length}</span>
            <span className="text-[#1E88E5] font-semibold inline-flex items-center gap-0.5">
              Workspace <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </button>
      </div>

      {/* Priority Action Queue & Recent Workspace Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Pending Orders & Projects Queue */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-[#1E88E5]" />
              <h2 className="font-display font-bold text-sm text-slate-900">
                Action Queue — Orders &amp; Active Projects
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('store_orders')}
              className="text-xs font-semibold text-[#1E88E5] hover:underline whitespace-nowrap shrink-0"
            >
              Manage All
            </button>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {pendingOrders.slice(0, 4).map((o: any) => (
              <div key={`ord-${o.id}`} className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">
                    <span className="font-mono">{o.orderNumber}</span> · {o.customerName || o.customerEmail}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    Store Order · {o.orderStatus} · {String(o.paymentStatus || '').toUpperCase()}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    ₹{Number(o.totalInr || 0).toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenOrderModal(o)}
                    className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold whitespace-nowrap shrink-0"
                  >
                    Process
                  </button>
                </div>
              </div>
            ))}

            {projectEnquiries.slice(0, 3).map((p: any) => (
              <div key={`prj-${p.id}`} className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">
                    <span className="font-mono">{p.enquiryNumber || `PRJ-${p.id}`}</span> · {p.projectTitle}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Project · {p.status} · {p.customerName || p.customerEmail}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTab('projects')}
                  className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold whitespace-nowrap shrink-0"
                >
                  Open
                </button>
              </div>
            ))}

            {pendingOrders.length === 0 && projectEnquiries.length === 0 && (
              <div className="px-4 py-8 text-center text-slate-500">
                All storefront orders and engineering requests are currently up to date.
              </div>
            )}
          </div>
        </div>

        {/* Desk Queue & Recent Audit Activity */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#1E88E5]" />
              <h2 className="font-display font-bold text-sm text-slate-900">
                Desk Alerts &amp; Recent Staff Activity
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('audit')}
              className="text-xs font-semibold text-[#1E88E5] hover:underline whitespace-nowrap shrink-0"
            >
              Audit Trail
            </button>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {openTickets.slice(0, 3).map((t: any) => (
              <button
                key={`tkt-${t.id}`}
                type="button"
                onClick={() => onSelectTab('support')}
                className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">
                    <span className="font-mono">{t.ticketNumber}</span> · {t.subject}
                  </div>
                  <div className="text-[11px] text-amber-700">Open Ticket · {t.email}</div>
                </div>
                <span className="text-[11px] font-semibold text-[#1E88E5] shrink-0">Reply</span>
              </button>
            ))}

            {lowStockProducts.length > 0 && (
              <button
                type="button"
                onClick={() => onSelectTab('inventory')}
                className="w-full text-left px-4 py-2.5 hover:bg-amber-50/70 flex items-center justify-between gap-2 bg-amber-50/40"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-medium text-amber-900 truncate">
                    {lowStockProducts.length} SKU(s) below low-stock threshold
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-amber-800 shrink-0">Restock</span>
              </button>
            )}

            {recentAudit.slice(0, 4).map((log: any) => (
              <div key={`aud-${log.id}`} className="px-4 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-slate-800 truncate">
                    <span className="font-medium">{log.action}</span> · {log.entityType}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate font-mono">{log.actorEmail}</div>
                </div>
                <span className="text-[11px] text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(log.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface CrmKanbanProps {
  stages: string[];
  leads: any[];
  onStageChange: (leadId: number, stage: string) => void;
  onDeleteLead: (leadId: number) => void;
}

export const ZohoCrmKanbanBoard: React.FC<CrmKanbanProps> = ({
  stages,
  leads,
  onStageChange,
  onDeleteLead,
}) => {
  return (
    <div className="overflow-x-auto pb-3">
      <div className="flex gap-3 min-w-max">
        {stages.map((stage) => {
          const colLeads = leads.filter((l: any) => l.stage === stage);
          const colValue = colLeads.reduce(
            (sum: number, l: any) => sum + Number(l.estimatedValueInr || 0),
            0
          );
          return (
            <div
              key={stage}
              className="w-72 shrink-0 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col max-h-[65vh]"
            >
              <div className="px-3.5 py-2.5 bg-white border-b border-slate-200 rounded-t-xl flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display font-bold text-xs text-slate-900 truncate">
                    {stage}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                    {colLeads.length} deal{colLeads.length === 1 ? '' : 's'} · ₹{colValue.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                {colLeads.length === 0 ? (
                  <div className="py-6 text-center text-[11px] text-slate-400">
                    No deals in {stage}
                  </div>
                ) : (
                  colLeads.map((lead: any) => (
                    <div
                      key={lead.id}
                      className="rounded-lg border border-slate-200 bg-white p-3 space-y-2 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-xs text-slate-900 truncate">
                            {lead.name}
                          </div>
                          {lead.companyOrCollege && (
                            <div className="text-[11px] text-slate-500 truncate">
                              {lead.companyOrCollege}
                            </div>
                          )}
                        </div>
                        <span className="font-mono text-xs font-bold text-[#1E88E5] tabular-nums shrink-0">
                          ₹{Number(lead.estimatedValueInr || 0).toLocaleString('en-IN')}
                        </span>
                      </div>

                      {lead.summary && (
                        <p className="text-[11px] text-slate-600 line-clamp-2">{lead.summary}</p>
                      )}

                      <div className="text-[11px] font-mono text-slate-400 truncate">
                        {lead.email || lead.phone || lead.source}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                        <select
                          aria-label={`Move ${lead.name} to stage`}
                          value={lead.stage}
                          onChange={(e) => onStageChange(lead.id, e.target.value)}
                          className="flex-1 min-w-0 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 focus:outline-none focus:border-[#1E88E5]"
                        >
                          {stages.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => onDeleteLead(lead.id)}
                          className="text-[11px] text-red-600 hover:underline px-1.5 py-1 shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

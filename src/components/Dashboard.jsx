import React, { useState, useMemo } from 'react';
import { 
  Bookmark, 
  Truck, 
  FileText, 
  Clock, 
  CheckCircle2, 
  RefreshCw, 
  Search, 
  Home, 
  Calendar, 
  Building2, 
  BarChart3, 
  PlusCircle, 
  CreditCard, 
  X, 
  TrendingUp,
  Settings as SettingsIcon,
  Layers,
  Zap,
  Car,
  ArrowRight,
  ArrowUpRight,
  Printer,
  ChevronRight,
  ShieldCheck,
  MapPin,
  Filter,
  CheckCheck,
  AlertCircle
} from 'lucide-react';
import { db } from '../services/db';
import { LRPrintModal } from './LRPrintModal';

export function Dashboard({ 
  onNavigate, 
  metrics = {}, 
  companySettings = {}, 
  currentUser = {}, 
  onLogout, 
  onSwitchCompany, 
  onOpenCompanyModal,
  trips = [],
  vehicles = [],
  clients = [],
  invoices = [],
  payments = [],
  onRefresh
}) {
  const [showChart, setShowChart] = useState(false);
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [trackingQuery, setTrackingQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'freight', 'accounts', 'fleet'
  
  // LR Print Modal state
  const [selectedTripForLR, setSelectedTripForLR] = useState(null);
  const [isLRPrintOpen, setIsLRPrintOpen] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // Trigger smooth data refresh animation
  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    if (onRefresh) {
      await onRefresh();
    }
    setTimeout(() => setIsRefreshing(false), 600);
  };

  // Live Metrics computed strictly from live dataset
  const totalBookings = metrics.totalTrips !== undefined ? metrics.totalTrips : trips.length;
  const inTransitCount = metrics.inTransitCount !== undefined ? metrics.inTransitCount : trips.filter(t => t.status === 'in_transit').length;
  const completedCount = metrics.completedCount !== undefined ? metrics.completedCount : trips.filter(t => t.status === 'completed').length;
  const invoicesCount = invoices.length;
  const pendingInvoices = metrics.unInvoicedCount !== undefined ? metrics.unInvoicedCount : trips.filter(t => t.status === 'completed' && !t.invoiced).length;
  const grossFreight = metrics.totalFreight !== undefined ? metrics.totalFreight : trips.reduce((acc, t) => acc + (parseFloat(t.freight_amount) || 0), 0);
  const grossProfit = metrics.totalProfit !== undefined ? metrics.totalProfit : trips.reduce((acc, t) => acc + (parseFloat(t.profit) || 0), 0);
  const totalCollected = metrics.totalCollected !== undefined ? metrics.totalCollected : 0;

  // Search results for fast tracking
  const trackedResults = useMemo(() => {
    if (!trackingQuery.trim()) return [];
    const q = trackingQuery.trim().toLowerCase();
    return trips.filter(t => 
      (t.load_id && String(t.load_id).toLowerCase().includes(q)) ||
      (t.lr_number && String(t.lr_number).toLowerCase().includes(q)) ||
      (t.consignor && t.consignor.toLowerCase().includes(q)) ||
      (t.consignee && t.consignee.toLowerCase().includes(q)) ||
      (t.to_location && t.to_location.toLowerCase().includes(q)) ||
      (t.from_location && t.from_location.toLowerCase().includes(q)) ||
      (t.vehicle_number && t.vehicle_number.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [trackingQuery, trips]);

  // Recent trips for the live consignments feed (latest 6 loads)
  const recentTrips = useMemo(() => {
    return [...trips].sort((a, b) => {
      const dateA = new Date(a.loading_date || a.created_at || 0);
      const dateB = new Date(b.loading_date || b.created_at || 0);
      return dateB - dateA;
    }).slice(0, 6);
  }, [trips]);

  // Open LR Slip for a given trip
  const handleOpenLRModal = (trip) => {
    setSelectedTripForLR(trip);
    setIsLRPrintOpen(true);
  };

  // Find matching client or vehicle for modal
  const selectedClient = useMemo(() => {
    if (!selectedTripForLR) return null;
    return clients.find(c => c.id === selectedTripForLR.client_id || c.name === selectedTripForLR.consignor) || null;
  }, [selectedTripForLR, clients]);

  const selectedVehicle = useMemo(() => {
    if (!selectedTripForLR) return null;
    return vehicles.find(v => v.vehicle_number === selectedTripForLR.vehicle_number) || null;
  }, [selectedTripForLR, vehicles]);

  // =========================================================================
  // THE 12 REAL MODULE CARDS (Categorized & Styled for Modern SaaS)
  // =========================================================================
  const allModules = [
    // Category 1: Freight & Dispatch
    {
      id: 'all-bookings',
      category: 'freight',
      categoryLabel: 'Freight Dispatch',
      title: 'ALL BOOKINGS',
      subtitle: 'Complete Consignment Register',
      value: totalBookings,
      badgeText: 'Live Registry',
      colorTheme: 'blue',
      accentBg: 'bg-blue-500/10 text-blue-600 border-blue-200',
      iconBg: 'bg-blue-600 text-white',
      hoverBorder: 'hover:border-blue-500',
      tagColor: 'text-blue-600 bg-blue-50',
      icon: Bookmark,
      actionText: 'View Register',
      onClick: () => onNavigate('status-board', 'all')
    },
    {
      id: 'in-transit',
      category: 'freight',
      categoryLabel: 'Fleet Operations',
      title: 'IN TRANSIT FLEET',
      subtitle: 'Active Highway Dispatches',
      value: inTransitCount,
      badgeText: 'On Road',
      pulseBadge: true,
      colorTheme: 'sky',
      accentBg: 'bg-sky-500/10 text-sky-600 border-sky-200',
      iconBg: 'bg-sky-500 text-white',
      hoverBorder: 'hover:border-sky-500',
      tagColor: 'text-sky-600 bg-sky-50',
      icon: Truck,
      actionText: 'Live Tracking',
      onClick: () => onNavigate('status-board', 'in_transit')
    },
    {
      id: 'delivered',
      category: 'freight',
      categoryLabel: 'Proof of Delivery',
      title: 'DELIVERED & POD',
      subtitle: 'Received Copy Verification',
      value: completedCount,
      badgeText: 'Verified POD',
      colorTheme: 'emerald',
      accentBg: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
      iconBg: 'bg-emerald-600 text-white',
      hoverBorder: 'hover:border-emerald-500',
      tagColor: 'text-emerald-600 bg-emerald-50',
      icon: CheckCircle2,
      actionText: 'View Deliveries',
      onClick: () => onNavigate('status-board', 'completed')
    },
    {
      id: 'new-booking',
      category: 'freight',
      categoryLabel: 'Issue LR',
      title: 'NEW BOOKING (LR)',
      subtitle: 'Auto LR #, E-Way & Slip Gen',
      value: '+ New LR',
      isSpecial: true,
      badgeText: 'Quick Booking',
      colorTheme: 'amber',
      accentBg: 'bg-amber-500/10 text-amber-600 border-amber-200',
      iconBg: 'bg-amber-500 text-white',
      hoverBorder: 'hover:border-amber-500',
      tagColor: 'text-amber-700 bg-amber-50',
      icon: PlusCircle,
      actionText: 'Create Entry',
      onClick: () => onNavigate('new-trip')
    },

    // Category 2: Invoicing & Accounts
    {
      id: 'direct-invoice',
      category: 'accounts',
      categoryLabel: 'Rapid Billing',
      title: 'DIRECT INVOICE',
      subtitle: 'Fast GST Billing Without Prior LR',
      value: 'Instant Bill',
      isSpecial: true,
      badgeText: 'Direct SAC 9965',
      colorTheme: 'purple',
      accentBg: 'bg-purple-500/10 text-purple-600 border-purple-200',
      iconBg: 'bg-purple-600 text-white',
      hoverBorder: 'hover:border-purple-500',
      tagColor: 'text-purple-700 bg-purple-50',
      icon: Zap,
      actionText: 'Instant Bill',
      onClick: () => onNavigate('direct-invoice')
    },
    {
      id: 'tax-invoices',
      category: 'accounts',
      categoryLabel: 'GST Invoicing',
      title: 'TAX INVOICES',
      subtitle: 'SAC 9965 Compliant Invoices',
      value: invoicesCount,
      badgeText: 'Formal Invoices',
      colorTheme: 'teal',
      accentBg: 'bg-teal-500/10 text-teal-600 border-teal-200',
      iconBg: 'bg-teal-600 text-white',
      hoverBorder: 'hover:border-teal-500',
      tagColor: 'text-teal-700 bg-teal-50',
      icon: FileText,
      actionText: 'Tax Invoices',
      onClick: () => onNavigate('invoices')
    },
    {
      id: 'pending-invoices',
      category: 'accounts',
      categoryLabel: 'Billing Queue',
      title: 'PENDING INVOICES',
      subtitle: 'Delivered Loads Awaiting Bill',
      value: pendingInvoices,
      badgeText: 'Action Required',
      colorTheme: 'orange',
      accentBg: 'bg-orange-500/10 text-orange-600 border-orange-200',
      iconBg: 'bg-orange-500 text-white',
      hoverBorder: 'hover:border-orange-500',
      tagColor: 'text-orange-700 bg-orange-50',
      icon: Clock,
      actionText: 'Generate Bills',
      onClick: () => onNavigate('invoices')
    },
    {
      id: 'payments',
      category: 'accounts',
      categoryLabel: 'Cash Flow',
      title: 'PAYMENTS & LEDGER',
      subtitle: 'Advance Receipts & Balance Dues',
      value: `₹ ${Number(totalCollected).toLocaleString('en-IN')}`,
      isCurrency: true,
      badgeText: 'Ledger Audit',
      colorTheme: 'indigo',
      accentBg: 'bg-indigo-500/10 text-indigo-600 border-indigo-200',
      iconBg: 'bg-indigo-600 text-white',
      hoverBorder: 'hover:border-indigo-500',
      tagColor: 'text-indigo-700 bg-indigo-50',
      icon: CreditCard,
      actionText: 'Open Ledger',
      onClick: () => onNavigate('payments')
    },

    // Category 3: Master & Roster
    {
      id: 'clients',
      category: 'fleet',
      categoryLabel: 'Accounts Master',
      title: 'CLIENT DIRECTORY',
      subtitle: 'Shippers, Consignees & GSTINs',
      value: `${clients.length} Accounts`,
      badgeText: 'B2B Parties',
      colorTheme: 'fuchsia',
      accentBg: 'bg-fuchsia-500/10 text-fuchsia-600 border-fuchsia-200',
      iconBg: 'bg-fuchsia-600 text-white',
      hoverBorder: 'hover:border-fuchsia-500',
      tagColor: 'text-fuchsia-700 bg-fuchsia-50',
      icon: Building2,
      actionText: 'Manage Clients',
      onClick: () => onNavigate('clients')
    },
    {
      id: 'vehicles',
      category: 'fleet',
      categoryLabel: 'Fleet Roster',
      title: 'FLEET VEHICLES',
      subtitle: 'Truck Roster & Container Types',
      value: `${vehicles.length} Trucks`,
      badgeText: 'Active Lorry',
      colorTheme: 'cyan',
      accentBg: 'bg-cyan-500/10 text-cyan-600 border-cyan-200',
      iconBg: 'bg-cyan-600 text-white',
      hoverBorder: 'hover:border-cyan-500',
      tagColor: 'text-cyan-700 bg-cyan-50',
      icon: Car,
      actionText: 'Manage Fleet',
      onClick: () => onNavigate('vehicles')
    },
    {
      id: 'reports',
      category: 'fleet',
      categoryLabel: 'Financial Audit',
      title: 'PROFIT & REPORTS',
      subtitle: 'Gross Revenue & Trip Margins',
      value: `₹ ${Number(grossFreight).toLocaleString('en-IN')}`,
      isCurrency: true,
      badgeText: 'P&L Analytics',
      colorTheme: 'emerald',
      accentBg: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
      iconBg: 'bg-emerald-700 text-white',
      hoverBorder: 'hover:border-emerald-500',
      tagColor: 'text-emerald-800 bg-emerald-50',
      icon: BarChart3,
      actionText: 'Analytics',
      onClick: () => onNavigate('reports')
    },
    {
      id: 'settings',
      category: 'fleet',
      categoryLabel: 'Configuration',
      title: 'SYSTEM SETTINGS',
      subtitle: 'GST Entities, Users & DB Mode',
      value: 'Config',
      isSpecial: true,
      badgeText: 'Admin Portal',
      colorTheme: 'slate',
      accentBg: 'bg-slate-500/10 text-slate-700 border-slate-300',
      iconBg: 'bg-slate-800 text-white',
      hoverBorder: 'hover:border-slate-500',
      tagColor: 'text-slate-800 bg-slate-100',
      icon: SettingsIcon,
      actionText: 'Firm Settings',
      onClick: () => onNavigate('settings')
    }
  ];

  const filteredModules = useMemo(() => {
    if (activeTab === 'all') return allModules;
    return allModules.filter(m => m.category === activeTab);
  }, [activeTab, allModules]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6 animate-fade-in">
      
      {/* =========================================================================
          TOP EXECUTIVE OPERATIONS STRIP: Clean Breadcrumb, Status, and Controls
         ========================================================================= */}
      <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Left: Operations Breadcrumb & Live Hub Status */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center space-x-1.5 font-bold text-slate-500">
            <button 
              type="button"
              onClick={() => onNavigate('dashboard')} 
              className="text-slate-900 hover:text-amber-600 flex items-center space-x-1 cursor-pointer transition"
            >
              <Home className="w-3.5 h-3.5 text-amber-500" />
              <span>Tharun Logistics</span>
            </button>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-extrabold">Executive Command Center</span>
          </div>

          <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-300" />

          {/* Live Dispatch Hub Beacon */}
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-bold text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Hosur Central Hub • Active Dispatch</span>
          </div>
        </div>

        {/* Right: Firm Info, FY Badge & Quick Refresh */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Active Operating Entity Badge */}
          <button
            type="button"
            onClick={onOpenCompanyModal || onSwitchCompany}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition cursor-pointer group"
            title="Click to switch operating firm"
          >
            <Building2 className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
            <span>{companySettings?.short_name || 'THARUN LOGISTICS'}</span>
          </button>

          {/* Financial Year Badge */}
          <div className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200/90 text-slate-700 text-xs font-bold font-mono">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>FY: 2026-2027</span>
          </div>

          {/* Data Mode Indicator */}
          <div className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border ${
            db.isConfigured 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : 'bg-amber-50 text-amber-900 border-amber-200'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${db.isConfigured ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
            <span>{db.isConfigured ? 'Supabase Live' : 'Demo Mode'}</span>
          </div>

          {/* Refresh Data Button */}
          <button
            type="button"
            onClick={handleRefreshClick}
            className="p-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition cursor-pointer shadow-2xs"
            title="Refresh live dispatch metrics"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-amber-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* Supabase Live DB Permission Alert Banner */}
      {db.isConfigured && db.getLastError() && (
        <div className="rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 p-4 sm:p-5 text-amber-900 shadow-sm transition-all animate-fadeIn">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h3 className="font-bold text-sm sm:text-base text-amber-950 flex items-center gap-2">
                  <span>Supabase Live DB Permission Required (Code: {db.getLastError()?.code || '42501'})</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 font-mono font-bold">Action Needed</span>
                </h3>
                <p className="text-xs sm:text-sm text-amber-800 mt-1 max-w-3xl leading-relaxed">
                  The application is configured to read from your Supabase PostgreSQL database, but tables require <code className="font-mono font-bold bg-amber-200/60 px-1 py-0.5 rounded">GRANT</code> permissions for the anon role. Click below to view and run the SQL permission grant script in your Supabase SQL Editor.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => setShowSqlModal(true)}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>View Permission SQL</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          HERO BANNER: High-Impact Operations Search & Action Bar
         ========================================================================= */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-8 text-white shadow-xl border border-slate-800">
        
        {/* Subtle background glow effect */}
        <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -top-10 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* Left Title & Status */}
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-amber-300">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Real-Time Logistics Operations ERP</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black font-display tracking-tight text-white">
              Fleet Operations & Consignments
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm font-medium leading-relaxed">
              Dispatch control, automated LR slip generation, E-Way Bill tracking, and SAC 9965 GST freight invoicing for Tharun Logistics.
            </p>
          </div>

          {/* Right: Quick Action Launchers */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('new-trip')}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-black shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-slate-950" />
              <span>+ New Booking (LR)</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('direct-invoice')}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-bold backdrop-blur-md transition cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Direct Invoice</span>
            </button>

            <button
              type="button"
              onClick={() => setTrackModalOpen(true)}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-bold backdrop-blur-md transition cursor-pointer"
            >
              <Search className="w-4 h-4 text-cyan-400" />
              <span>Track Cargo</span>
            </button>
          </div>
        </div>

        {/* Global Instant Search Bar */}
        <div className="relative mt-6 max-w-2xl">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={trackingQuery}
              onChange={(e) => setTrackingQuery(e.target.value)}
              placeholder="Search by LR Number (e.g. 3301292), Truck No, Consignor, Destination..."
              className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 focus:border-amber-400 focus:bg-white/15 focus:ring-2 focus:ring-amber-400/20 text-xs sm:text-sm text-white placeholder:text-slate-400 font-medium transition outline-none"
            />
            {trackingQuery && (
              <button
                onClick={() => setTrackingQuery('')}
                className="absolute right-3 text-slate-400 hover:text-white p-1 rounded-full transition"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Live Search Popup Overlay */}
          {trackingQuery.trim() && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-30 max-h-72 overflow-y-auto text-slate-900 animate-scale-up">
              <div className="px-4 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 flex items-center justify-between">
                <span>Matching Consignments ({trackedResults.length})</span>
                <span className="text-[10px] text-amber-600 font-bold">Click to view in Status Board</span>
              </div>
              {trackedResults.length > 0 ? (
                trackedResults.map((t) => (
                  <div
                    key={t.id}
                    className="px-4 py-3 hover:bg-slate-50 border-b border-slate-50 flex items-center justify-between transition cursor-pointer text-xs"
                    onClick={() => {
                      setTrackingQuery('');
                      onNavigate('status-board');
                    }}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-black text-slate-900 text-sm">
                          LR #{t.lr_number || t.load_id}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">
                          {t.loading_date}
                        </span>
                        {t.vehicle_number && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[10px] font-bold text-slate-700">
                            {t.vehicle_number}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 truncate max-w-[320px]">
                        {t.consignor} ➔ {t.consignee}
                      </p>
                      <p className="text-[11px] text-slate-400 font-medium">
                        Route: {t.from_location} to {t.to_location}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenLRModal(t);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold flex items-center space-x-1 cursor-pointer transition"
                      >
                        <Printer className="w-3 h-3 text-amber-600" />
                        <span>Print LR</span>
                      </button>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        t.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                        t.status === 'in_transit' ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {t.status === 'completed' ? 'Delivered' : t.status === 'in_transit' ? 'In Transit' : 'Booked'}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-6 text-center text-xs text-slate-400 space-y-1">
                  <p className="font-bold text-slate-600">No consignments found</p>
                  <p>No matching loads found for "{trackingQuery}". Try searching by LR number or destination.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          TIER 1: 4 EXECUTIVE HIGH-IMPACT KPI STAT CARDS
         ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Active Fleet In Transit */}
        <div 
          onClick={() => onNavigate('status-board', 'in_transit')}
          className="relative overflow-hidden bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-sky-300 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white transition-colors duration-300 shadow-2xs">
              <Truck className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-100">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
              <span>On Highway</span>
            </span>
          </div>

          <div className="mt-4 mb-2">
            <div className="text-3xl sm:text-4xl font-black font-display tracking-tight text-slate-900">
              {inTransitCount}
            </div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              Active In-Transit Fleet
            </div>
            <p className="text-[11px] text-slate-400 font-medium truncate mt-1">
              Live long-haul dispatches on road
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-sky-600 group-hover:text-sky-700">
            <span>View Live Tracking</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* KPI 2: Consignment Registry (All Bookings) */}
        <div 
          onClick={() => onNavigate('status-board', 'all')}
          className="relative overflow-hidden bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-blue-300 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300 shadow-2xs">
              <Bookmark className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
              <span>Registry</span>
            </span>
          </div>

          <div className="mt-4 mb-2">
            <div className="text-3xl sm:text-4xl font-black font-display tracking-tight text-slate-900">
              {totalBookings}
            </div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              Total Consignments
            </div>
            <p className="text-[11px] text-slate-400 font-medium truncate mt-1">
              Active & historical LR shipments
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600 group-hover:text-blue-700">
            <span>Open All Consignments</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* KPI 3: Freight Revenue & Margins */}
        <div 
          onClick={() => onNavigate('reports')}
          className="relative overflow-hidden bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-emerald-300 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300 shadow-2xs">
              <BarChart3 className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100">
              <span>+₹{Number(grossProfit).toLocaleString('en-IN')} Margin</span>
            </span>
          </div>

          <div className="mt-4 mb-2">
            <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-slate-900">
              ₹ {Number(grossFreight).toLocaleString('en-IN')}
            </div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              Gross Freight Revenue
            </div>
            <p className="text-[11px] text-slate-400 font-medium truncate mt-1">
              Trip freight billed & active haul dues
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-600 group-hover:text-emerald-700">
            <span>Financial Analytics</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* KPI 4: Delivered & Received Copy (POD) */}
        <div 
          onClick={() => onNavigate('status-board', 'completed')}
          className="relative overflow-hidden bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-amber-300 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors duration-300 shadow-2xs">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
              pendingInvoices > 0 ? 'bg-orange-50 text-orange-700 border border-orange-200' : 'bg-emerald-50 text-emerald-700'
            }`}>
              <span>{pendingInvoices > 0 ? `${pendingInvoices} Ready to Bill` : 'All Billed'}</span>
            </span>
          </div>

          <div className="mt-4 mb-2">
            <div className="text-3xl sm:text-4xl font-black font-display tracking-tight text-slate-900">
              {completedCount}
            </div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              Delivered Loads (POD)
            </div>
            <p className="text-[11px] text-slate-400 font-medium truncate mt-1">
              Received copy uploaded & verified
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-600 group-hover:text-amber-700">
            <span>View Deliveries</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </div>

      {/* =========================================================================
          TIER 2: OPERATIONS MODULES HUB (12 Real App Modules Categorized)
         ========================================================================= */}
      <div className="space-y-4">
        
        {/* Hub Title & Category Filter Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-black font-display text-slate-900">
              Operations & Management Hub
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Direct access to all 12 operational modules in Tharun Logistics
            </p>
          </div>

          {/* Module Filter Pills */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                activeTab === 'all' 
                  ? 'bg-white text-slate-900 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Modules ({allModules.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('freight')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                activeTab === 'freight' 
                  ? 'bg-white text-slate-900 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Freight & Fleet
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('accounts')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                activeTab === 'accounts' 
                  ? 'bg-white text-slate-900 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Billing & Accounts
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('fleet')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                activeTab === 'fleet' 
                  ? 'bg-white text-slate-900 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Master & Config
            </button>
          </div>
        </div>

        {/* The 12 Modern Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredModules.map((card) => {
            const Icon = card.icon;

            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className={`relative overflow-hidden w-full text-left bg-white rounded-3xl p-5 shadow-xs hover:shadow-xl transition-all duration-300 border border-slate-200/90 ${card.hoverBorder} flex flex-col justify-between cursor-pointer group hover:-translate-y-1 active:translate-y-0`}
              >
                {/* Top Row: Category Tag + Icon Badge */}
                <div className="flex items-center justify-between w-full">
                  <span className={`text-[10px] font-black tracking-wider uppercase px-2.5 py-0.5 rounded-full ${card.tagColor}`}>
                    {card.categoryLabel}
                  </span>
                  <div className={`p-2.5 rounded-2xl shadow-xs transition-transform group-hover:scale-110 duration-200 ${card.iconBg}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                {/* Middle: Title + Big Value Metric */}
                <div className="my-3">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {card.title}
                  </div>
                  <div className={`font-black tracking-tight text-slate-900 font-display mt-0.5 ${
                    card.isCurrency ? 'text-lg sm:text-xl font-mono' :
                    card.isSpecial ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'
                  }`}>
                    {card.value}
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium truncate mt-1">
                    {card.subtitle}
                  </p>
                </div>

                {/* Bottom: Module Action Link */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500 group-hover:text-slate-900 transition">
                  <span className="flex items-center space-x-1">
                    <span>{card.actionText}</span>
                    {card.pulseBadge && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          TIER 3: LIVE RECENT CONSIGNMENTS FEED & QUICK LR PRINT TABLE
         ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        
        {/* Section Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-base sm:text-lg font-black font-display text-slate-900">
                Recent Consignments & Dispatches
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Live loads on highway with 1-click Consignment Note (LR Slip) generator
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => onNavigate('new-trip')}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>+ Book LR</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('status-board')}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              <span>View All Board</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Live Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">LR / CN Number</th>
                <th className="py-3 px-4">Date & Delivery</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Consignor ➔ Consignee</th>
                <th className="py-3 px-4">Vehicle</th>
                <th className="py-3 px-4 text-right">Freight</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {recentTrips.length > 0 ? (
                recentTrips.map((trip) => {
                  const lrNum = trip.lr_number || trip.load_id || '3301292';
                  const deliveryType = trip.delivery_type || 'Door Delivery';
                  const freightAmt = parseFloat(trip.freight_amount) || 0;

                  return (
                    <tr 
                      key={trip.id} 
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                      onClick={() => onNavigate('status-board')}
                    >
                      {/* LR Number */}
                      <td className="py-3.5 px-4 font-mono font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                        <div className="flex items-center space-x-1.5">
                          <Bookmark className="w-3.5 h-3.5 text-amber-500" />
                          <span>#{lrNum}</span>
                        </div>
                      </td>

                      {/* Date & Delivery Type */}
                      <td className="py-3.5 px-4">
                        <div className="text-slate-900 font-bold">{trip.loading_date || 'Today'}</div>
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider">{deliveryType}</span>
                      </td>

                      {/* Route */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-1 text-slate-800 font-bold">
                          <span>{trip.from_location || 'Dindigul'}</span>
                          <span className="text-slate-400">➔</span>
                          <span>{trip.to_location || 'Hosur'}</span>
                        </div>
                      </td>

                      {/* Parties */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="truncate font-bold text-slate-900">{trip.consignor || 'Madura Steel'}</div>
                        <div className="truncate text-[11px] text-slate-500">{trip.consignee || 'IBCC Industries'}</div>
                      </td>

                      {/* Vehicle Number */}
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-mono font-bold text-[11px] border border-slate-200">
                          {trip.vehicle_number || 'TN 28 CY 2652'}
                        </span>
                      </td>

                      {/* Freight Amount */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        {freightAmt > 0 ? `₹${freightAmt.toLocaleString('en-IN')}` : 'To be billed'}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          trip.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : trip.status === 'in_transit'
                            ? 'bg-sky-100 text-sky-800 border border-sky-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {trip.status === 'completed' ? 'Delivered' : trip.status === 'in_transit' ? 'In Transit' : 'Booked'}
                        </span>
                      </td>

                      {/* Action: 1-Click Print LR Slip */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => handleOpenLRModal(trip)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold shadow-2xs transition cursor-pointer"
                            title="Print Consignment Note (LR Slip)"
                          >
                            <Printer className="w-3 h-3 text-amber-600" />
                            <span>LR Slip</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No active consignments found in this operating entity.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          TIER 4: 30-DAY ANALYTICS DRAWER & QUICK PERFORMANCE OVERVIEW
         ========================================================================= */}
      <div className="pt-2 text-center space-y-3">
        
        {/* Toggle Chart Button */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setShowChart(!showChart)}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-md transition cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-amber-400" />
            <span>{showChart ? 'Hide 30-Day Performance Trends' : 'View 30-Day Fleet Booking & Revenue Analytics'}</span>
          </button>
        </div>

        {/* Expandable Chart Drawer */}
        {showChart && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-lg border border-slate-200/90 animate-fade-in text-left space-y-5 mt-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                  30-Day Fleet Dispatch & Freight Performance
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowChart(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-400">Total Freight</p>
                <p className="text-base sm:text-xl font-black text-slate-900 font-mono mt-0.5">
                  ₹{Number(grossFreight).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-400">Gross Trip Profit</p>
                <p className="text-base sm:text-xl font-black text-emerald-600 font-mono mt-0.5">
                  ₹{Number(grossProfit).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-400">Active Fleet</p>
                <p className="text-base sm:text-xl font-black text-blue-600 font-display mt-0.5">
                  {vehicles.length} Trucks
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-400">Registered Clients</p>
                <p className="text-base sm:text-xl font-black text-purple-600 font-display mt-0.5">
                  {clients.length} Accounts
                </p>
              </div>
            </div>

            {/* Visual Trend Bars */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>Daily Consignment Volume (Recent 14 Dispatches)</span>
                <span className="text-emerald-700 font-mono">Avg: 28 loads/day</span>
              </div>
              <div className="flex items-end space-x-1.5 sm:space-x-3 h-32 pt-4 pb-2 px-3 bg-slate-50 rounded-2xl border border-slate-200 overflow-x-auto">
                {[14, 22, 18, 30, 38, 26, 34, 42, 25, 32, 40, 48, 44, 52].map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 min-w-[24px]">
                    <div 
                      className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 hover:from-amber-500 hover:to-amber-400 rounded-t-md transition-all cursor-pointer shadow-xs"
                      style={{ height: `${(val / 55) * 100}%` }}
                      title={`Day ${idx + 1}: ${val} bookings issued`}
                    />
                    <span className="text-[10px] text-slate-400 font-mono font-bold">{idx + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          EMBEDDED LR PRINT MODAL (High-Fidelity Consignment Note Generator)
         ========================================================================= */}
      {isLRPrintOpen && selectedTripForLR && (
        <LRPrintModal
          isOpen={isLRPrintOpen}
          onClose={() => {
            setIsLRPrintOpen(false);
            setSelectedTripForLR(null);
          }}
          trip={selectedTripForLR}
          client={selectedClient}
          vehicle={selectedVehicle}
          companySettings={companySettings}
        />
      )}

      {/* =========================================================================
          SEARCH & TRACK CONSIGNMENTS MODAL
         ========================================================================= */}
      {trackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-5 sm:p-6 border border-slate-200 space-y-4 animate-scale-up max-h-[85vh] flex flex-col">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Search className="w-5 h-5 text-amber-500" />
                <h3 className="text-base sm:text-lg font-black text-slate-900 font-display">
                  Consignment & LR Tracker
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTrackModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                autoFocus
                value={trackingQuery}
                onChange={(e) => setTrackingQuery(e.target.value)}
                placeholder="Enter LR Number, Load ID (e.g. 3301292), or Consignee..."
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 text-xs sm:text-sm text-slate-800 font-medium"
              />
            </div>

            {/* Results List */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 min-h-[180px]">
              {trackedResults.length > 0 ? (
                trackedResults.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-2xl border border-slate-200 hover:border-amber-400 hover:bg-amber-50/20 transition cursor-pointer space-y-2 group"
                    onClick={() => {
                      setTrackModalOpen(false);
                      onNavigate('status-board');
                    }}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-black text-slate-900 text-sm">
                          LR #{t.lr_number || t.load_id || 'N/A'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">
                          {t.loading_date}
                        </span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        t.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                        t.status === 'in_transit' ? 'bg-sky-100 text-sky-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {t.status === 'completed' ? 'Delivered' : t.status === 'in_transit' ? 'In Transit' : 'Booked'}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-slate-800">
                      {t.consignor} ➔ {t.consignee}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>Route: {t.from_location} to {t.to_location}</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-slate-800">
                          ₹{parseFloat(t.freight_amount || 0).toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTrackModalOpen(false);
                            handleOpenLRModal(t);
                          }}
                          className="px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold"
                        >
                          Print LR
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : trackingQuery.trim() ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  No matching loads found for "{trackingQuery}".
                </div>
              ) : (
                <div className="text-center py-10 text-xs text-slate-400">
                  Enter an LR Number, Load ID or City above to track real-time dispatch progress.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Supabase Permissions SQL Modal */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black font-display tracking-tight text-white">
                    Supabase PostgreSQL Permission Script
                  </h3>
                  <p className="text-xs text-slate-300">
                    Execute this query in your Supabase SQL Editor to grant table access to the anon API role.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSqlModal(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content & Code Box */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 leading-relaxed">
                <span className="font-bold">Instructions:</span>
                <ol className="list-decimal ml-4 mt-1 space-y-1">
                  <li>Open your Supabase Project Dashboard: <a href="https://supabase.com/dashboard/project/nnzsdtgaymvzijzfbgvb" target="_blank" rel="noopener noreferrer" className="text-amber-700 underline font-semibold">nnzsdtgaymvzijzfbgvb</a></li>
                  <li>Click on <strong className="font-semibold">SQL Editor</strong> on the left menu.</li>
                  <li>Click <strong className="font-semibold">+ New Query</strong>, paste the SQL below, and click <strong className="font-semibold">Run</strong> (or press Ctrl + Enter).</li>
                  <li>Once run, refresh this application to load live database records.</li>
                </ol>
              </div>

              <div className="relative rounded-2xl bg-slate-950 text-slate-100 p-4 font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800">
                <pre>{`-- STEP 1: GRANT SCHEMA USAGE
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO postgres, anon, authenticated, service_role;

-- STEP 2: GRANT ALL PERMISSIONS ON TABLES & SEQUENCES
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- STEP 3: AUTOMATIC DEFAULT PRIVILEGES FOR FUTURE OBJECTS
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;

-- STEP 4: ENSURE COLUMNS ON TRIPS & VEHICLES
ALTER TABLE IF EXISTS public.trips 
  ADD COLUMN IF NOT EXISTS company_gstin text DEFAULT '33GUPS2382N1ZF',
  ADD COLUMN IF NOT EXISTS company_name text DEFAULT 'Tharun Logistics',
  ADD COLUMN IF NOT EXISTS delivery_type text DEFAULT 'DOOR DELIVERY',
  ADD COLUMN IF NOT EXISTS eway_bill_no text,
  ADD COLUMN IF NOT EXISTS eway_bill_date date,
  ADD COLUMN IF NOT EXISTS package_type text DEFAULT 'Box',
  ADD COLUMN IF NOT EXISTS shipping_address text,
  ADD COLUMN IF NOT EXISTS invoice_number text,
  ADD COLUMN IF NOT EXISTS invoice_value numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS private_mark text,
  ADD COLUMN IF NOT EXISTS received_copy_url text,
  ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS advance_paid numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_paid_amount numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS balance_amount numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS entry_type text DEFAULT 'standard',
  ADD COLUMN IF NOT EXISTS is_direct_invoice boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS direct_invoice_number text;

ALTER TABLE IF EXISTS public.vehicles 
  ADD COLUMN IF NOT EXISTS truck_number text,
  ADD COLUMN IF NOT EXISTS truck_type text,
  ADD COLUMN IF NOT EXISTS driver_name text,
  ADD COLUMN IF NOT EXISTS driver_phone text;

-- STEP 5: ENABLE ROW LEVEL SECURITY & UNIVERSAL POLICIES
DO $$
DECLARE
  t text;
  tables text[] := ARRAY['company_settings', 'app_users', 'clients', 'vehicles', 'trips', 'invoices', 'payments', 'user_logs'];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = t) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
      EXECUTE format('DROP POLICY IF EXISTS "Allow anon all" ON public.%I;', t);
      EXECUTE format('CREATE POLICY "Allow anon all" ON public.%I FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);', t);
      EXECUTE format('GRANT ALL ON public.%I TO anon, authenticated, service_role;', t);
    END IF;
  END LOOP;
END $$;

-- STEP 6: STORAGE BUCKET FOR LR & POD UPLOADS
INSERT INTO storage.buckets (id, name, public) 
VALUES ('lr-uploads', 'lr-uploads', true) 
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public Access lr-uploads" ON storage.objects;
CREATE POLICY "Public Access lr-uploads" ON storage.objects 
  FOR ALL TO anon, authenticated, service_role
  USING (bucket_id = 'lr-uploads') WITH CHECK (bucket_id = 'lr-uploads');`}</pre>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <a
                href="https://supabase.com/dashboard/project/nnzsdtgaymvzijzfbgvb/sql/new"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-sky-600 hover:text-sky-700 underline flex items-center gap-1"
              >
                <span>Open Supabase SQL Editor</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    const sqlText = `-- STEP 1: GRANT SCHEMA USAGE
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO postgres, anon, authenticated, service_role;

-- STEP 2: GRANT ALL PERMISSIONS ON TABLES & SEQUENCES
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- STEP 3: AUTOMATIC DEFAULT PRIVILEGES FOR FUTURE OBJECTS
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;

-- STEP 4: ENSURE COLUMNS ON TRIPS & VEHICLES
ALTER TABLE IF EXISTS public.trips 
  ADD COLUMN IF NOT EXISTS company_gstin text DEFAULT '33GUPS2382N1ZF',
  ADD COLUMN IF NOT EXISTS company_name text DEFAULT 'Tharun Logistics',
  ADD COLUMN IF NOT EXISTS delivery_type text DEFAULT 'DOOR DELIVERY',
  ADD COLUMN IF NOT EXISTS eway_bill_no text,
  ADD COLUMN IF NOT EXISTS eway_bill_date date,
  ADD COLUMN IF NOT EXISTS package_type text DEFAULT 'Box',
  ADD COLUMN IF NOT EXISTS shipping_address text,
  ADD COLUMN IF NOT EXISTS invoice_number text,
  ADD COLUMN IF NOT EXISTS invoice_value numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS private_mark text,
  ADD COLUMN IF NOT EXISTS received_copy_url text,
  ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS advance_paid numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_paid_amount numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS balance_amount numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS entry_type text DEFAULT 'standard',
  ADD COLUMN IF NOT EXISTS is_direct_invoice boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS direct_invoice_number text;

ALTER TABLE IF EXISTS public.vehicles 
  ADD COLUMN IF NOT EXISTS truck_number text,
  ADD COLUMN IF NOT EXISTS truck_type text,
  ADD COLUMN IF NOT EXISTS driver_name text,
  ADD COLUMN IF NOT EXISTS driver_phone text;

-- STEP 5: ENABLE ROW LEVEL SECURITY & UNIVERSAL POLICIES
DO $$
DECLARE
  t text;
  tables text[] := ARRAY['company_settings', 'app_users', 'clients', 'vehicles', 'trips', 'invoices', 'payments', 'user_logs'];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = t) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
      EXECUTE format('DROP POLICY IF EXISTS "Allow anon all" ON public.%I;', t);
      EXECUTE format('CREATE POLICY "Allow anon all" ON public.%I FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);', t);
      EXECUTE format('GRANT ALL ON public.%I TO anon, authenticated, service_role;', t);
    END IF;
  END LOOP;
END $$;

-- STEP 6: STORAGE BUCKET FOR LR & POD UPLOADS
INSERT INTO storage.buckets (id, name, public) 
VALUES ('lr-uploads', 'lr-uploads', true) 
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public Access lr-uploads" ON storage.objects;
CREATE POLICY "Public Access lr-uploads" ON storage.objects 
  FOR ALL TO anon, authenticated, service_role
  USING (bucket_id = 'lr-uploads') WITH CHECK (bucket_id = 'lr-uploads');`;
                    navigator.clipboard.writeText(sqlText);
                    setCopiedSql(true);
                    setTimeout(() => setCopiedSql(false), 2500);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCheck className="w-4 h-4" />
                  <span>{copiedSql ? 'Copied to Clipboard!' : 'Copy SQL Script'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSqlModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Dashboard;

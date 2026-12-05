import React, { useState, useMemo } from 'react';
import {
  Home,
  Search,
  X,
  TrendingUp,
  Printer,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  CheckCheck,
  AlertCircle,
  BarChart2
} from 'lucide-react';
import { db } from '../services/db';
import { LRPrintModal } from './LRPrintModal';

/* =========================================================================
   EXACT SILHOUETTE ICONS MATCHING DASHBOARD DESIGN
   ========================================================================= */
const BookmarkSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#1a1a1a] shrink-0">
    <path d="M6 2a2 2 0 0 0-2 2v17.5a.5.5 0 0 0 .79.41L12 16.75l7.21 5.16a.5.5 0 0 0 .79-.41V4a2 2 0 0 0-2-2H6z" />
  </svg>
);

const TruckSideSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-9 h-9 fill-[#1a1a1a] shrink-0">
    <path d="M1 5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v3h3.38a2 2 0 0 1 1.66.89l1.79 2.68c.11.17.17.36.17.56V16a1 1 0 0 1-1 1h-1.18a3 3 0 0 1-5.64 0H9.82a3 3 0 0 1-5.64 0H2a1 1 0 0 1-1-1V5zm15 5v3h4.5l-1.33-2H16zm-9 7.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
  </svg>
);

const LorryFrontSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#1a1a1a] shrink-0">
    <path d="M6 3a3 3 0 0 0-3 3v9a3 3 0 0 0 2 2.83V20a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1h6v1a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2.17A3 3 0 0 0 21 15V6a3 3 0 0 0-3-3H6zm1 3h10a1 1 0 0 1 1 1v4H6V7a1 1 0 0 1 1-1zm-.5 9.5a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0zm9 0a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0z" />
  </svg>
);

const LedgerBookSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#1a1a1a] shrink-0">
    <path d="M6 2h12a2 2 0 0 1 2 2v14.5a.5.5 0 0 1-.5.5H7.25A2.25 2.25 0 0 0 5 21.25V4a2 2 0 0 1 1-1.73V2zm2 4v2h8V6H8zm0 4v2h8v-2H8zm-2.5 8.5a.75.75 0 0 0 0 1.5H19v-1.5H5.5z" />
  </svg>
);

const ClockSolidSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0">
    <circle cx="12" cy="12" r="10" fill="#1a1a1a" />
    <path d="M12 6.5v5.8l3.8 2.2" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

const ClockOutlineSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0">
    <circle cx="12" cy="12" r="9" stroke="#1a1a1a" strokeWidth="2.2" fill="none" />
    <path d="M12 7.5V12l3.2 2" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

const CheckCircleRingSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0">
    <circle cx="12" cy="12" r="9.2" stroke="#1a1a1a" strokeWidth="2.3" fill="none" />
    <path d="M8.3 12.2l2.5 2.5 5-5.2" stroke="#1a1a1a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

const RecycleStatusSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#1a1a1a] shrink-0">
    <path d="M10.4 3.4a2 2 0 0 1 3.46 0l1.9 3.3 1.72-1-1.2 4.92-4.88-1.41 1.65-.95-1.92-3.34-2.1 3.63-2.6-1.5 3.97-3.65zm8.1 7.9 2.13 3.7a2 2 0 0 1-1.73 3h-3.82v1.9l-3.66-3.4 3.66-3.4v1.9h3.4l-1.97-3.42 1.99-.28zm-13.6 3.7 1.96-3.4-1.7-1 4.86-1.45 1.24 4.9-1.68-.97-1.95 3.38h4.18v3H6.63a2 2 0 0 1-1.73-3v-.46z" />
  </svg>
);

const PadlockSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#1a1a1a] shrink-0">
    <path d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1zm2 0h6V7a3 3 0 0 0-6 0v3z" />
  </svg>
);

const DocumentSilhouette = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0">
    <path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="none" stroke="#1a1a1a" strokeWidth="2" strokeLinejoin="round" />
    <path d="M14 2v5h5" fill="none" stroke="#1a1a1a" strokeWidth="2" strokeLinejoin="round" />
    <path d="M8 11h8M8 14.5h8M8 18h5" stroke="#1a1a1a" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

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
  onRefresh,
  openTrackTrigger = 0
}) {
  const [showChart, setShowChart] = useState(false);
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [trackingQuery, setTrackingQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  React.useEffect(() => {
    if (openTrackTrigger > 0) {
      setTrackModalOpen(true);
    }
  }, [openTrackTrigger]);

  // LR Print Modal & SQL Alert Modal state
  const [selectedTripForLR, setSelectedTripForLR] = useState(null);
  const [isLRPrintOpen, setIsLRPrintOpen] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    if (onRefresh) {
      await onRefresh();
    }
    setTimeout(() => setIsRefreshing(false), 600);
  };

  // =========================================================================
  // LIVE METRICS COMPUTED FROM SUPABASE DATASET
  // =========================================================================
  const isPTL = (t) => {
    const dt = String(t.delivery_type || '').toUpperCase();
    return dt.includes('PTL') || dt.includes('PART');
  };

  const ptlTrips = useMemo(() => trips.filter(isPTL), [trips]);
  const ftlTrips = useMemo(() => trips.filter(t => !isPTL(t)), [trips]);

  const totalBookings = metrics.totalTrips !== undefined ? metrics.totalTrips : trips.length;
  const inTransitPTL = ptlTrips.filter(t => t.status === 'in_transit').length;
  const lorryArrivalCount = trips.filter(t => t.status === 'booked').length;
  const inTransitFTL = ftlTrips.filter(t => t.status === 'in_transit').length;

  const invoicesCount = invoices.length;
  const pendingInvoices = trips.filter(t => !t.invoiced).length;

  const pendingDeliveriesPTL = ptlTrips.filter(t => t.status !== 'completed').length;
  const deliveredPTL = ptlTrips.filter(t => t.status === 'completed').length;

  const pendingDeliveriesFTL = ftlTrips.filter(t => t.status !== 'completed').length;
  const deliveredFTL = ftlTrips.filter(t => t.status === 'completed').length;

  const completedCount = metrics.completedCount !== undefined ? metrics.completedCount : trips.filter(t => t.status === 'completed').length;

  // E-Way bill expiry count within 2 days
  const ewayExpiringSoon = useMemo(() => {
    const now = new Date();
    const twoDaysMs = 2 * 24 * 60 * 60 * 1000;
    return trips.filter(t => {
      if (t.status === 'completed' || !t.eway_bill_date) return false;
      const exp = new Date(t.eway_bill_date);
      if (isNaN(exp.getTime())) return false;
      const diff = exp.getTime() - now.getTime();
      return diff >= 0 && diff <= twoDaysMs;
    }).length;
  }, [trips]);

  // Advance bookings (PTL & FTL)
  const ptlBooked = ptlTrips.filter(t => t.status === 'booked');
  const ptlBookedPaid = ptlBooked.filter(t => (parseFloat(t.advance_paid) || 0) > 0).length;
  const ftlBooked = ftlTrips.filter(t => t.status === 'booked');
  const ftlBookedPaid = ftlBooked.filter(t => (parseFloat(t.advance_paid) || 0) > 0).length;

  // Vehicle & Driver Document Expiry
  const { vehExpired, vehExpiring30 } = useMemo(() => {
    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    let expired = 0;
    let in30 = 0;
    vehicles.forEach(v => {
      const dates = [v.insurance_expiry, v.fitness_expiry, v.permit_expiry, v.puc_expiry].filter(Boolean);
      dates.forEach(d => {
        const dt = new Date(d);
        if (!isNaN(dt.getTime())) {
          if (dt < now) expired++;
          else if (dt <= thirtyDays) in30++;
        }
      });
    });
    return { vehExpired: expired, vehExpiring30: in30 };
  }, [vehicles]);

  const grossFreight = metrics.totalFreight !== undefined ? metrics.totalFreight : trips.reduce((acc, t) => acc + (parseFloat(t.freight_amount) || 0), 0);
  const grossProfit = metrics.totalProfit !== undefined ? metrics.totalProfit : trips.reduce((acc, t) => acc + (parseFloat(t.profit) || 0), 0);

  // 30-day live chart series from trips
  const chartDays = useMemo(() => {
    const today = new Date();
    const map = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().split('T')[0];
      map[key] = 0;
    }
    trips.forEach(t => {
      const dateStr = (t.loading_date || t.created_at || '').split('T')[0];
      if (map[dateStr] !== undefined) {
        map[dateStr] += 1;
      }
    });
    return Object.entries(map).map(([date, count]) => ({ date, count }));
  }, [trips]);

  const maxChartCount = Math.max(1, ...chartDays.map(d => d.count));

  // Search results for Track Your Bookings modal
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
      (t.vehicle?.vehicle_number && t.vehicle.vehicle_number.toLowerCase().includes(q)) ||
      (t.vehicle_number && t.vehicle_number.toLowerCase().includes(q))
    ).slice(0, 10);
  }, [trackingQuery, trips]);

  const handleOpenLRModal = (trip) => {
    setSelectedTripForLR(trip);
    setIsLRPrintOpen(true);
  };

  const selectedClient = useMemo(() => {
    if (!selectedTripForLR) return null;
    return clients.find(c => c.id === selectedTripForLR.client_id || c.name === selectedTripForLR.consignor) || selectedTripForLR.client || null;
  }, [selectedTripForLR, clients]);

  const selectedVehicle = useMemo(() => {
    if (!selectedTripForLR) return null;
    return vehicles.find(v => v.id === selectedTripForLR.vehicle_id || v.vehicle_number === selectedTripForLR.vehicle_number) || selectedTripForLR.vehicle || null;
  }, [selectedTripForLR, vehicles]);

  const companyNameLabel = (companySettings?.short_name || companySettings?.company_name || 'THARUN LOGISTICS').toUpperCase();

  // =========================================================================
  // EXACT 16 DASHBOARD CARDS IN 4x4 ORDER
  // =========================================================================
  const dashboardCards = [
    // ROW 1
    {
      id: 'all-bookings',
      title: 'ALL BOOKINGS',
      value: totalBookings,
      borderColor: 'border-l-[#1d6fe6]',
      titleColor: 'text-[#1d6fe6]',
      icon: <BookmarkSilhouette />,
      onClick: () => onNavigate('status-board', 'all')
    },
    {
      id: 'in-transit-ptl',
      title: 'IN TRANSIT (PTL)',
      value: inTransitPTL,
      borderColor: 'border-l-[#1ca350]',
      titleColor: 'text-[#1ca350]',
      icon: <TruckSideSilhouette />,
      onClick: () => onNavigate('status-board', 'in_transit')
    },
    {
      id: 'lorry-arrival',
      title: 'LORRY ARRIVAL',
      value: lorryArrivalCount,
      borderColor: 'border-l-[#1d6fe6]',
      titleColor: 'text-[#1d6fe6]',
      icon: <LorryFrontSilhouette />,
      onClick: () => onNavigate('status-board', 'booked')
    },
    {
      id: 'in-transit-ftl',
      title: 'IN TRANSIT (FTL)',
      value: inTransitFTL,
      borderColor: 'border-l-[#1d6fe6]',
      titleColor: 'text-[#1d6fe6]',
      icon: <TruckSideSilhouette />,
      onClick: () => onNavigate('status-board', 'in_transit')
    },

    // ROW 2
    {
      id: 'invoices',
      title: 'INVOICES',
      value: invoicesCount,
      borderColor: 'border-l-[#1ca350]',
      titleColor: 'text-[#1ca350]',
      icon: <LedgerBookSilhouette />,
      onClick: () => onNavigate('invoices')
    },
    {
      id: 'pending-invoices',
      title: 'PENDING INVOICES',
      value: pendingInvoices,
      borderColor: 'border-l-[#f5a600]',
      titleColor: 'text-[#f5a600]',
      icon: <LedgerBookSilhouette />,
      onClick: () => onNavigate('invoices')
    },
    {
      id: 'pending-deliveries-ptl',
      title: 'PENDING DELIVERIES (PTL)',
      value: pendingDeliveriesPTL,
      borderColor: 'border-l-[#f5a600]',
      titleColor: 'text-[#f5a600]',
      icon: <ClockSolidSilhouette />,
      onClick: () => onNavigate('status-board', 'in_transit')
    },
    {
      id: 'delivered-ptl',
      title: 'DELIVERED (PTL)',
      value: deliveredPTL,
      borderColor: 'border-l-[#1ca350]',
      titleColor: 'text-[#1ca350]',
      icon: <CheckCircleRingSilhouette />,
      onClick: () => onNavigate('status-board', 'completed')
    },

    // ROW 3
    {
      id: 'pending-deliveries-ftl',
      title: 'PENDING DELIVERIES (FTL)',
      value: pendingDeliveriesFTL,
      borderColor: 'border-l-[#f5a600]',
      titleColor: 'text-[#f5a600]',
      icon: <ClockSolidSilhouette />,
      onClick: () => onNavigate('status-board', 'in_transit')
    },
    {
      id: 'delivered-ftl',
      title: 'DELIVERED (FTL)',
      value: deliveredFTL,
      borderColor: 'border-l-[#1ca350]',
      titleColor: 'text-[#1ca350]',
      icon: <CheckCircleRingSilhouette />,
      onClick: () => onNavigate('status-board', 'completed')
    },
    {
      id: 'delivery-status',
      title: 'DELIVERY STATUS',
      value: `${completedCount} of ${totalBookings}`,
      borderColor: 'border-l-[#1ca350]',
      titleColor: 'text-[#1ca350]',
      icon: <RecycleStatusSilhouette />,
      onClick: () => onNavigate('status-board', 'all')
    },
    {
      id: 'eway-bill-expiry',
      title: 'EWAY BILL EXPIRY',
      value: `${ewayExpiringSoon} in 2 days`,
      borderColor: 'border-l-[#e02424]',
      titleColor: 'text-[#e02424]',
      icon: <ClockOutlineSilhouette />,
      onClick: () => onNavigate('status-board', 'in_transit')
    },

    // ROW 4
    {
      id: 'advance-booking-ptl',
      title: 'ADVANCE BOOKING (PTL)',
      value: `${ptlBookedPaid} of ${ptlBooked.length}`,
      borderColor: 'border-l-[#e02424]',
      titleColor: 'text-[#e02424]',
      icon: <PadlockSilhouette />,
      onClick: () => onNavigate('payments')
    },
    {
      id: 'advance-booking-ftl',
      title: 'ADVANCE BOOKING (FTL)',
      value: `${ftlBookedPaid} of ${ftlBooked.length}`,
      borderColor: 'border-l-[#e02424]',
      titleColor: 'text-[#e02424]',
      icon: <PadlockSilhouette />,
      onClick: () => onNavigate('payments')
    },
    {
      id: 'vehicle-document-expiry',
      title: 'VEHICLE DOCUMENT EXPIRY',
      value: `Expired ${vehExpired} & ${vehExpiring30} in 30 Days`,
      isSmallValue: true,
      borderColor: 'border-l-[#e02424]',
      titleColor: 'text-[#e02424]',
      icon: <DocumentSilhouette />,
      onClick: () => onNavigate('vehicles')
    },
    {
      id: 'driver-document-expiry',
      title: 'DRIVER DOCUMENT EXPIRY',
      value: 'Expired 0 & 0 in 30 Days',
      isSmallValue: true,
      borderColor: 'border-l-[#e02424]',
      titleColor: 'text-[#e02424]',
      icon: <DocumentSilhouette />,
      onClick: () => onNavigate('vehicles')
    }
  ];

  return (
    <div className="w-full max-w-[1160px] mx-auto px-3 sm:px-5 pt-3 pb-10">

      {/* =========================================================================
          BREADCRUMB & RIGHT QUICK ACTION BADGES
         ========================================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="text-[12px] text-slate-600 flex items-center space-x-1.5">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-[#1a73e8] hover:underline font-medium cursor-pointer"
          >
            Home
          </button>
          <span className="text-slate-500">»</span>
          <span className="text-slate-600">Dashboard</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenCompanyModal || onSwitchCompany}
            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-[3px] bg-[#1572e8] hover:bg-[#1160c6] text-white text-[10.5px] font-bold uppercase shadow-2xs transition cursor-pointer"
            title="Switch Operating Firm"
          >
            <Home className="w-3 h-3" />
            <span>{companyNameLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setTrackModalOpen(true)}
            className="inline-flex items-center px-2.5 py-1 rounded-[3px] bg-[#179db2] hover:bg-[#138496] text-white text-[10.5px] font-semibold shadow-2xs transition cursor-pointer"
          >
            Track Your Bookings
          </button>

          <span className="inline-flex items-center px-2.5 py-1 rounded-[3px] bg-[#21a647] text-white text-[10.5px] font-semibold shadow-2xs">
            FY: 2026-2027
          </span>
        </div>
      </div>

      {/* =========================================================================
          DASHBOARD HEADING + REFRESH ICON
         ========================================================================= */}
      <div className="flex items-center space-x-2 mb-4">
        <h1 className="text-[22px] font-normal text-[#2b2d30] tracking-tight leading-none">
          Dashboard
        </h1>
        <button
          type="button"
          onClick={handleRefreshClick}
          title="Refresh Dashboard"
          className="text-[#111] hover:text-[#109e63] transition cursor-pointer p-0.5"
        >
          <svg
            viewBox="0 0 24 24"
            className={`w-5 h-5 fill-current ${isRefreshing ? 'animate-spin text-[#109e63]' : ''}`}
          >
            <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
          </svg>
        </button>
      </div>

      {/* Supabase Live DB Permission Alert Banner (if error exists) */}
      {db.isConfigured && db.getLastError() && (
        <div className="mb-4 rounded-md bg-amber-50 border border-amber-300 p-3 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Supabase Permission Notice:</strong> Run grant SQL if database reads fail ({db.getLastError()?.code || '42501'}).
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowSqlModal(true)}
            className="px-3 py-1 rounded bg-amber-600 text-white font-semibold hover:bg-amber-700 cursor-pointer self-start sm:self-auto"
          >
            View Permission SQL
          </button>
        </div>
      )}

      {/* =========================================================================
          4x4 GRID OF 16 CLASSIC ERP STAT CARDS
         ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {dashboardCards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            className={`bg-white rounded-[6px] border border-slate-200/80 border-l-[3.5px] ${card.borderColor} shadow-[0_2px_6px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.11)] transition-all px-4 py-3.5 flex items-center justify-between text-left cursor-pointer min-h-[78px]`}
          >
            <div className="min-w-0 pr-2">
              <div className={`text-[10.5px] font-bold uppercase tracking-wide mb-1.5 leading-tight ${card.titleColor}`}>
                {card.title}
              </div>
              <div
                className={`font-bold text-[#111827] leading-tight ${
                  card.isSmallValue ? 'text-[12.5px] whitespace-nowrap' : 'text-[18px]'
                }`}
              >
                {card.value}
              </div>
            </div>
            {card.icon}
          </button>
        ))}
      </div>

      {/* =========================================================================
          IMPORTANT LINKS & LAST 30 DAYS BOOKING CHART BUTTON
         ========================================================================= */}
      <div className="mt-7">
        <h2 className="text-center text-[15px] font-normal text-[#2b2d30] mb-3">
          Important Links
        </h2>

        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setShowChart(!showChart)}
            className="inline-flex items-stretch rounded-[3px] overflow-hidden shadow-xs cursor-pointer group"
          >
            <span className="bg-[#18b37b] group-hover:bg-[#149a69] text-white text-[12px] font-medium px-3 py-1.5 flex items-center transition">
              Last 30 Days Booking Chart
            </span>
            <span className="bg-[#118d60] group-hover:bg-[#0e7851] text-white px-2 flex items-center justify-center transition">
              <BarChart2 className="w-4 h-4" />
            </span>
          </button>
        </div>

        {/* Expandable 30-Day Booking Chart Panel */}
        {showChart && (
          <div className="mt-4 bg-white rounded-[6px] border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-[#109e63]" />
                <h3 className="text-sm font-bold text-slate-800">
                  Last 30 Days Booking Chart ({totalBookings} Total Bookings)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowChart(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div className="p-3 rounded bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-500">Total Bookings</p>
                <p className="text-base font-bold text-slate-900 mt-0.5">{totalBookings}</p>
              </div>
              <div className="p-3 rounded bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-500">Gross Freight</p>
                <p className="text-base font-bold text-slate-900 mt-0.5">₹{Number(grossFreight).toLocaleString('en-IN')}</p>
              </div>
              <div className="p-3 rounded bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-500">Gross Profit</p>
                <p className="text-base font-bold text-emerald-700 mt-0.5">₹{Number(grossProfit).toLocaleString('en-IN')}</p>
              </div>
              <div className="p-3 rounded bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-500">Vehicles / Clients</p>
                <p className="text-base font-bold text-blue-700 mt-0.5">{vehicles.length} / {clients.length}</p>
              </div>
            </div>

            <div className="flex items-end space-x-1 h-32 pt-4 pb-2 px-2 bg-slate-50 rounded border border-slate-200 overflow-x-auto">
              {chartDays.map((item) => {
                const pct = item.count > 0 ? Math.max(12, Math.round((item.count / maxChartCount) * 100)) : 4;
                return (
                  <div key={item.date} className="flex-1 flex flex-col items-center justify-end h-full min-w-[14px]" title={`${item.date}: ${item.count} bookings`}>
                    <div
                      className={`w-full rounded-t-xs transition-all ${item.count > 0 ? 'bg-[#109e63] hover:bg-[#1572e8]' : 'bg-slate-200'}`}
                      style={{ height: `${pct}%` }}
                    />
                    <span className="text-[9px] text-slate-500 mt-1">{item.date.slice(8)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          EMBEDDED LR PRINT MODAL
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
          TRACK YOUR BOOKINGS MODAL
         ========================================================================= */}
      {trackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-5 border border-slate-200 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Search className="w-4 h-4 text-[#179db2]" />
                <h3 className="text-base font-bold text-slate-900">Track Your Bookings</h3>
              </div>
              <button
                type="button"
                onClick={() => setTrackModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
              <input
                type="text"
                autoFocus
                value={trackingQuery}
                onChange={(e) => setTrackingQuery(e.target.value)}
                placeholder="Search by LR Number, Vehicle Number, Client, From or To location..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:border-[#109e63] focus:outline-none text-xs sm:text-sm text-slate-800"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[180px]">
              {trackedResults.length > 0 ? (
                trackedResults.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-lg border border-slate-200 hover:border-[#109e63] hover:bg-emerald-50/20 transition cursor-pointer space-y-1.5"
                    onClick={() => {
                      setTrackModalOpen(false);
                      onNavigate('status-board');
                    }}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-slate-900">
                          LR #{t.lr_number || t.load_id || 'N/A'}
                        </span>
                        <span className="text-[11px] text-slate-500">{t.loading_date}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        t.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                        t.status === 'in_transit' ? 'bg-blue-100 text-blue-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {t.status === 'completed' ? 'Delivered' : t.status === 'in_transit' ? 'In Transit' : 'Booked'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800">
                      {t.consignor || t.client?.name} ➔ {t.consignee}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>{t.from_location} → {t.to_location}</span>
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
                          className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold flex items-center space-x-1"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Print LR</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : trackingQuery.trim() ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  No matching bookings found for "{trackingQuery}".
                </div>
              ) : (
                <div className="text-center py-10 text-xs text-slate-400">
                  Enter an LR Number, Truck Number, Consignor, or Location to track.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Supabase Permissions SQL Modal */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white w-full max-w-3xl rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 bg-[#109e63] text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="text-sm font-bold">Supabase PostgreSQL Permission Script</h3>
              </div>
              <button type="button" onClick={() => setShowSqlModal(false)} className="text-white/80 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3 text-xs">
              <div className="rounded bg-slate-950 text-slate-100 p-4 font-mono text-[11px] overflow-x-auto">
                <pre>{`GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;`}</pre>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText('GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;\nGRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;\nGRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;');
                    setCopiedSql(true);
                    setTimeout(() => setCopiedSql(false), 2000);
                  }}
                  className="px-3 py-1.5 rounded bg-[#109e63] text-white font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>{copiedSql ? 'Copied!' : 'Copy SQL'}</span>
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

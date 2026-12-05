import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Truck,
  FileText,
  CreditCard,
  Building2,
  Car,
  BarChart3,
  Settings as SettingsIcon,
  ArrowLeftRight,
  LogOut,
  Menu,
  X,
  PlusCircle,
  Search,
  Layers,
  Zap,
  CheckCircle2,
  Clock,
  Users,
  ShieldCheck
} from 'lucide-react';

export function Navbar({
  currentView,
  onNavigate,
  companySettings,
  currentUser,
  onLogout,
  onSwitchCompany,
  onOpenCompanyModal,
  canSwitchCompany,
  onOpenTrackModal
}) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  const handleNav = (viewId, filter) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    onNavigate(viewId, filter);
  };

  const isUserAdmin = currentUser?.role === 'admin';
  const companyLabel = (companySettings?.short_name || companySettings?.company_name || 'THARUN LOGISTICS').toUpperCase();

  return (
    <header ref={navRef} className="sticky top-0 z-40 bg-[#109e63] border-b border-[#0d8653] text-white shadow-xs select-none no-print">
      <div className="w-full max-w-[1160px] mx-auto px-3 sm:px-5">
        <div className="flex items-center justify-between h-[46px]">

          {/* Desktop Horizontal Navigation matching the exact ERP layout */}
          <nav className="hidden lg:flex items-center space-x-1 text-[13px] font-medium w-full">

            {/* Home */}
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className={`px-3 py-2.5 text-[15px] font-normal transition cursor-pointer whitespace-nowrap ${
                currentView === 'dashboard'
                  ? 'text-white font-medium'
                  : 'text-white/90 hover:text-white hover:bg-[#0d8653]'
              }`}
            >
              Home
            </button>

            {/* Booking ▾ */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('booking')}
                className={`flex items-center space-x-1 px-2.5 py-2.5 transition cursor-pointer whitespace-nowrap ${
                  openDropdown === 'booking' || currentView === 'new-trip' || currentView === 'direct-invoice'
                    ? 'bg-[#0d8653] text-white'
                    : 'text-white/95 hover:bg-[#0d8653] hover:text-white'
                }`}
              >
                <span>Booking</span>
                <ChevronDown className="w-3 h-3 opacity-85" />
              </button>

              {openDropdown === 'booking' && (
                <div className="absolute left-0 top-full mt-0 w-60 bg-white rounded-b-lg rounded-tr-lg shadow-xl border border-slate-200 py-1.5 text-slate-800 z-50">
                  <button
                    type="button"
                    onClick={() => handleNav('new-trip')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <PlusCircle className="w-4 h-4 text-[#109e63]" />
                    <span>New Booking (LR Entry)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('direct-invoice')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <Zap className="w-4 h-4 text-blue-600" />
                    <span>Direct Invoice Booking</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('status-board', 'all')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800 border-t border-slate-100"
                  >
                    <Layers className="w-4 h-4 text-slate-600" />
                    <span>All Bookings Registry</span>
                  </button>
                </div>
              )}
            </div>

            {/* Loading ▾ */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('loading')}
                className={`flex items-center space-x-1 px-2.5 py-2.5 transition cursor-pointer whitespace-nowrap ${
                  openDropdown === 'loading'
                    ? 'bg-[#0d8653] text-white'
                    : 'text-white/95 hover:bg-[#0d8653] hover:text-white'
                }`}
              >
                <span>Loading</span>
                <ChevronDown className="w-3 h-3 opacity-85" />
              </button>

              {openDropdown === 'loading' && (
                <div className="absolute left-0 top-full mt-0 w-56 bg-white rounded-b-lg rounded-tr-lg shadow-xl border border-slate-200 py-1.5 text-slate-800 z-50">
                  <button
                    type="button"
                    onClick={() => handleNav('status-board', 'booked')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Booked Loads (Pending Vehicle)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('new-trip', 2)}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <Truck className="w-4 h-4 text-[#109e63]" />
                    <span>Assign Vehicle / Step 2</span>
                  </button>
                </div>
              )}
            </div>

            {/* Dispatch ▾ */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('dispatch')}
                className={`flex items-center space-x-1 px-2.5 py-2.5 transition cursor-pointer whitespace-nowrap ${
                  openDropdown === 'dispatch' || currentView === 'status-board'
                    ? 'bg-[#0d8653] text-white'
                    : 'text-white/95 hover:bg-[#0d8653] hover:text-white'
                }`}
              >
                <span>Dispatch</span>
                <ChevronDown className="w-3 h-3 opacity-85" />
              </button>

              {openDropdown === 'dispatch' && (
                <div className="absolute left-0 top-full mt-0 w-56 bg-white rounded-b-lg rounded-tr-lg shadow-xl border border-slate-200 py-1.5 text-slate-800 z-50">
                  <button
                    type="button"
                    onClick={() => handleNav('status-board', 'in_transit')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <Truck className="w-4 h-4 text-blue-600" />
                    <span>In Transit Vehicles</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('status-board', 'all')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <Layers className="w-4 h-4 text-slate-600" />
                    <span>Trip Status Board</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('vehicles')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800 border-t border-slate-100"
                  >
                    <Car className="w-4 h-4 text-indigo-600" />
                    <span>Fleet Vehicles Directory</span>
                  </button>
                </div>
              )}
            </div>

            {/* Receive ▾ */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('receive')}
                className={`flex items-center space-x-1 px-2.5 py-2.5 transition cursor-pointer whitespace-nowrap ${
                  openDropdown === 'receive'
                    ? 'bg-[#0d8653] text-white'
                    : 'text-white/95 hover:bg-[#0d8653] hover:text-white'
                }`}
              >
                <span>Receive</span>
                <ChevronDown className="w-3 h-3 opacity-85" />
              </button>

              {openDropdown === 'receive' && (
                <div className="absolute left-0 top-full mt-0 w-56 bg-white rounded-b-lg rounded-tr-lg shadow-xl border border-slate-200 py-1.5 text-slate-800 z-50">
                  <button
                    type="button"
                    onClick={() => handleNav('status-board', 'in_transit')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Upload Received Copy (POD)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('status-board', 'completed')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <Layers className="w-4 h-4 text-emerald-700" />
                    <span>Verified POD Consignments</span>
                  </button>
                </div>
              )}
            </div>

            {/* Delivery ▾ */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('delivery')}
                className={`flex items-center space-x-1 px-2.5 py-2.5 transition cursor-pointer whitespace-nowrap ${
                  openDropdown === 'delivery'
                    ? 'bg-[#0d8653] text-white'
                    : 'text-white/95 hover:bg-[#0d8653] hover:text-white'
                }`}
              >
                <span>Delivery</span>
                <ChevronDown className="w-3 h-3 opacity-85" />
              </button>

              {openDropdown === 'delivery' && (
                <div className="absolute left-0 top-full mt-0 w-56 bg-white rounded-b-lg rounded-tr-lg shadow-xl border border-slate-200 py-1.5 text-slate-800 z-50">
                  <button
                    type="button"
                    onClick={() => handleNav('status-board', 'in_transit')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Pending Deliveries</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('status-board', 'completed')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Delivered Consignments</span>
                  </button>
                </div>
              )}
            </div>

            {/* Accounting ▾ */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('accounting')}
                className={`flex items-center space-x-1 px-2.5 py-2.5 transition cursor-pointer whitespace-nowrap ${
                  openDropdown === 'accounting' || currentView === 'invoices' || currentView === 'payments' || currentView === 'clients'
                    ? 'bg-[#0d8653] text-white'
                    : 'text-white/95 hover:bg-[#0d8653] hover:text-white'
                }`}
              >
                <span>Accounting</span>
                <ChevronDown className="w-3 h-3 opacity-85" />
              </button>

              {openDropdown === 'accounting' && (
                <div className="absolute left-0 top-full mt-0 w-60 bg-white rounded-b-lg rounded-tr-lg shadow-xl border border-slate-200 py-1.5 text-slate-800 z-50">
                  <button
                    type="button"
                    onClick={() => handleNav('invoices')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>Tax Invoices (SAC 9965)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('payments')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <CreditCard className="w-4 h-4 text-blue-600" />
                    <span>Payments & Freight Ledger</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('clients')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800 border-t border-slate-100"
                  >
                    <Building2 className="w-4 h-4 text-purple-600" />
                    <span>Client Accounts Directory</span>
                  </button>
                </div>
              )}
            </div>

            {/* Reports */}
            <button
              type="button"
              onClick={() => handleNav('reports')}
              className={`px-2.5 py-2.5 transition cursor-pointer whitespace-nowrap ${
                currentView === 'reports'
                  ? 'bg-[#0d8653] text-white'
                  : 'text-white/95 hover:bg-[#0d8653] hover:text-white'
              }`}
            >
              Reports
            </button>

            {/* Settings */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('settings')}
                className={`px-2.5 py-2.5 transition cursor-pointer whitespace-nowrap ${
                  openDropdown === 'settings' || currentView === 'settings' || currentView === 'users' || currentView === 'user-logs'
                    ? 'bg-[#0d8653] text-white'
                    : 'text-white/95 hover:bg-[#0d8653] hover:text-white'
                }`}
              >
                Settings
              </button>

              {openDropdown === 'settings' && (
                <div className="absolute left-0 top-full mt-0 w-52 bg-white rounded-b-lg rounded-tr-lg shadow-xl border border-slate-200 py-1.5 text-slate-800 z-50">
                  <button
                    type="button"
                    onClick={() => handleNav('settings')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                  >
                    <SettingsIcon className="w-4 h-4 text-slate-600" />
                    <span>System & GST Settings</span>
                  </button>
                  {isUserAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleNav('users')}
                        className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                      >
                        <Users className="w-4 h-4 text-blue-600" />
                        <span>User Management</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav('user-logs')}
                        className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                      >
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Activity Audit Logs</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Company Dropdown (Right side next to Settings, matching screenshot layout) */}
            <div className="relative ml-3">
              <button
                type="button"
                onClick={() => toggleDropdown('company')}
                className={`flex items-center space-x-1 px-3 py-2.5 uppercase tracking-wide transition cursor-pointer whitespace-nowrap ${
                  openDropdown === 'company'
                    ? 'bg-[#0d8653] text-white'
                    : 'text-white hover:bg-[#0d8653]'
                }`}
              >
                <span>{companyLabel}</span>
                <ChevronDown className="w-3 h-3 opacity-85" />
              </button>

              {openDropdown === 'company' && (
                <div className="absolute right-0 top-full mt-0 w-60 bg-white rounded-b-lg rounded-tl-lg shadow-xl border border-slate-200 py-1.5 text-slate-800 z-50">
                  {currentUser && (
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900">{currentUser.full_name || 'Tharun Admin'}</p>
                      <p className="text-[10px] uppercase font-bold text-emerald-700">{currentUser.role || 'Admin'}</p>
                    </div>
                  )}
                  {canSwitchCompany && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpenDropdown(null);
                        if (onOpenCompanyModal) onOpenCompanyModal();
                        else if (onSwitchCompany) onSwitchCompany();
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                    >
                      <ArrowLeftRight className="w-4 h-4 text-emerald-600" />
                      <span>Switch Operating Firm</span>
                    </button>
                  )}
                  {onOpenTrackModal && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpenDropdown(null);
                        onOpenTrackModal();
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center space-x-2.5 text-xs font-semibold text-slate-800"
                    >
                      <Search className="w-4 h-4 text-cyan-600" />
                      <span>Track Your Bookings</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOpenDropdown(null);
                      if (onLogout) onLogout();
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-rose-50 flex items-center space-x-2.5 text-xs font-semibold text-rose-600 border-t border-slate-100"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Top Bar */}
          <div className="flex lg:hidden items-center justify-between w-full">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="text-sm font-bold tracking-wide text-white uppercase"
            >
              {companyLabel}
            </button>
            <div className="flex items-center space-x-2">
              {currentUser && (
                <button
                  type="button"
                  onClick={onLogout}
                  title="Sign Out"
                  className="p-1.5 rounded bg-[#0d8653] text-white"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 rounded bg-[#0d8653] text-white"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0c8551] border-t border-[#0a7144] px-4 py-3 space-y-1.5 text-xs font-semibold">
          <button onClick={() => handleNav('dashboard')} className="w-full text-left py-2 px-3 rounded bg-white/10 text-white">Home / Dashboard</button>
          <button onClick={() => handleNav('new-trip')} className="w-full text-left py-2 px-3 rounded hover:bg-white/10 text-white">Booking: New LR Entry</button>
          <button onClick={() => handleNav('direct-invoice')} className="w-full text-left py-2 px-3 rounded hover:bg-white/10 text-white">Booking: Direct Invoice</button>
          <button onClick={() => handleNav('status-board', 'all')} className="w-full text-left py-2 px-3 rounded hover:bg-white/10 text-white">Dispatch: Trip Status Board</button>
          <button onClick={() => handleNav('invoices')} className="w-full text-left py-2 px-3 rounded hover:bg-white/10 text-white">Accounting: Tax Invoices</button>
          <button onClick={() => handleNav('payments')} className="w-full text-left py-2 px-3 rounded hover:bg-white/10 text-white">Accounting: Payments Ledger</button>
          <button onClick={() => handleNav('clients')} className="w-full text-left py-2 px-3 rounded hover:bg-white/10 text-white">Clients Directory</button>
          <button onClick={() => handleNav('vehicles')} className="w-full text-left py-2 px-3 rounded hover:bg-white/10 text-white">Fleet Vehicles</button>
          <button onClick={() => handleNav('reports')} className="w-full text-left py-2 px-3 rounded hover:bg-white/10 text-white">Reports</button>
          <button onClick={() => handleNav('settings')} className="w-full text-left py-2 px-3 rounded hover:bg-white/10 text-white">Settings</button>
        </div>
      )}
    </header>
  );
}

export default Navbar;

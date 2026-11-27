import React, { useState, useRef, useEffect } from 'react';
import { 
  Home, 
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
  ShieldCheck, 
  Layers, 
  Zap, 
  CheckCircle2, 
  Clock, 
  Users
} from 'lucide-react';
import logoImg from '../assets/logo.png';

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

  return (
    <header ref={navRef} className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-lg select-none">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* =========================================================================
              LEFT: Brand Logo & Title (Fixed whitespace & shrink-0 to prevent wrapping)
             ========================================================================= */}
          <div className="flex items-center space-x-3 sm:space-x-5 min-w-0 shrink-0">
            <button
              onClick={() => handleNav('dashboard')}
              className="flex items-center space-x-3 group cursor-pointer text-left focus:outline-none shrink-0"
            >
              {/* Logo Emblem: Pure Hexagon Truck Icon (No Duplicate Text) */}
              <div className="bg-white p-1.5 rounded-xl shadow-md border border-white/20 transition-transform group-hover:scale-105 shrink-0 flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12">
                <img src={logoImg} alt="Tharun Logistics Icon" className="h-8 sm:h-9 w-8 sm:w-9 object-contain" />
              </div>
              <div className="hidden sm:flex flex-col justify-center leading-none shrink-0 select-none">
                <span className="font-brand font-black text-lg lg:text-xl tracking-wider text-white group-hover:text-amber-400 transition whitespace-nowrap uppercase">
                  THARUN <span className="text-amber-400 font-extrabold">LOGISTICS</span>
                </span>
                <span className="text-[9px] font-bold text-slate-400 tracking-[0.2em] uppercase whitespace-nowrap mt-0.5">
                  Fleet & Logistics ERP
                </span>
              </div>
            </button>

            {/* =========================================================================
                CENTER: NESTED NAVIGATION (Hierarchical Dropdowns, Settings removed)
               ========================================================================= */}
            <nav className="hidden lg:flex items-center space-x-1 text-xs font-bold shrink-0">
              
              {/* 1. Home Direct Button */}
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
                  currentView === 'dashboard'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>

              {/* 2. Bookings Dropdown (Nested) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleDropdown('bookings')}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
                    openDropdown === 'bookings' || currentView === 'new-trip' || currentView === 'direct-invoice'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <PlusCircle className="w-4 h-4 text-emerald-400" />
                  <span>Bookings</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'bookings' ? 'rotate-180' : ''}`} />
                </button>

                {openDropdown === 'bookings' && (
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 text-slate-800 z-50 animate-scale-up">
                    <button
                      onClick={() => handleNav('new-trip')}
                      className="w-full text-left px-4 py-2.5 hover:bg-amber-50 flex items-start space-x-3 transition group"
                    >
                      <div className="p-2 rounded-lg bg-amber-100 text-amber-700 group-hover:bg-amber-500 group-hover:text-white transition mt-0.5">
                        <PlusCircle className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-amber-700">New Booking (LR Entry)</p>
                        <p className="text-[11px] text-slate-500">Create digital lorry receipt with freight rates</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handleNav('direct-invoice')}
                      className="w-full text-left px-4 py-2.5 hover:bg-blue-50 flex items-start space-x-3 transition group"
                    >
                      <div className="p-2 rounded-lg bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition mt-0.5">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-blue-700">Direct Invoice Booking</p>
                        <p className="text-[11px] text-slate-500">Instant bill generation without prior trip entry</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handleNav('status-board', 'all')}
                      className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-start space-x-3 transition group border-t border-slate-100"
                    >
                      <div className="p-2 rounded-lg bg-slate-100 text-slate-700 group-hover:bg-slate-800 group-hover:text-white transition mt-0.5">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-slate-700">All Bookings Registry</p>
                        <p className="text-[11px] text-slate-500">Complete log of all registered consignments</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {/* 3. Operations Dropdown (Nested) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleDropdown('operations')}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
                    openDropdown === 'operations' || currentView === 'status-board' || currentView === 'vehicles' || currentView === 'clients'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Truck className="w-4 h-4 text-blue-400" />
                  <span>Operations</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'operations' ? 'rotate-180' : ''}`} />
                </button>

                {openDropdown === 'operations' && (
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 text-slate-800 z-50 animate-scale-up">
                    <button
                      onClick={() => handleNav('status-board', 'in_transit')}
                      className="w-full text-left px-4 py-2.5 hover:bg-blue-50 flex items-start space-x-3 transition group"
                    >
                      <div className="p-2 rounded-lg bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition mt-0.5">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-blue-700">Trip Status Board</p>
                        <p className="text-[11px] text-slate-500">Live kanban: Booked, In Transit & Delivered</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handleNav('vehicles')}
                      className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 flex items-start space-x-3 transition group"
                    >
                      <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white transition mt-0.5">
                        <Car className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-700">Fleet Vehicles Directory</p>
                        <p className="text-[11px] text-slate-500">Manage trucks, containers & profitability</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handleNav('clients')}
                      className="w-full text-left px-4 py-2.5 hover:bg-purple-50 flex items-start space-x-3 transition group"
                    >
                      <div className="p-2 rounded-lg bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition mt-0.5">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-purple-700">Client Accounts Directory</p>
                        <p className="text-[11px] text-slate-500">Shippers, consignees & GST credentials</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {/* 4. Accounts & Invoicing Dropdown (Nested) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleDropdown('accounts')}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
                    openDropdown === 'accounts' || currentView === 'invoices' || currentView === 'payments'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <span>Accounts & Billing</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'accounts' ? 'rotate-180' : ''}`} />
                </button>

                {openDropdown === 'accounts' && (
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 text-slate-800 z-50 animate-scale-up">
                    <button
                      onClick={() => handleNav('invoices')}
                      className="w-full text-left px-4 py-2.5 hover:bg-emerald-50 flex items-start space-x-3 transition group"
                    >
                      <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition mt-0.5">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">Tax Invoices (SAC 9965)</p>
                        <p className="text-[11px] text-slate-500">GST compliant billing, PDF download & print</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handleNav('payments')}
                      className="w-full text-left px-4 py-2.5 hover:bg-blue-50 flex items-start space-x-3 transition group"
                    >
                      <div className="p-2 rounded-lg bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition mt-0.5">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-blue-700">Payments & Freight Ledger</p>
                        <p className="text-[11px] text-slate-500">Advance receipts, balances & collections</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {/* 5. Reports Direct Link */}
              <button
                type="button"
                onClick={() => handleNav('reports')}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
                  currentView === 'reports'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                <span>Reports</span>
              </button>
            </nav>
          </div>

          {/* =========================================================================
              RIGHT: Track Bookings, Firm Switcher, User Profile
             ========================================================================= */}
          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            
            {/* Quick Track Bookings Button */}
            {onOpenTrackModal && (
              <button
                type="button"
                onClick={onOpenTrackModal}
                className="hidden md:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-bold shadow-xs transition cursor-pointer whitespace-nowrap shrink-0"
                title="Search any LR Number or Consignment"
              >
                <Search className="w-3.5 h-3.5 text-cyan-400" />
                <span>Track</span>
              </button>
            )}

            {/* Operating Entity Switcher Pill */}
            {canSwitchCompany && (
              <button
                type="button"
                onClick={onOpenCompanyModal || onSwitchCompany}
                className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold transition cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                title="Switch Operating Firm / GSTIN"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate max-w-[110px] sm:max-w-[140px]">
                  {companySettings?.short_name || 'Tharun Logistics'}
                </span>
              </button>
            )}

            {/* User Profile Pill with Sign Out */}
            {currentUser && (
              <div className="flex items-center space-x-2 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700 text-xs shrink-0">
                <div className="w-6 h-6 rounded-lg bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
                  {currentUser.full_name ? currentUser.full_name.charAt(0).toUpperCase() : 'T'}
                </div>
                <div className="text-left leading-tight hidden xl:block shrink-0">
                  <span className="font-bold text-white block whitespace-nowrap">
                    {currentUser.full_name || 'Tharun Admin'}
                  </span>
                  <span className="text-[10px] text-amber-400 uppercase font-semibold block">
                    {currentUser.role || 'Admin'}
                  </span>
                </div>

                <div className="h-4 w-[1px] bg-slate-700 mx-1 hidden sm:block" />

                <button
                  type="button"
                  onClick={onLogout}
                  title="Sign Out"
                  className="text-slate-400 hover:text-rose-400 transition cursor-pointer p-0.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Mobile Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer shrink-0"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* =========================================================================
          MOBILE ACCORDION DRAWER
         ========================================================================= */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-t border-slate-800 px-4 py-3 space-y-2 text-xs font-bold animate-fade-in max-h-[85vh] overflow-y-auto">
          {canSwitchCompany && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenCompanyModal) onOpenCompanyModal();
                else if (onSwitchCompany) onSwitchCompany();
              }}
              className="w-full text-left py-2 px-3 rounded-xl bg-amber-500/15 text-amber-300 flex items-center space-x-2 border border-amber-500/20 mb-2"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>Firm: {companySettings?.short_name || 'Tharun Logistics'}</span>
            </button>
          )}

          <button
            onClick={() => handleNav('dashboard')}
            className={`w-full text-left py-2 px-3 rounded-xl flex items-center space-x-2 ${
              currentView === 'dashboard' ? 'bg-amber-500 text-slate-950 font-black' : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Dashboard Home</span>
          </button>

          <p className="text-[10px] uppercase font-bold text-slate-500 pt-2 border-t border-slate-800">Bookings</p>
          <button
            onClick={() => handleNav('new-trip')}
            className="w-full text-left py-2 px-3 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center space-x-2"
          >
            <PlusCircle className="w-4 h-4 text-emerald-400" />
            <span>New Booking (LR Entry)</span>
          </button>
          <button
            onClick={() => handleNav('direct-invoice')}
            className="w-full text-left py-2 px-3 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center space-x-2"
          >
            <Zap className="w-4 h-4 text-blue-400" />
            <span>Direct Invoice Booking</span>
          </button>

          <p className="text-[10px] uppercase font-bold text-slate-500 pt-2 border-t border-slate-800">Operations</p>
          <button
            onClick={() => handleNav('status-board', 'all')}
            className="w-full text-left py-2 px-3 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center space-x-2"
          >
            <Truck className="w-4 h-4 text-blue-400" />
            <span>Trip Status Board</span>
          </button>
          <button
            onClick={() => handleNav('vehicles')}
            className="w-full text-left py-2 px-3 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center space-x-2"
          >
            <Car className="w-4 h-4 text-indigo-400" />
            <span>Fleet Vehicles</span>
          </button>
          <button
            onClick={() => handleNav('clients')}
            className="w-full text-left py-2 px-3 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center space-x-2"
          >
            <Building2 className="w-4 h-4 text-purple-400" />
            <span>Client Accounts</span>
          </button>

          <p className="text-[10px] uppercase font-bold text-slate-500 pt-2 border-t border-slate-800">Billing & Finance</p>
          <button
            onClick={() => handleNav('invoices')}
            className="w-full text-left py-2 px-3 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center space-x-2"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Tax Invoices</span>
          </button>
          <button
            onClick={() => handleNav('payments')}
            className="w-full text-left py-2 px-3 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center space-x-2"
          >
            <CreditCard className="w-4 h-4 text-amber-400" />
            <span>Payments & Ledger</span>
          </button>
          <button
            onClick={() => handleNav('reports')}
            className="w-full text-left py-2 px-3 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center space-x-2"
          >
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <span>Reports & Analytics</span>
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Truck, 
  Calendar, 
  MapPin, 
  Building2, 
  DollarSign, 
  Package, 
  CheckCircle,
  AlertCircle,
  Trash2,
  RotateCcw,
  FileText,
  Printer,
  ChevronRight,
  Bookmark,
  CheckSquare,
  Square,
  ShieldCheck,
  Send,
  Layers,
  Sparkles
} from 'lucide-react';
import { db, calculateProfit } from '../services/db';
import { LRPrintModal } from './LRPrintModal';
import { 
  cleanPhone, isValidPhone, 
  cleanGSTIN, isValidGSTIN, 
  cleanPAN, isValidPAN 
} from '../utils/validation';
import logoImg from '../assets/logo.png';

export function NewTripEntry({ 
  onBack, 
  clients = [], 
  vehicles = [], 
  trips = [], 
  onSaveTrip, 
  onAssignVehicleToTrips, 
  onQuickAddVehicle, 
  onQuickAddClient,
  initialStep = 1 
}) {
  const [activeStep, setActiveStep] = useState(initialStep); // 1 = Basic LR Entry, 2 = Assign Vehicle & Freight Hub

  useEffect(() => {
    if (initialStep) {
      setActiveStep(initialStep);
    }
  }, [initialStep]);

  // Saved Locations & Consignees State
  const [savedLocations, setSavedLocations] = useState([]);
  const [savedConsignees, setSavedConsignees] = useState([]);
  const [showConsigneeModal, setShowConsigneeModal] = useState(false);
  const [newConsigneeForm, setNewConsigneeForm] = useState({
    name: '',
    address: '',
    gstin: '',
    destination: ''
  });

  // Load Saved Locations and Consignees on Mount (from Supabase / Local Storage)
  useEffect(() => {
    async function initLocationsAndConsignees() {
      try {
        const locs = await db.fetchSavedLocations();
        setSavedLocations(locs);
      } catch (e) {
        setSavedLocations(db.getSavedLocations());
      }
      try {
        const cons = await db.fetchSavedConsignees();
        setSavedConsignees(cons);
      } catch (e) {
        setSavedConsignees(db.getSavedConsignees());
      }
    }
    initLocationsAndConsignees();
  }, []);

  // STEP 1 Form Data (Basic Consignment Details Only - No Rate & No Freight)
  const [formData, setFormData] = useState({
    load_id: '',
    lr_number: '',
    delivery_type: 'DOOR DELIVERY', // 'DOOR DELIVERY' | 'THIRD PARTY' | 'GODOWN DELIVERY'
    loading_date: new Date().toISOString().split('T')[0],
    client_id: '',
    from_location: '',
    to_location: '',
    consignor: '',
    consignee: '',
    shipping_address: '',
    eway_bill_no: '',
    eway_bill_date: new Date().toISOString().split('T')[0],
    invoice_number: '',
    invoice_value: '',
    packages: '',
    package_type: 'Box',
    description: '',
    unit_type: 'MT', // 'MT' | 'fixed' | 'KGS'
    actual_weight: '',
    charged_weight: '',
  });

  // STEP 2 State: Multi-LR Selection, Per-LR Client Rates/Freights, and Truck Dispatch
  const [selectedTripIds, setSelectedTripIds] = useState([]);
  const [tripRates, setTripRates] = useState({});
  const [tripFreights, setTripFreights] = useState({});
  const [dispatchVehicleId, setDispatchVehicleId] = useState('');
  const [dispatchTotalHire, setDispatchTotalHire] = useState('');
  const [dispatchDate, setDispatchDate] = useState(new Date().toISOString().split('T')[0]);
  const [isDispatching, setIsDispatching] = useState(false);

  // Modals & Feedback
  const [showLRModal, setShowLRModal] = useState(false);
  const [tripForPrint, setTripForPrint] = useState(null);
  const [successSavedModal, setSuccessSavedModal] = useState(null);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({ vehicle_number: '', vehicle_type: '19FT-SA-IIMT', owner_name: '', owner_phone: '' });
  const [showClientModal, setShowClientModal] = useState(false);
  const [newClient, setNewClient] = useState({ name: '', gstin: '', pan: '', state: 'Tamil Nadu', address: '', phone: '' });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-generate LR Number starting at 22094582
  useEffect(() => {
    async function initLR() {
      try {
        const nextLR = await db.getNextLRNumber();
        setFormData(prev => ({
          ...prev,
          load_id: prev.load_id || nextLR,
          lr_number: prev.lr_number || nextLR
        }));
      } catch (e) {
        console.warn('Could not auto-generate LR:', e);
      }
    }
    initLR();
  }, []);

  const handleAutoGenerateLR = async () => {
    try {
      const nextLR = await db.getNextLRNumber();
      setFormData(prev => ({
        ...prev,
        load_id: nextLR,
        lr_number: nextLR
      }));
    } catch (e) {
      console.warn('Auto-generate LR error:', e);
    }
  };

  // Saved Location Handlers
  const handleSaveLocation = async (loc) => {
    if (!loc || !loc.trim()) return;
    const updated = await db.saveLocation(loc.trim());
    setSavedLocations(updated);
  };

  // Saved Consignee Handlers
  const handleSelectSavedConsignee = (cName) => {
    const found = savedConsignees.find(c => c.name.toLowerCase() === cName.toLowerCase());
    if (found) {
      setFormData(prev => ({
        ...prev,
        consignee: found.name,
        shipping_address: found.address || prev.shipping_address,
        to_location: found.destination || prev.to_location
      }));
    } else {
      setFormData(prev => ({ ...prev, consignee: cName }));
    }
  };

  const handleSaveNewConsignee = async (e) => {
    e.preventDefault();
    if (!newConsigneeForm.name.trim()) return;
    const updated = await db.saveConsignee(newConsigneeForm);
    setSavedConsignees(updated);
    setFormData(prev => ({
      ...prev,
      consignee: newConsigneeForm.name.trim(),
      shipping_address: newConsigneeForm.address.trim() || prev.shipping_address,
      to_location: newConsigneeForm.destination.trim() || prev.to_location
    }));
    setShowConsigneeModal(false);
    setNewConsigneeForm({ name: '', address: '', gstin: '', destination: '' });
  };

  // Available Booked Trips for Step 2
  const unassignedBookedTrips = useMemo(() => {
    if (!Array.isArray(trips)) return [];
    return trips.filter(t => t.status === 'booked');
  }, [trips]);

  const selectedTripsList = useMemo(() => {
    return unassignedBookedTrips.filter(t => selectedTripIds.includes(t.id));
  }, [unassignedBookedTrips, selectedTripIds]);

  // Combined calculations for Step 2
  const totalSelectedClientFreight = useMemo(() => {
    return selectedTripsList.reduce((acc, t) => {
      const val = tripFreights[t.id] !== undefined && tripFreights[t.id] !== ''
        ? parseFloat(tripFreights[t.id])
        : (parseFloat(t.freight_amount) || 0);
      return acc + (isNaN(val) ? 0 : val);
    }, 0);
  }, [selectedTripsList, tripFreights]);

  const combinedVehicleFreightNum = parseFloat(dispatchTotalHire) || 0;
  const combinedNetProfit = calculateProfit(totalSelectedClientFreight, combinedVehicleFreightNum);
  const combinedMarginPct = totalSelectedClientFreight > 0 
    ? ((combinedNetProfit / totalSelectedClientFreight) * 100).toFixed(1) 
    : 0;

  const handleToggleTripSelection = (tripId) => {
    setSelectedTripIds(prev => {
      const next = prev.includes(tripId) ? prev.filter(id => id !== tripId) : [...prev, tripId];
      const target = unassignedBookedTrips.find(t => t.id === tripId);
      if (target && !prev.includes(tripId)) {
        if (tripFreights[tripId] === undefined && target.freight_amount) {
          setTripFreights(f => ({ ...f, [tripId]: target.freight_amount.toString() }));
        }
        if (tripRates[tripId] === undefined && target.rate) {
          setTripRates(r => ({ ...r, [tripId]: target.rate.toString() }));
        }
      }
      return next;
    });
  };

  const handleSelectAllBooked = () => {
    if (selectedTripIds.length === unassignedBookedTrips.length) {
      setSelectedTripIds([]);
    } else {
      setSelectedTripIds(unassignedBookedTrips.map(t => t.id));
    }
  };

  // =========================================================================
  // STEP 1 SUBMIT: Save Basic Details Only (No Rate / No Freight Required)
  // =========================================================================
  const handleSubmitStep1 = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.load_id.trim()) {
      setErrorMsg('LR / CN Number is required.');
      return;
    }
    if (!formData.client_id) {
      setErrorMsg('Please select a Client (Consignee Billed).');
      return;
    }
    if (!formData.from_location.trim() || !formData.to_location.trim()) {
      setErrorMsg('Origin (From) and Destination (To) locations are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (formData.from_location.trim()) db.saveLocation(formData.from_location.trim());
      if (formData.to_location.trim()) db.saveLocation(formData.to_location.trim());

      const finalPackages = formData.packages?.trim() 
        ? formData.packages.trim() 
        : formData.charged_weight
        ? `${formData.charged_weight} ${formData.unit_type}`
        : 'Commercial Consignment';

      // Sanitized payload: no rate or freight required in Step 1
      const tripPayload = {
        ...formData,
        lr_number: formData.load_id.trim(),
        delivery_type: formData.delivery_type || 'DOOR DELIVERY',
        eway_bill_no: formData.eway_bill_no?.trim() || '',
        eway_bill_date: formData.eway_bill_date || formData.loading_date,
        packages: finalPackages,
        actual_weight: formData.actual_weight !== '' ? Number(formData.actual_weight) : null,
        charged_weight: formData.charged_weight !== '' ? Number(formData.charged_weight) : null,
        rate: null,
        freight_amount: 0,
        vehicle_id: null, // No vehicle in Step 1
        vehicle_freight: 0,
        status: 'booked',
        invoice_no_ref: formData.invoice_number || '',
        invoice_number: formData.invoice_number || '',
        invoice_value: formData.invoice_value !== '' ? Number(formData.invoice_value) : null,
      };

      const saved = await onSaveTrip(tripPayload);
      const fullSaved = saved || tripPayload;

      setSuccessSavedModal(fullSaved);
      setTripForPrint(fullSaved);

      // Pre-select this new trip for Step 2
      if (fullSaved.id) {
        setSelectedTripIds(prev => Array.from(new Set([...prev, fullSaved.id])));
      }

      // Generate next LR number for next entry
      const nextLR = await db.getNextLRNumber();
      setFormData(prev => ({
        ...prev,
        load_id: nextLR,
        lr_number: nextLR,
        packages: '',
        charged_weight: '',
        actual_weight: '',
        eway_bill_no: '',
        invoice_number: '',
        invoice_value: '',
      }));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save LR consignment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================================================
  // STEP 2 SUBMIT: Assign Vehicle & Set Rates/Freight on LRs
  // =========================================================================
  const handleDispatchMultiLR = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (selectedTripIds.length === 0) {
      setErrorMsg('Please select at least one booked LR consignment to assign.');
      return;
    }
    if (!dispatchVehicleId) {
      setErrorMsg('Please select a Vehicle / Truck to assign.');
      return;
    }
    if (combinedVehicleFreightNum <= 0) {
      setErrorMsg('Please enter the total vehicle hire freight amount.');
      return;
    }

    const selectedVehicle = vehicles.find(v => v.id === dispatchVehicleId);
    const vehicleNumber = selectedVehicle ? selectedVehicle.vehicle_number : 'TRUCK';

    setIsDispatching(true);
    try {
      const tripAssignments = selectedTripIds.map(id => {
        const t = unassignedBookedTrips.find(x => x.id === id);
        return {
          id,
          rate: tripRates[id] !== undefined && tripRates[id] !== '' ? parseFloat(tripRates[id]) : (t?.rate || null),
          freight_amount: tripFreights[id] !== undefined && tripFreights[id] !== '' ? parseFloat(tripFreights[id]) : (parseFloat(t?.freight_amount) || 0)
        };
      });

      if (onAssignVehicleToTrips) {
        await onAssignVehicleToTrips({
          tripAssignments,
          tripIds: selectedTripIds,
          vehicleId: dispatchVehicleId,
          vehicleNumber,
          totalVehicleFreight: combinedVehicleFreightNum,
          dispatchDate
        });
      } else {
        await db.assignVehicleToTrips({
          tripAssignments,
          tripIds: selectedTripIds,
          vehicleId: dispatchVehicleId,
          vehicleNumber,
          totalVehicleFreight: combinedVehicleFreightNum,
          dispatchDate
        });
      }

      alert(`✅ Successfully assigned ${vehicleNumber} to ${selectedTripIds.length} Consignment(s)! Status moved to In Transit.`);
      setSelectedTripIds([]);
      setDispatchTotalHire('');
      setDispatchVehicleId('');
      setTripRates({});
      setTripFreights({});
    } catch (err) {
      setErrorMsg(err.message || 'Failed to dispatch vehicle.');
    } finally {
      setIsDispatching(false);
    }
  };

  // Quick Client Creation
  const handleCreateClient = async (e) => {
    e.preventDefault();
    if (!newClient.name.trim()) return;

    if (newClient.phone && !isValidPhone(newClient.phone)) {
      alert("Client Contact Phone must be strictly 10 digits.");
      return;
    }
    if (newClient.gstin && !isValidGSTIN(newClient.gstin)) {
      alert("Invalid GSTIN format. Must be 15 alphanumeric characters.");
      return;
    }

    try {
      const saved = await onQuickAddClient({
        ...newClient,
        phone: cleanPhone(newClient.phone),
        gstin: cleanGSTIN(newClient.gstin),
        pan: cleanPAN(newClient.pan),
      });
      if (saved && saved.id) {
        setFormData(prev => ({ 
          ...prev, 
          client_id: saved.id,
          consignor: saved.name || prev.consignor 
        }));
      }
      setShowClientModal(false);
      setNewClient({ name: '', gstin: '', pan: '', state: 'Tamil Nadu', address: '', phone: '' });
    } catch (err) {
      console.error(err);
    }
  };

  // Quick Vehicle Creation (No Driver Name)
  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    if (!newVehicle.vehicle_number.trim()) return;

    try {
      const saved = await onQuickAddVehicle({
        ...newVehicle,
        owner_phone: cleanPhone(newVehicle.owner_phone),
        vehicle_number: newVehicle.vehicle_number.trim().toUpperCase()
      });
      if (saved && saved.id) {
        setDispatchVehicleId(saved.id);
      }
      setShowVehicleModal(false);
      setNewVehicle({ vehicle_number: '', vehicle_type: '19FT-SA-IIMT', owner_name: '', owner_phone: '' });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-2 border-b border-slate-200/70">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center space-x-2 text-xs sm:text-sm font-bold text-slate-800 hover:text-slate-950 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-white border border-slate-200 shadow-xs hover:shadow transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-amber-600" />
            <span>Back to Dashboard</span>
          </button>

          <div className="hidden md:flex items-center space-x-2.5 pl-3 border-l border-slate-200">
            <img src={logoImg} alt="Tharun Logistics" className="h-8 w-auto object-contain" />
            <span className="text-xs font-black tracking-widest text-slate-900 uppercase">Tharun Logistics</span>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
            2-Step Logistics Workflow
          </span>
          <h2 className="text-base sm:text-lg font-black text-slate-900 font-display">
            LR Entry & Vehicle Dispatch Hub
          </h2>
        </div>
      </div>

      {/* 2-Step Workflow Tabs Navigation */}
      <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-200/70 rounded-2xl border border-slate-300">
        <button
          type="button"
          onClick={() => setActiveStep(1)}
          className={`py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 transition cursor-pointer ${
            activeStep === 1
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200 ring-2 ring-amber-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black ${
            activeStep === 1 ? 'bg-amber-500 text-slate-950' : 'bg-slate-300 text-slate-700'
          }`}>1</span>
          <span>Step 1: Basic LR Entry</span>
          <span className="hidden sm:inline text-[11px] font-normal text-slate-500">(Consignment Only)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveStep(2)}
          className={`py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 transition cursor-pointer ${
            activeStep === 2
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200 ring-2 ring-amber-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black ${
            activeStep === 2 ? 'bg-amber-500 text-slate-950' : 'bg-slate-300 text-slate-700'
          }`}>2</span>
          <span>Step 2: Assign Vehicle & Freight</span>
          {unassignedBookedTrips.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-300">
              {unassignedBookedTrips.length} Booked
            </span>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-r-2xl text-rose-800 text-sm flex items-center space-x-2 shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* =========================================================================
          STEP 1: BASIC LR ENTRY (Basic Details Only)
         ========================================================================= */}
      {activeStep === 1 && (
        <form onSubmit={handleSubmitStep1} className="space-y-6">
          <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
            
            {/* Header / LR Basics */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm">
                <FileText className="w-4 h-4 text-amber-600" />
                <span>Basic Consignment Details</span>
              </div>
              <span className="text-xs text-slate-500">Step 1 of 2: Save consignment booking</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {/* LR / CN Number with Auto-Generate */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    LR / CN NO <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoGenerateLR}
                    className="inline-flex items-center space-x-1 text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-lg border border-blue-200 transition cursor-pointer"
                    title="Auto-Generate next sequential LR Number"
                  >
                    <RotateCcw className="w-3 h-3 text-blue-600" />
                    <span>Auto-Generate</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="22094582"
                  value={formData.load_id}
                  onChange={(e) => {
                    const v = e.target.value;
                    setFormData(prev => ({ ...prev, load_id: v, lr_number: v }));
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              {/* Loading Date */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Loading Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.loading_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, loading_date: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              {/* Delivery Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Delivery Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.delivery_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, delivery_type: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                >
                  <option value="DOOR DELIVERY">Door Delivery</option>
                  <option value="GODOWN DELIVERY">Godown Delivery</option>
                  <option value="THIRD PARTY">Third Party Delivery</option>
                </select>
              </div>
            </div>

            {/* Client (Consignee Billed) */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Client (Consignee Billed) <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowClientModal(true)}
                  className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-200 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Quick Add Client</span>
                </button>
              </div>
              <select
                required
                value={formData.client_id}
                onChange={(e) => {
                  if (e.target.value === '__add_new__') {
                    setShowClientModal(true);
                    return;
                  }
                  const selectedId = e.target.value;
                  const selectedClient = clients.find(c => c.id === selectedId);
                  setFormData(prev => ({
                    ...prev,
                    client_id: selectedId,
                    consignor: selectedClient ? selectedClient.name : prev.consignor
                  }));
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
              >
                <option value="">-- Select Client --</option>
                <option value="__add_new__" className="font-bold text-emerald-700 bg-emerald-50">
                  ➕ + Add New Client...
                </option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.gstin ? `(${c.gstin})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Saved Locations Selection: From Origin & To Destination */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* From Origin */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    From Origin <span className="text-rose-500">*</span>
                  </label>
                  {formData.from_location && !savedLocations.includes(formData.from_location) && (
                    <button
                      type="button"
                      onClick={() => handleSaveLocation(formData.from_location)}
                      className="text-[11px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 transition cursor-pointer"
                    >
                      + Save Location
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  list="saved-locations-from"
                  placeholder="e.g. BANGALORE, Jigani"
                  value={formData.from_location}
                  onChange={(e) => setFormData(prev => ({ ...prev, from_location: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white uppercase"
                />
                <datalist id="saved-locations-from">
                  {savedLocations.map(loc => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>

                {/* Quick location chips */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  <span className="text-[10px] text-slate-500 py-0.5">Saved:</span>
                  {savedLocations.slice(0, 6).map(loc => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, from_location: loc }))}
                      className="px-2 py-0.5 bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 text-[10px] font-semibold rounded-md border border-slate-200 transition cursor-pointer"
                    >
                      {loc.split(',')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* To Destination */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    To Destination <span className="text-rose-500">*</span>
                  </label>
                  {formData.to_location && !savedLocations.includes(formData.to_location) && (
                    <button
                      type="button"
                      onClick={() => handleSaveLocation(formData.to_location)}
                      className="text-[11px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 transition cursor-pointer"
                    >
                      + Save Location
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  list="saved-locations-to"
                  placeholder="e.g. NELAMANGALA / SHIMOGA"
                  value={formData.to_location}
                  onChange={(e) => setFormData(prev => ({ ...prev, to_location: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white uppercase"
                />
                <datalist id="saved-locations-to">
                  {savedLocations.map(loc => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>

                {/* Quick destination chips */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  <span className="text-[10px] text-slate-500 py-0.5">Saved:</span>
                  {savedLocations.slice(3, 9).map(loc => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, to_location: loc }))}
                      className="px-2 py-0.5 bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 text-[10px] font-semibold rounded-md border border-slate-200 transition cursor-pointer"
                    >
                      {loc.split(',')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Parties: Consignor & Consignee */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Consignor */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Consignor
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ashirvad Pipes Pvt Ltd"
                  value={formData.consignor}
                  onChange={(e) => setFormData(prev => ({ ...prev, consignor: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              {/* Consignee (Delivery Party) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Consignee (Delivery Party)
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowConsigneeModal(true)}
                    className="inline-flex items-center space-x-1 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-lg border border-blue-200 transition cursor-pointer"
                  >
                    <Bookmark className="w-3 h-3 text-blue-600" />
                    <span>+ Save Consignee</span>
                  </button>
                </div>
                <input
                  type="text"
                  list="saved-consignees-list"
                  placeholder="e.g. Pavan Agencies / Local Depot"
                  value={formData.consignee}
                  onChange={(e) => handleSelectSavedConsignee(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
                <datalist id="saved-consignees-list">
                  {savedConsignees.map(c => (
                    <option key={c.id || c.name} value={c.name}>
                      {c.name} {c.destination ? `(${c.destination})` : ''}
                    </option>
                  ))}
                </datalist>

                {/* Quick saved consignee chips */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  <span className="text-[10px] text-slate-500 py-0.5">Saved:</span>
                  {savedConsignees.map(c => (
                    <button
                      key={c.id || c.name}
                      type="button"
                      onClick={() => handleSelectSavedConsignee(c.name)}
                      className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-800 text-[10px] font-semibold rounded-md border border-blue-200 transition cursor-pointer"
                    >
                      {c.name.split('/')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Delivery / Shipping Address */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Delivery / Shipping Address
              </label>
              <input
                type="text"
                placeholder="Full delivery location / warehouse address"
                value={formData.shipping_address}
                onChange={(e) => setFormData(prev => ({ ...prev, shipping_address: e.target.value }))}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
              />
            </div>

            {/* E-Way Bill Number & E-Way Bill Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  E-Way Bill Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2418 8492 0184"
                  value={formData.eway_bill_no}
                  onChange={(e) => setFormData(prev => ({ ...prev, eway_bill_no: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  E-Way Bill Date
                </label>
                <input
                  type="date"
                  value={formData.eway_bill_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, eway_bill_date: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Invoice Ref (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. INV-9042"
                  value={formData.invoice_number}
                  onChange={(e) => setFormData(prev => ({ ...prev, invoice_number: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Invoice Value (₹)
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.invoice_value}
                  onChange={(e) => setFormData(prev => ({ ...prev, invoice_value: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Cargo Description, Packages, & Weights */}
            <div className="pt-3 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                <Package className="w-3.5 h-3.5 text-amber-600" />
                <span>Cargo Material & Weight</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Material / Goods</label>
                  <input
                    type="text"
                    placeholder="e.g. Commercial Goods / Pipes / Steel"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Package Type</label>
                  <select
                    value={formData.package_type}
                    onChange={(e) => setFormData(prev => ({ ...prev, package_type: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  >
                    <option value="Box">Boxes</option>
                    <option value="Bags">Bags</option>
                    <option value="Bundles">Bundles</option>
                    <option value="Barrels">Barrels</option>
                    <option value="Pallets">Pallets</option>
                    <option value="Loose">Loose</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Packages / Qty</label>
                  <input
                    type="text"
                    placeholder="e.g. 15"
                    value={formData.packages}
                    onChange={(e) => setFormData(prev => ({ ...prev, packages: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Weight Unit</label>
                  <select
                    value={formData.unit_type}
                    onChange={(e) => setFormData(prev => ({ ...prev, unit_type: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  >
                    <option value="MT">MT (Tons)</option>
                    <option value="KGS">KGS</option>
                    <option value="fixed">Fixed</option>
                  </select>
                </div>
              </div>

              {/* Weight Row & Notice */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Charged Weight ({formData.unit_type})
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 25"
                    value={formData.charged_weight}
                    onChange={(e) => setFormData(prev => ({ ...prev, charged_weight: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Actual Gross Weight ({formData.unit_type})
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 25"
                    value={formData.actual_weight}
                    onChange={(e) => setFormData(prev => ({ ...prev, actual_weight: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="mt-3 p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center space-x-2">
                <span className="font-bold">💡 Note:</span>
                <span>Client Rate (₹ / MT) and Client Freight Amount will be assigned in <strong>Step 2</strong> when dispatching the vehicle.</span>
              </div>
            </div>

            {/* Bottom Step 1 Action Bar */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-slate-600">
                Saving will register LR in <span className="font-bold text-amber-700">"Booked"</span> status.
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-black text-sm flex items-center justify-center space-x-2 transition shadow-md hover:scale-102 active:scale-98 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4 text-slate-950" />
                  <span>{isSubmitting ? 'Saving LR...' : '💾 Save LR Consignment (Step 1)'}</span>
                </button>
              </div>
            </div>

          </div>
        </form>
      )}

      {/* =========================================================================
          STEP 2: ASSIGN VEHICLE & FREIGHT HUB (Multi-LR Vehicle Dispatch)
         ========================================================================= */}
      {activeStep === 2 && (
        <form onSubmit={handleDispatchMultiLR} className="space-y-6">
          <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-6">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center space-x-2">
                  <Truck className="w-5 h-5 text-amber-600" />
                  <span>Step 2: Assign Vehicle, Client Rates & Multi-LR Dispatch</span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Select booked LRs, enter their Client Rate and Freight, pick the vehicle, and set total hire amount.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleSelectAllBooked}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg border border-slate-300 transition cursor-pointer"
                >
                  {selectedTripIds.length === unassignedBookedTrips.length && unassignedBookedTrips.length > 0
                    ? 'Deselect All'
                    : 'Select All Booked'}
                </button>
              </div>
            </div>

            {/* Section A: Booked Consignments Selection with Client Rate & Freight */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Select Booked Consignments ({unassignedBookedTrips.length} Available)
                </span>
                <span className="text-xs font-black text-amber-700">
                  {selectedTripIds.length} Selected
                </span>
              </div>

              {unassignedBookedTrips.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <Package className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No unassigned booked LRs available.</p>
                  <p className="text-xs text-slate-500 mt-1">Use Step 1 to create new LR bookings first.</p>
                  <button
                    type="button"
                    onClick={() => setActiveStep(1)}
                    className="mt-3 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
                  >
                    ← Go to Step 1: Create LR
                  </button>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  <div className="bg-slate-100 px-4 py-2.5 text-[11px] font-bold text-slate-700 grid grid-cols-12 gap-2">
                    <span className="col-span-1">Select</span>
                    <span className="col-span-2">LR / CN NO</span>
                    <span className="col-span-3">Client & Party / Route</span>
                    <span className="col-span-2">Weight</span>
                    <span className="col-span-2">Client Rate (₹ / MT)</span>
                    <span className="col-span-2 text-right">Freight Amount (₹)</span>
                  </div>

                  {unassignedBookedTrips.map((t) => {
                    const isSelected = selectedTripIds.includes(t.id);
                    const weightVal = parseFloat(t.charged_weight || t.actual_weight || 0);

                    return (
                      <div
                        key={t.id}
                        onClick={() => handleToggleTripSelection(t.id)}
                        className={`px-4 py-3 grid grid-cols-12 gap-2 items-center text-xs cursor-pointer transition ${
                          isSelected ? 'bg-amber-50/70 border-l-4 border-amber-500' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="col-span-1 flex items-center">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-amber-600" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </div>

                        <div className="col-span-2">
                          <span className="font-mono font-black text-slate-900">
                            #{t.lr_number || t.load_id}
                          </span>
                          <span className="block text-[10px] text-slate-500">{t.loading_date}</span>
                        </div>

                        <div className="col-span-3">
                          <span className="font-bold text-slate-900 block truncate">
                            {t.client?.name || t.client_name || 'Client'}
                          </span>
                          <span className="text-[10px] text-slate-600 block truncate">
                            {t.from_location?.split(',')[0]} ➔ {t.to_location?.split('/')[0]}
                          </span>
                        </div>

                        <div className="col-span-2 text-slate-700 font-mono font-semibold">
                          {weightVal > 0 ? `${weightVal} ${t.unit_type || 'MT'}` : (t.packages || 'Goods')}
                        </div>

                        {/* Client Rate Input */}
                        <div className="col-span-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="number"
                            step="any"
                            placeholder="Rate ₹"
                            value={tripRates[t.id] !== undefined ? tripRates[t.id] : (t.rate || '')}
                            onChange={(e) => {
                              const r = e.target.value;
                              setTripRates(prev => ({ ...prev, [t.id]: r }));
                              if (weightVal > 0 && r !== '') {
                                const computed = Math.round(weightVal * parseFloat(r) * 100) / 100;
                                setTripFreights(prev => ({ ...prev, [t.id]: computed.toString() }));
                              }
                            }}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>

                        {/* Client Freight Amount Input */}
                        <div className="col-span-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="number"
                            step="any"
                            placeholder="Freight ₹"
                            value={tripFreights[t.id] !== undefined ? tripFreights[t.id] : (t.freight_amount || '')}
                            onChange={(e) => {
                              const f = e.target.value;
                              setTripFreights(prev => ({ ...prev, [t.id]: f }));
                            }}
                            className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-lg text-xs font-mono font-bold text-right text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section B: Vehicle & Combined Hire Details */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
                <Truck className="w-4 h-4 text-slate-900" />
                <span>Vehicle & Total Trip Lorry Hire</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Vehicle Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 uppercase">
                      Vehicle / Truck <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowVehicleModal(true)}
                      className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center space-x-0.5 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>+ New Truck</span>
                    </button>
                  </div>
                  <select
                    required
                    value={dispatchVehicleId}
                    onChange={(e) => setDispatchVehicleId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="">-- Select Vehicle --</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.vehicle_number} {v.vehicle_type ? `(${v.vehicle_type})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dispatch Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Dispatch Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={dispatchDate}
                    onChange={(e) => setDispatchDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Combined Vehicle Freight (Total Hire for this trip) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Combined Vehicle Hire (₹) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-sm font-bold text-slate-600">₹</span>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 22000"
                      value={dispatchTotalHire}
                      onChange={(e) => setDispatchTotalHire(e.target.value)}
                      className="w-full pl-7 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section C: Live Trip Financial Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-900 text-white rounded-2xl shadow-sm">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Selected LRs</span>
                <span className="text-lg font-black text-amber-400 font-mono">
                  {selectedTripIds.length} Consignments
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Client Freight</span>
                <span className="text-lg font-black text-white font-mono">
                  ₹{totalSelectedClientFreight.toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Vehicle Hire Hire</span>
                <span className="text-lg font-black text-cyan-400 font-mono">
                  ₹{combinedVehicleFreightNum.toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Combined Profit Margin</span>
                <span className={`text-lg font-black font-mono ${
                  combinedNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {combinedNetProfit >= 0 ? '+' : ''}₹{combinedNetProfit.toLocaleString('en-IN')} ({combinedMarginPct}%)
                </span>
              </div>
            </div>

            {/* Section D: Dispatch Action Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                Dispatching will link these {selectedTripIds.length} LR(s) to the selected vehicle, save client freight and vehicle hire, and advance status to <span className="font-bold text-blue-700">In Transit</span>.
              </p>

              <button
                type="submit"
                disabled={isDispatching || selectedTripIds.length === 0}
                className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-sm flex items-center justify-center space-x-2 transition shadow-md hover:scale-102 active:scale-98 cursor-pointer disabled:opacity-50"
              >
                <Truck className="w-4 h-4" />
                <span>{isDispatching ? 'Dispatching...' : `🚚 Dispatch Vehicle (${selectedTripIds.length} LRs)`}</span>
              </button>
            </div>

          </div>
        </form>
      )}

      {/* =========================================================================
          SUCCESS MODAL (After Step 1: Option to Print LR or Proceed to Step 2)
         ========================================================================= */}
      {successSavedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
              <CheckCircle className="w-7 h-7" />
            </div>

            <div className="text-center space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                LR Booked Successfully
              </span>
              <h3 className="text-lg font-black text-slate-900 font-display">
                Consignment #{successSavedModal.lr_number || successSavedModal.load_id} Registered!
              </h3>
              <p className="text-xs text-slate-600">
                Basic details saved into Supabase database. You can now take a printout or proceed to Step 2 to assign freight rate and truck.
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1 font-medium">
              <div className="flex justify-between">
                <span className="text-slate-500">Route:</span>
                <span className="font-bold text-slate-900">{successSavedModal.from_location} ➔ {successSavedModal.to_location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Client:</span>
                <span className="font-bold text-slate-900">{successSavedModal.client?.name || successSavedModal.consignor || 'Client'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-bold uppercase text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">Booked</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setTripForPrint(successSavedModal);
                  setShowLRModal(true);
                }}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition cursor-pointer shadow-sm"
              >
                <Printer className="w-4 h-4 text-cyan-400" />
                <span>🖨️ Take Print (LR Slip)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSuccessSavedModal(null);
                  setActiveStep(2);
                }}
                className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer shadow-sm"
              >
                <span>🚚 Proceed to Step 2</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setSuccessSavedModal(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                + Book Another LR (Stay in Step 1)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: SAVE / ADD NEW CONSIGNEE
         ========================================================================= */}
      {showConsigneeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
                <Bookmark className="w-4 h-4 text-blue-600" />
                <span>Save New Consignee (Delivery Party)</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowConsigneeModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNewConsignee} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Consignee Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pavan Agencies / Local Depot"
                  value={newConsigneeForm.name}
                  onChange={(e) => setNewConsigneeForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Default Delivery Location / Destination
                </label>
                <input
                  type="text"
                  placeholder="e.g. NELAMANGALA"
                  value={newConsigneeForm.destination}
                  onChange={(e) => setNewConsigneeForm(prev => ({ ...prev, destination: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Delivery Address Details
                </label>
                <textarea
                  rows="2"
                  placeholder="Full warehouse or depot delivery address"
                  value={newConsigneeForm.address}
                  onChange={(e) => setNewConsigneeForm(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  GSTIN (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 29AAACP1234A1Z5"
                  value={newConsigneeForm.gstin}
                  onChange={(e) => setNewConsigneeForm(prev => ({ ...prev, gstin: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white uppercase"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowConsigneeModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Save Consignee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: QUICK ADD CLIENT
         ========================================================================= */}
      {showClientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
                <Building2 className="w-4 h-4 text-emerald-600" />
                <span>Quick Add New Client</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowClientModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Client / Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ASHIRVAD PIPES PVT LTD"
                  value={newClient.name}
                  onChange={(e) => setNewClient(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    GSTIN
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    placeholder="29AAACA2841M1ZG"
                    value={newClient.gstin}
                    onChange={(e) => setNewClient(prev => ({ ...prev, gstin: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    placeholder="10 Digits"
                    value={newClient.phone}
                    onChange={(e) => setNewClient(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Billing Address
                </label>
                <textarea
                  rows="2"
                  placeholder="Registered billing address"
                  value={newClient.address}
                  onChange={(e) => setNewClient(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowClientModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Save Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: QUICK ADD VEHICLE (No Driver Name)
         ========================================================================= */}
      {showVehicleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
                <Truck className="w-4 h-4 text-slate-900" />
                <span>Quick Add New Vehicle</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowVehicleModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateVehicle} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Vehicle Registration Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TN 24 BL 3756"
                  value={newVehicle.vehicle_number}
                  onChange={(e) => setNewVehicle(prev => ({ ...prev, vehicle_number: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Vehicle / Truck Type
                </label>
                <select
                  value={newVehicle.vehicle_type}
                  onChange={(e) => setNewVehicle(prev => ({ ...prev, vehicle_type: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                >
                  <option value="19FT-SA-IIMT">19FT Single Axle (11MT)</option>
                  <option value="20FT-CONTAINER">20FT Container</option>
                  <option value="24FT-MULTI-AXLE">24FT Multi Axle (16MT)</option>
                  <option value="32FT-MXL-25MT">32FT Multi Axle (25MT)</option>
                  <option value="TAURUS-21MT">Taurus 10-Wheeler (21MT)</option>
                  <option value="TRAILER-40FT">40FT Low Bed Trailer</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    placeholder="Owner / Operator"
                    value={newVehicle.owner_name}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, owner_name: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Owner Phone
                  </label>
                  <input
                    type="text"
                    placeholder="10 Digits"
                    value={newVehicle.owner_phone}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, owner_phone: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowVehicleModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          LR PRINT MODAL (Take Print / Download PDF)
         ========================================================================= */}
      {showLRModal && tripForPrint && (
        <LRPrintModal
          isOpen={showLRModal}
          onClose={() => setShowLRModal(false)}
          trip={tripForPrint}
          client={clients.find(c => c.id === tripForPrint.client_id) || { name: tripForPrint.consignor || tripForPrint.client_name }}
          vehicle={vehicles.find(v => v.id === tripForPrint.vehicle_id) || { vehicle_number: tripForPrint.vehicle_number }}
          companySettings={{
            company_name: 'THARUN LOGISTICS',
            address: 'Head Office: S NO.486/1A2, BALAJI NAGAR, Hosur,, HOSUR, Tamil Nadu, 635126',
            phone: '9003468631',
            email: 'info@tharunlogistics.co.in',
            gstin: '33BIQPR2965E1ZX',
            pan: 'BIQPR2965E'
          }}
        />
      )}

    </div>
  );
}

export default NewTripEntry;

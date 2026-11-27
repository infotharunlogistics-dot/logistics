import React, { useState } from 'react';
import { X, Printer, Download, FileText, Truck, ShieldCheck, CheckCheck } from 'lucide-react';
import { generateLRPDF } from '../utils/lrPdfGenerator';
import logoImg from '../assets/logo.png';

export function LRPrintModal({ isOpen, onClose, trip, client, vehicle, companySettings }) {
  const [copyFor, setCopyFor] = useState('CONSIGNEE');

  if (!isOpen || !trip) return null;

  const cnNumber = trip.lr_number || trip.load_id || '22094582';
  const cnDate = trip.loading_date || new Date().toISOString().split('T')[0];
  const companyName = companySettings?.company_name || 'THARUN LOGISTICS';
  const companyAddress = companySettings?.address || 'Head Office: S NO.486/1A2, BALAJI NAGAR, Hosur,, HOSUR, Tamil Nadu, 635126';
  const companyPhone = companySettings?.phone || '9003468631';
  const companyEmail = companySettings?.email || 'info@tharunlogistics.co.in';
  const companyGstin = companySettings?.gstin || '33BIQPR2965E1ZX';
  const companyPan = companySettings?.pan || 'BIQPR2965E';

  const consignorName = trip.consignor || client?.name || 'MADURA STEEL INDUSTRIES PVT LTD';
  const consignorAddress = client?.address || `${trip.from_location || 'Dindigul, Tamil Nadu'}`;
  const consignorGst = client?.gstin || '33AAGCM4323F1ZV';
  const consignorPan = client?.pan || 'AAGCM4323F';

  const consigneeName = trip.consignee || client?.name || 'IBCC INDUSTRIES (INDIA) PVT. LTD.';
  const consigneeAddress = trip.shipping_address || client?.address || `${trip.to_location || 'Hosur, Tamil Nadu'}`;
  const consigneeGst = client?.gstin || '33AAFCI5058Q1Z3';

  const freightAmount = parseFloat(trip.freight_amount) || 0;
  const freightFormatted = freightAmount > 0 ? `Rs. ${freightAmount.toLocaleString('en-IN')}` : 'TO BE BILLED';

  const handlePrint = () => {
    const printContent = document.getElementById('printable-lr-slip');
    if (!printContent) {
      window.print();
      return;
    }
    const printWindow = window.open('', '_blank', 'width=1150,height=800');
    if (!printWindow) {
      window.print();
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Consignment Note - LR #${cnNumber}</title>
          <style>
            @page {
              size: A4 landscape;
              margin: 6mm;
            }
            * {
              box-sizing: border-box;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              margin: 0;
              padding: 0;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
              background: #fff;
              color: #000;
              display: flex;
              justify-content: center;
            }
            #printable-lr-slip {
              width: 100%;
              max-width: 280mm;
              border: 2px solid #000;
              padding: 12px;
              box-sizing: border-box;
            }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #000; padding: 4px 6px; }
            .border { border: 1px solid #000; }
            .border-b { border-bottom: 1px solid #000; }
            .border-t { border-top: 1px solid #000; }
            .border-r { border-right: 1px solid #000; }
            .border-l { border-left: 1px solid #000; }
            .border-2 { border: 2px solid #000; }
            .border-b-2 { border-bottom: 2px solid #000; }
            .border-y-2 { border-top: 2px solid #000; border-bottom: 2px solid #000; }
            .bg-slate-100 { background-color: #f1f5f9 !important; }
            .bg-slate-50 { background-color: #f8fafc !important; }
            .bg-amber-50\\/50 { background-color: #fffbeb !important; }
            .font-bold { font-weight: 700; }
            .font-black { font-weight: 900; }
            .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .text-left { text-align: left; }
            .uppercase { text-transform: uppercase; }
            .text-xs { font-size: 11px; }
            .text-\\[10px\\] { font-size: 10px; }
            .text-\\[9px\\] { font-size: 9px; }
            .text-\\[8px\\] { font-size: 8px; }
            .text-\\[7px\\] { font-size: 7px; }
            .text-\\[6px\\] { font-size: 6px; }
            .grid { display: grid; }
            .grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
            .grid-cols-12 { grid-template-columns: repeat(12, 1fr); }
            .col-span-8 { grid-column: span 8 / span 8; }
            .col-span-4 { grid-column: span 4 / span 4; }
            .flex { display: flex; }
            .justify-between { justify-content: space-between; }
            .items-center { align-items: center; }
            .items-start { align-items: flex-start; }
            .flex-1 { flex: 1 1 0%; }
            .shrink-0 { flex-shrink: 0; }
            .space-y-0\\.5 > * + * { margin-top: 2px; }
            .space-y-2 > * + * { margin-top: 8px; }
            .divide-y > * + * { border-top: 1px solid #000; }
            .divide-x > * + * { border-left: 1px solid #000; }
          </style>
        </head>
        <body>
          ${printContent.outerHTML}
          <script>
            window.onload = function() {
              window.focus();
              window.print();
              setTimeout(function() { window.close(); }, 800);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDownloadPDF = () => {
    try {
      const doc = generateLRPDF({
        trip,
        client,
        vehicle,
        companySettings,
        copyFor
      });
      doc.save(`Consignment_Note_LR_${cnNumber}_${copyFor.toLowerCase()}.pdf`);
    } catch (err) {
      console.error('PDF generation error:', err);
      alert('Could not generate PDF: ' + (err.message || 'Unknown error'));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full my-auto overflow-hidden border border-slate-300 flex flex-col max-h-[96vh]">
        
        {/* =========================================================================
            MODAL ACTION BAR (Hidden during Print)
           ========================================================================= */}
        <div className="no-print bg-slate-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-1 rounded-lg">
              <img src={logoImg} alt="Logo" className="h-6 w-auto object-contain" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Consignment Note (LR Slip) Preview</h3>
              <p className="text-[11px] text-amber-400 font-mono">LR / CN #{cnNumber} • {trip.from_location} ➔ {trip.to_location}</p>
            </div>
          </div>

          {/* Copy Selector Tabs (CONSIGNEE, CONSIGNOR, TRANSPORTER) */}
          <div className="flex items-center bg-slate-800 p-0.5 rounded-xl border border-slate-700 text-xs">
            {['CONSIGNEE', 'CONSIGNOR', 'TRANSPORTER'].map((copy) => (
              <button
                key={copy}
                onClick={() => setCopyFor(copy)}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  copyFor === copy ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {copy}
              </button>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition border border-slate-700 cursor-pointer shadow-sm"
              title="Print Consignment Note"
            >
              <Printer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Print</span>
            </button>
            <button
              onClick={handleDownloadPDF}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 transition shadow-sm cursor-pointer"
              title="Download PDF"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition ml-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* =========================================================================
            PRINTABLE CONSIGNMENT NOTE
           ========================================================================= */}
        <div className="overflow-y-auto p-3 sm:p-6 bg-slate-100 flex justify-center">
          <div 
            id="printable-lr-slip"
            className="bg-white border-2 border-black w-full max-w-[280mm] text-black font-sans text-[11px] leading-tight p-4 sm:p-5 space-y-2 select-text shadow-sm"
          >
            {/* 1. Header Box */}
            <div className="flex items-start justify-between pb-2 border-b-2 border-black">
              {/* Truck Logo / Emblem */}
              <div className="w-24 shrink-0 flex items-center justify-center pt-1">
                <img src={logoImg} alt="Tharun Logistics" className="h-12 w-auto object-contain" />
              </div>

              {/* Company Details */}
              <div className="flex-1 text-center px-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-wider uppercase font-display">
                  {companyName}
                </h1>
                <p className="text-[10px] font-medium text-slate-800 mt-0.5">
                  {companyAddress}
                </p>
                <p className="text-[10px] font-medium text-slate-800">
                  Phone: <span className="font-bold">{companyPhone}</span>, Email: <span className="font-bold">{companyEmail}</span>
                </p>
                <div className="text-[10px] font-black tracking-wide mt-0.5 space-x-4">
                  <span>GST NO: <span className="font-mono">{companyGstin}</span></span>
                  <span>PAN NO: <span className="font-mono">{companyPan}</span></span>
                </div>
              </div>

              {/* CN Number & QR Code */}
              <div className="w-28 text-right shrink-0 flex flex-col items-end">
                <span className="font-black font-mono text-sm sm:text-base">
                  {cnNumber}
                </span>
                {/* Visual QR Code simulation */}
                <div className="mt-1 w-12 h-12 border border-black p-1 flex flex-col items-center justify-center bg-slate-50 relative">
                  <div className="w-2.5 h-2.5 border-2 border-black absolute top-1 left-1" />
                  <div className="w-2.5 h-2.5 border-2 border-black absolute top-1 right-1" />
                  <div className="w-2.5 h-2.5 border-2 border-black absolute bottom-1 left-1" />
                  <span className="text-[6px] font-bold">QR VERIFY</span>
                </div>
              </div>
            </div>

            {/* 2. Banner: CONSIGNMENT NOTE */}
            <div className="border-y-2 border-black bg-slate-100 py-1 text-center font-black tracking-widest text-xs uppercase">
              CONSIGNMENT NOTE
            </div>

            {/* 3. Primary Metadata Table */}
            <div className="border border-black overflow-hidden">
              <table className="w-full border-collapse text-left text-[10px]">
                <thead>
                  <tr className="border-b border-black bg-slate-100 font-black">
                    <th className="border-r border-black p-1.5">CN NUMBER</th>
                    <th className="border-r border-black p-1.5">DATE</th>
                    <th className="border-r border-black p-1.5">DELIVERY TYPE</th>
                    <th className="border-r border-black p-1.5">ORIGIN</th>
                    <th className="border-r border-black p-1.5">DESTINATION</th>
                    <th className="border-r border-black p-1.5">PAYMENT</th>
                    <th className="p-1.5">COPY FOR</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-black font-bold font-mono">
                    <td className="border-r border-black p-1.5">{cnNumber}</td>
                    <td className="border-r border-black p-1.5">{cnDate}</td>
                    <td className="border-r border-black p-1.5 font-sans uppercase">{trip.delivery_type || 'DOOR DELIVERY'}</td>
                    <td className="border-r border-black p-1.5 font-sans uppercase">{trip.from_location}</td>
                    <td className="border-r border-black p-1.5 font-sans uppercase">{trip.to_location}</td>
                    <td className="border-r border-black p-1.5 font-sans">{trip.payment_status === 'full_payment' ? 'PAID' : 'TO BE BILLED'}</td>
                    <td className="p-1.5 font-sans uppercase text-emerald-800 font-black">{copyFor}</td>
                  </tr>
                  <tr className="border-b border-black">
                    <td colSpan="2" className="border-r border-black p-1.5">
                      <span className="font-bold">VEHICLE NO: </span>
                      <span className="font-mono font-bold uppercase">{trip.vehicle_number || vehicle?.vehicle_number || 'ASSIGNED ON DISPATCH'}</span>
                    </td>
                    <td className="border-r border-black p-1.5 font-bold uppercase">
                      {trip.delivery_type || 'DOOR DELIVERY'}
                    </td>
                    <td colSpan="2" className="border-r border-black p-1.5">
                      <span className="font-bold">SHIPPING CHARGE: </span>
                      <span className="font-bold">{freightFormatted}</span>
                    </td>
                    <td colSpan="2" className="p-1.5">
                      <span className="font-bold">STATUS: </span>
                      <span className="font-mono uppercase font-semibold">{(trip.status || 'BOOKED').replace('_', ' ')}</span>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* 4. Consignor, Consignee & Shipping Address */}
              <div className="grid grid-cols-1 md:grid-cols-3 border-t border-black divide-y md:divide-y-0 md:divide-x divide-black text-[10px]">
                {/* Consignor */}
                <div className="p-2 space-y-0.5">
                  <p className="font-black uppercase text-[9px] text-slate-600">CONSIGNOR:</p>
                  <p className="font-bold">{consignorName}</p>
                  <p className="text-slate-700">{consignorAddress}</p>
                  <p className="font-mono pt-1">
                    <span className="font-bold">GST: </span>{consignorGst}
                  </p>
                  <p className="font-mono">
                    <span className="font-bold">PAN: </span>{consignorPan}
                  </p>
                </div>

                {/* Consignee */}
                <div className="p-2 space-y-0.5">
                  <p className="font-black uppercase text-[9px] text-slate-600">CONSIGNEE:</p>
                  <p className="font-bold">{consigneeName}</p>
                  <p className="text-slate-700">{consigneeAddress}</p>
                  <p className="font-mono pt-1">
                    <span className="font-bold">GST: </span>{consigneeGst}
                  </p>
                </div>

                {/* Shipping Address */}
                <div className="p-2 space-y-0.5">
                  <p className="font-black uppercase text-[9px] text-slate-600">SHIPPING ADDRESS:</p>
                  <p className="font-bold">{consigneeName}</p>
                  <p className="text-slate-700">{consigneeAddress}</p>
                  <p className="pt-1 font-bold uppercase text-[9px]">
                    DESTINATION: {trip.to_location}
                  </p>
                </div>
              </div>
            </div>

            {/* 5. Items & Weights Table */}
            <div className="border border-black overflow-hidden">
              <table className="w-full border-collapse text-left text-[10px]">
                <thead>
                  <tr className="border-b border-black bg-slate-100 font-black">
                    <th className="border-r border-black p-1.5">ITEM</th>
                    <th className="border-r border-black p-1.5">PKG TYPE</th>
                    <th className="border-r border-black p-1.5">QTY</th>
                    <th className="border-r border-black p-1.5">N.WT</th>
                    <th className="border-r border-black p-1.5">G.WT</th>
                    <th className="border-r border-black p-1.5">RATE TYPE</th>
                    <th className="border-r border-black p-1.5 text-right">AMOUNT</th>
                    <th className="border-r border-black p-1.5">CHARGES</th>
                    <th className="p-1.5 text-right">AMOUNT</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-black">
                    <td className="border-r border-black p-1.5 font-bold">{trip.description || trip.packages || 'Commercial Goods Consignment'}</td>
                    <td className="border-r border-black p-1.5">{trip.package_type || 'Box'}</td>
                    <td className="border-r border-black p-1.5 font-mono">{trip.charged_weight || '15'}</td>
                    <td className="border-r border-black p-1.5 font-mono">{trip.charged_weight || 2500} {trip.unit_type || 'KGS'}</td>
                    <td className="border-r border-black p-1.5 font-mono">{trip.actual_weight || 2500} {trip.unit_type || 'KGS'}</td>
                    <td className="border-r border-black p-1.5">{trip.unit_type === 'fixed' ? 'Fixed Rate' : 'Per MT / Unit'}</td>
                    <td className="border-r border-black p-1.5 text-right font-mono font-bold">{freightFormatted}</td>
                    <td className="border-r border-black p-1.5">Loading / Unloading</td>
                    <td className="p-1.5 text-right font-mono">{trip.has_loading_unloading === 'yes' ? `Rs. ${trip.loading_unloading_amount}` : '0.00'}</td>
                  </tr>
                  <tr className="font-black bg-slate-50 border-b border-black">
                    <td className="border-r border-black p-1.5">Total</td>
                    <td className="border-r border-black p-1.5">{trip.package_type || 'Box'}</td>
                    <td className="border-r border-black p-1.5 font-mono">{trip.charged_weight || '15'}</td>
                    <td className="border-r border-black p-1.5 font-mono">{trip.charged_weight || 2500}</td>
                    <td className="border-r border-black p-1.5 font-mono">{trip.actual_weight || 2500}</td>
                    <td className="border-r border-black p-1.5"></td>
                    <td className="border-r border-black p-1.5 text-right font-mono">{freightFormatted}</td>
                    <td className="border-r border-black p-1.5">SUB TOTAL</td>
                    <td className="p-1.5 text-right font-mono">{freightFormatted}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 6. Invoice, E-Way Bill & Taxes Summary Box */}
            <div className="border border-black grid grid-cols-12 text-[10px]">
              
              {/* Left Side: Invoice, E-Way Bill, Private Mark & Remarks */}
              <div className="col-span-8 border-r border-black divide-y divide-black">
                {/* Row 1: Invoice Details */}
                <div className="p-1.5 grid grid-cols-3 gap-2">
                  <div>
                    <span className="font-bold">INVOICE NO: </span>
                    <span className="font-mono">{trip.invoice_number || trip.invoice_no_ref || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-bold">DATE: </span>
                    <span className="font-mono">{trip.loading_date || cnDate}</span>
                  </div>
                  <div>
                    <span className="font-bold">VALUE: </span>
                    <span className="font-mono">Rs. {(parseFloat(trip.invoice_value) || 0).toLocaleString('en-IN')}/-</span>
                  </div>
                </div>

                {/* Row 2: E-Way Bill Details */}
                <div className="p-1.5 grid grid-cols-2 gap-2 bg-amber-50/50">
                  <div>
                    <span className="font-bold text-slate-900">E-WAY BILL NO: </span>
                    <span className="font-mono font-bold text-slate-900">{trip.eway_bill_no || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">DATE: </span>
                    <span className="font-mono">{trip.eway_bill_date || cnDate}</span>
                  </div>
                </div>

                {/* Row 3: Private Mark */}
                <div className="p-1.5">
                  <span className="font-bold">PRIVATE MARK: </span>
                  <span className="font-mono">{trip.private_mark || 'N/A'}</span>
                </div>

                {/* Row 4: Remarks */}
                <div className="p-1.5 text-[9px]">
                  <span className="font-bold">REMARKS: </span>
                  <span className="text-slate-700">{trip.description || 'Goods booked as per standard transport terms. Fragile cargo handled with care.'}</span>
                </div>
              </div>

              {/* Right Side: Sub Total, Taxes, Insurance & Grand Total */}
              <div className="col-span-4 divide-y divide-black text-[10px]">
                <div className="p-1.5 flex justify-between font-bold">
                  <span>SUB TOTAL:</span>
                  <span className="font-mono">{freightFormatted}</span>
                </div>
                <div className="p-1.5 flex justify-between">
                  <span>CGST 0.0%:</span>
                  <span className="font-mono">0.00</span>
                </div>
                <div className="p-1.5 flex justify-between">
                  <span>SGST 0.0%:</span>
                  <span className="font-mono">0.00</span>
                </div>
                <div className="p-1.5 flex justify-between">
                  <span>Insurance:</span>
                  <span className="font-mono">0.00</span>
                </div>
                <div className="p-1.5 flex justify-between font-black bg-slate-50">
                  <span>GRAND TOTAL:</span>
                  <span className="font-mono">{freightFormatted}</span>
                </div>
              </div>
            </div>

            {/* 7. Signatures & Legal Disclaimer */}
            <div className="pt-2">
              <p className="text-[8px] text-slate-600 italic pb-6">
                Notice: The consignment booked is subject to the terms and conditions printed overleaf and standard carriage acts. Goods carried strictly at owner's risk unless covered under separate transit marine insurance policy.
              </p>

              <div className="grid grid-cols-3 pt-6 text-center text-[10px] font-bold">
                <div className="border-t border-black pt-1">
                  CONSIGNOR SIGNATURE
                </div>
                <div className="border-t border-black pt-1 mx-4">
                  RECEIVER'S SIGNATURE
                </div>
                <div className="border-t border-black pt-1">
                  FOR {companyName.toUpperCase()}
                  <span className="block text-[8px] font-normal uppercase text-slate-600">Authorized Signatory</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default LRPrintModal;

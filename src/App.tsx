import React, { useState, useEffect, useRef } from 'react';
import { Upload, Plus, FileText, Trash2, Download, Printer, Info, CheckCircle2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface LineItem {
  id: number;
  description: string;
  quantity: number;
  price: number;
}

export default function App() {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState('');
  const [billFrom, setBillFrom] = useState('IRVInG Design');
  const [billTo, setBillTo] = useState('');
  const [project, setProject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState<LineItem[]>([
    { id: 1, description: 'Web Design Service', quantity: 1, price: 1000 },
    { id: 2, description: 'Hosting Fee', quantity: 1, price: 200 }
  ]);
  const [notes, setNotes] = useState('');
  const [workPhoto, setWorkPhoto] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const now = new Date();
    setInvoiceNumber(`2026-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`);
    setDate(now.toISOString().split('T')[0]);
    setDueDate(now.toISOString().split('T')[0]);
  }, []);

  const addItem = () => {
    setItems([...items, { id: Date.now(), description: '', quantity: 1, price: 0 }]);
  };

  const updateItem = (id: number, field: keyof LineItem, value: string | number) => {
    setItems(items.map((item) => item.id === id ? { ...item, [field]: value } : item));
  };

  const removeItem = (id: number) => {
    if (items.length > 1) setItems(items.filter((item) => item.id !== id));
  };

  const subtotal = items.reduce((sum, item) => sum + (item.quantity * (item.price || 0)), 0);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setWorkPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] font-sans text-gray-800">

      {/* UI Elements - Hidden on Print */}
      <div className="print:hidden">
        <header className="bg-white py-6 mb-8 shadow-sm">
          <h1 className="text-center text-2xl font-bold text-[#2D3350]">Modern Invoice Builder</h1>
        </header>

        <main className="max-w-[1400px] mx-auto px-4 lg:px-8 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Form Column */}
            <section className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
              <div className="bg-[#2D3350] px-6 py-3 text-white font-semibold flex items-center gap-2">
                Invoice Details
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase">Work Photo Upload</label>
                  <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 cursor-pointer overflow-hidden">
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                    {workPhoto ? (
                      <img src={workPhoto} alt="Preview" className="h-32 mx-auto rounded shadow-sm" />
                    ) : (
                      <div className="text-sm text-gray-500">Drag or Click to Upload Project Photo</div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Bill From</label>
                    <input type="text" value={billFrom} onChange={(e) => setBillFrom(e.target.value)} className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:border-[#F88D94]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Bill To</label>
                    <input type="text" value={billTo} onChange={(e) => setBillTo(e.target.value)} className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:border-[#F88D94]" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Project Name</label>
                  <input type="text" value={project} onChange={(e) => setProject(e.target.value)} className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:border-[#F88D94]" />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div><label className="block text-xs font-bold text-gray-500 mb-1">No.</label><input type="text" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="w-full border border-gray-200 rounded px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold text-gray-500 mb-1">Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border border-gray-200 rounded px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold text-gray-500 mb-1">Due</label><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full border border-gray-200 rounded px-3 py-2 text-sm" /></div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase">Items</label>
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div key={item.id} className="grid grid-cols-12 gap-2 items-center bg-gray-50 p-2 rounded relative">
                        <input type="text" value={item.description} onChange={(e) => updateItem(item.id, 'description', e.target.value)} className="col-span-6 border border-gray-200 rounded px-2 py-1 text-xs" />
                        <input type="number" value={item.quantity} onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))} className="col-span-2 border border-gray-200 rounded px-2 py-1 text-xs text-center" />
                        <input type="number" value={item.price} onChange={(e) => updateItem(item.id, 'price', Number(e.target.value))} className="col-span-3 border border-gray-200 rounded px-2 py-1 text-xs text-right" />
                        <button onClick={() => removeItem(item.id)} className="col-span-1 text-gray-300 hover:text-red-500 flex justify-center"><Trash2 size={14} /></button>
                      </div>
                    ))}
                    <button onClick={addItem} className="text-[#F88D94] text-xs font-bold hover:underline">+ Add Line Item</button>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded text-[10px] text-blue-600 space-y-1">
                  <p><b>Quality Tip:</b> Use the "Print PDF" button for the best possible results.</p>
                </div>

                <button onClick={handlePrint} className="w-full bg-[#F88D94] text-white font-bold py-3 rounded-lg hover:bg-[#ef7d84] shadow-sm transition-all flex items-center justify-center gap-2">
                  <Printer size={18} /> Print or Save as PDF
                </button>
              </div>
            </section>

            {/* Preview Column */}
            <section className="bg-gray-100 p-8 rounded-lg flex justify-center sticky top-8">
              <div className="bg-white w-[595px] min-h-[842px] p-12 shadow-xl flex flex-col pointer-events-none scale-[0.85] origin-top">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h1 className="text-[22pt] font-black text-[#14b8a6] tracking-tight leading-none">IRVING<span className="text-gray-500 font-thin">DESIGN</span></h1>
                    <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mt-1">Premium Creative Solutions</p>
                  </div>
                  <div className="text-right">
                    <h2 className="text-2xl font-bold text-gray-200 tracking-widest uppercase">Invoice</h2>
                    <p className="text-[10px] text-gray-500 mt-2">No: {invoiceNumber}</p>
                    <p className="text-[10px] text-gray-500">Date: {date}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="border-l-2 border-gray-300 px-4">
                    <h3 className="text-[9px] font-bold text-[#14b8a6] uppercase tracking-widest mb-2 underline decoration-2 decoration-teal-100">Bill To:</h3>
                    <p className="text-sm font-bold text-gray-800 leading-tight">{billTo || 'Add Recipient'}</p>
                  </div>
                  <div className="border-l-2 border-gray-300 px-4">
                    <h3 className="text-[9px] font-bold text-[#14b8a6] uppercase tracking-widest mb-2 underline decoration-2 decoration-teal-100">Project:</h3>
                    <p className="text-sm font-bold text-gray-800 leading-tight">{project || 'Add Project Name'}</p>
                  </div>
                </div>

                <table className="w-full mb-12">
                  <thead>
                    <tr className="bg-[#f0f9f8] text-[10px] font-bold text-[#14b8a6] uppercase">
                      <th className="text-left py-3 px-4">Description</th>
                      <th className="text-center py-3 px-4 w-16">Qty</th>
                      <th className="text-right py-3 px-4 w-32">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-50 text-[11px] text-gray-700">
                        <td className="py-4 px-4 font-bold">{item.description || 'Description...'}</td>
                        <td className="py-4 px-4 text-center">{item.quantity}</td>
                        <td className="py-4 px-4 text-right">{(item.quantity * item.price).toLocaleString()} ฿</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex justify-end mb-20">
                  <div className="w-48 pt-4 border-t-2 border-gray-900">
                    <div className="flex justify-between text-base font-black text-gray-900">
                      <span>Grand Total:</span>
                      <span>{subtotal.toLocaleString()} ฿</span>
                    </div>
                  </div>
                </div>

                <div className="mt-auto">
                  <div className="flex justify-between gap-16 px-10 mb-14 text-center">
                    <div className="flex-1"><div className="border-b border-gray-300 h-8 mb-2"></div><p className="text-[8px] text-gray-400 font-bold uppercase">Authorized</p></div>
                    <div className="flex-1"><div className="border-b border-gray-300 h-8 mb-2"></div><p className="text-[8px] text-gray-400 font-bold uppercase">Recipient</p></div>
                  </div>

                  <div className="bg-gray-50 border border-gray-100 rounded-lg p-1">
                    <h4 className="text-[9px] font-bold text-[#14b8a6] uppercase tracking-widest mb-1.5 ml-2 mt-1">Work Photo:</h4>
                    {workPhoto ? (
                      <div className="aspect-video overflow-hidden rounded bg-white">
                        <img src={workPhoto} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="aspect-video bg-gray-100 border-2 border-dashed border-gray-200 rounded flex items-center justify-center text-[10px] text-gray-300 uppercase font-bold">Image Area</div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* PRINT-ONLY AREA: This is what actually gets printed */}
      <div className="hidden print:block fixed inset-0 bg-white">
        <div className="w-[210mm] min-h-[297mm] p-[10mm] flex flex-col mx-auto bg-white">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-[22pt] font-black text-[#14b8a6] tracking-tight leading-none">IRVING<span className="text-gray-500 font-thin">DESIGN</span></h1>
              <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mt-1">Premium Creative Solutions</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-gray-200 tracking-widest uppercase">Invoice</h2>
              <p className="text-[10px] text-gray-500 mt-2">No: {invoiceNumber}</p>
              <p className="text-[10px] text-gray-500">Date: {date}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="border-l-2 border-gray-300 px-4">
              <h3 className="text-[9px] font-bold text-[#14b8a6] uppercase tracking-widest mb-2 underline decoration-2 decoration-teal-100">Bill To:</h3>
              <p className="text-sm font-bold text-gray-800 leading-tight">{billTo || 'Add Recipient'}</p>
            </div>
            <div className="border-l-2 border-gray-300 px-4">
              <h3 className="text-[9px] font-bold text-[#14b8a6] uppercase tracking-widest mb-2 underline decoration-2 decoration-teal-100">Project:</h3>
              <p className="text-sm font-bold text-gray-800 leading-tight">{project || 'Add Project Name'}</p>
            </div>
          </div>

          <table className="w-full mb-6">
            <thead className="border-b-2 border-gray-100">
              <tr className="bg-[#fafffe] text-[10pt] font-black text-[#14b8a6] uppercase tracking-wider">
                <th className="text-left py-2 px-4">Description</th>
                <th className="text-center py-2 px-4 w-24">Qty</th>
                <th className="text-right py-2 px-4 w-40">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.map((item, idx) => (
                <tr key={idx} className="text-[10pt] text-gray-700">
                  <td className="py-2 px-4 font-bold">{item.description || 'Description'}</td>
                  <td className="py-2 px-4 text-center">{item.quantity}</td>
                  <td className="py-2 px-4 text-right font-black text-gray-900">{(item.quantity * item.price).toLocaleString()} ฿</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end mb-10">
            <div className="w-64 pt-4 border-t-[2pt] border-gray-900">
              <div className="flex justify-between text-[14pt] font-black text-gray-900">
                <span>Grand Total:</span>
                <span>{subtotal.toLocaleString()} ฿</span>
              </div>
            </div>
          </div>

          <div className="mt-auto">
            <div className="flex justify-between gap-24 px-12 mb-8 text-center">
              <div className="flex-1"><div className="border-b-2 border-gray-300 h-10 mb-2"></div><p className="text-[9pt] text-gray-400 font-black uppercase tracking-widest">Authorized Signature</p></div>
              <div className="flex-1"><div className="border-b-2 border-gray-300 h-10 mb-2"></div><p className="text-[9pt] text-gray-400 font-black uppercase tracking-widest">Recipient Signature</p></div>
            </div>

            <div className="bg-[#fcfcfc] border-2 border-gray-100 rounded-xl p-[5px]">
              <h4 className="text-[10pt] font-black text-[#14b8a6] uppercase tracking-[0.2em] mb-2 ml-3 mt-1">Work Photo:</h4>
              {workPhoto ? (
                <div className="overflow-hidden rounded-lg bg-white shadow-inner h-[280px]">
                  <img src={workPhoto} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="h-[180px] bg-gray-100 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-[12pt] text-gray-300 font-black tracking-widest uppercase">Project Image Area</div>
              )}
            </div>
          </div>

          <div className="mt-6 text-center text-gray-300 text-[8pt] italic tracking-wider">
            Thank you for choosing Irving Design. We appreciate your partnership.
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @page {
          size: A4;
          margin: 0;
        }
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}} />
    </div>
  );
}

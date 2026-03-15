import React, { useState, useEffect, useRef } from 'react';
import { Upload, Plus, FileText, Trash2, Download } from 'lucide-react';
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
  const [billFrom, setBillFrom] = useState('IRVING Design');
  const [billTo, setBillTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState<LineItem[]>([{ id: Date.now(), description: '', quantity: 1, price: 0 }]);
  const [notes, setNotes] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-generate invoice number and date on load
    const now = new Date();
    setInvoiceNumber(`INV-${now.getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`);
    setDate(now.toISOString().split('T')[0]);
    
    // Default due date to 14 days from now
    const due = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    setDueDate(due.toISOString().split('T')[0]);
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

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = async () => {
    if (!printRef.current) return;
    const canvas = await html2canvas(printRef.current, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${invoiceNumber || 'Invoice'}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <FileText className="w-8 h-8 text-indigo-600" />
              Invoice Builder Pro
            </h1>
            <p className="text-slate-500 mt-1 text-sm">Create, preview, and manage professional invoices effortlessly.</p>
          </div>
          <button onClick={handleDownload} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center justify-center transition-all shadow-sm shadow-indigo-200 w-full md:w-auto cursor-pointer">
            <Download className="w-4 h-4 mr-2" /> Download PDF
          </button>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
          {/* Invoice Details Form */}
          <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold mb-6 text-slate-800">Invoice Details</h2>
            
            <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-6 text-center text-slate-500 mb-6 hover:bg-slate-50 transition-colors cursor-pointer group overflow-hidden">
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" aria-label="Upload logo" title="Upload logo" />
              {logo ? (
                <div className="flex flex-col items-center">
                  <img src={logo} alt="Company Logo" className="h-16 object-contain mb-2" />
                  <p className="text-sm text-slate-400 group-hover:text-indigo-500 transition-colors">Click or drag to replace logo</p>
                </div>
              ) : (
                <>
                  <Upload className="mx-auto mb-2 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                  <p className="text-sm">Drag & drop your company logo here or <span className="text-indigo-600 font-medium">browse</span></p>
                </>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label htmlFor="billFrom" className="block text-sm font-medium text-slate-700 mb-2">From</label>
                <input id="billFrom" type="text" value={billFrom} onChange={(e) => setBillFrom(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" placeholder="Your Company Name" />
              </div>
              <div>
                <label htmlFor="billTo" className="block text-sm font-medium text-slate-700 mb-2">To</label>
                <input id="billTo" type="text" value={billTo} onChange={(e) => setBillTo(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" placeholder="Client Name or Company" />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div>
                <label htmlFor="invoiceNumber" className="block text-sm font-medium text-slate-700 mb-2">Invoice Number</label>
                <input id="invoiceNumber" type="text" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" />
              </div>
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-slate-700 mb-2">Date</label>
                <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" />
              </div>
              <div>
                <label htmlFor="dueDate" className="block text-sm font-medium text-slate-700 mb-2">Due Date</label>
                <input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" />
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-slate-800 mb-4">Line Items</h3>
              
              <div className="hidden md:grid grid-cols-12 gap-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-1">
                <div className="col-span-6">Description</div>
                <div className="col-span-2 text-center">Qty</div>
                <div className="col-span-3 text-right">Price</div>
                <div className="col-span-1"></div>
              </div>
              
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-slate-50 md:bg-transparent p-4 md:p-0 rounded-lg border md:border-0 border-slate-100">
                    <input type="text" aria-label="Item description" value={item.description} onChange={(e) => updateItem(item.id, 'description', e.target.value)} className="md:col-span-6 w-full p-2.5 bg-white md:bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" placeholder="Item description" />
                    <div className="grid grid-cols-2 md:col-span-5 gap-3">
                      <input type="number" aria-label="Quantity" min="1" value={item.quantity} onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))} className="w-full p-2.5 bg-white md:bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm text-center" placeholder="Qty" />
                      <input type="number" aria-label="Price" min="0" step="0.01" value={item.price || ''} onChange={(e) => updateItem(item.id, 'price', Number(e.target.value))} className="w-full p-2.5 bg-white md:bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm text-right" placeholder="0.00" />
                    </div>
                    <button aria-label="Remove item" onClick={() => removeItem(item.id)} className="md:col-span-1 p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex justify-center w-full md:w-auto border border-slate-200 md:border-transparent bg-white md:bg-transparent">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              
              <button onClick={addItem} className="flex items-center text-indigo-600 hover:text-indigo-700 font-medium mt-4 text-sm px-2 py-1 rounded-lg hover:bg-indigo-50 transition-colors">
                <Plus className="w-4 h-4 mr-1.5" /> Add new item
              </button>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-2">Notes / Terms</label>
              <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm resize-none" placeholder="Thank you for your business! Payment is expected within 30 days." />
            </div>
          </section>

          {/* PDF Preview */}
          <section className="xl:sticky xl:top-8 bg-slate-200/50 p-4 md:p-8 rounded-2xl border border-slate-200">
            <h2 className="text-xl font-semibold mb-6 text-slate-800 flex items-center">
              Live Preview
            </h2>
            <div ref={printRef} className="bg-white p-8 md:p-10 rounded-xl shadow-xl w-full aspect-[1/1.414] flex flex-col mx-auto max-w-2xl text-slate-800">
              {/* Header */}
              <div className="flex justify-between items-start mb-12">
                <div className="flex flex-col gap-4">
                  {logo && <img src={logo} alt="Company Logo" className="h-12 object-contain self-start" />}
                  <div>
                    <h2 className="text-4xl font-bold text-slate-900 tracking-tight mb-2">INVOICE</h2>
                    <p className="text-slate-500 text-sm font-medium">#{invoiceNumber}</p>
                  </div>
                </div>
                <div className="text-right">
                  <h3 className="font-bold text-slate-900 text-lg">{billFrom || 'Your Company'}</h3>
                  <div className="mt-2 text-slate-500 text-sm space-y-1">
                    <p>Date: <span className="text-slate-800 font-medium">{date}</span></p>
                    {dueDate && <p>Due: <span className="text-slate-800 font-medium">{dueDate}</span></p>}
                  </div>
                </div>
              </div>

              {/* Bill To */}
              <div className="mb-10">
                <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Billed To</h4>
                <p className="text-slate-900 font-semibold text-lg">{billTo || 'Client Name'}</p>
              </div>

              {/* Table */}
              <table className="w-full mb-8">
                <thead>
                  <tr className="border-b-2 border-slate-800 text-slate-800 text-sm">
                    <th className="text-left font-bold py-3">Description</th>
                    <th className="text-center font-bold py-3">Qty</th>
                    <th className="text-right font-bold py-3">Price</th>
                    <th className="text-right font-bold py-3">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100 text-sm">
                      <td className="py-4 text-slate-800">{item.description || <span className="text-slate-300 italic">Item description</span>}</td>
                      <td className="py-4 text-center text-slate-600">{item.quantity}</td>
                      <td className="py-4 text-right text-slate-600">${(item.price || 0).toFixed(2)}</td>
                      <td className="py-4 text-right text-slate-900 font-medium">${(item.quantity * (item.price || 0)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="mt-auto">
                <div className="flex justify-end mb-8">
                  <div className="w-64 space-y-3 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg text-slate-900 pt-3 border-t-2 border-slate-800">
                      <span>Total Due</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {notes && (
                  <div className="pt-6 border-t border-slate-200">
                    <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Notes</h4>
                    <p className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">{notes}</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Upload, Plus, FileText } from 'lucide-react';

export default function App() {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    // Auto-generate invoice number and date on load
    const now = new Date();
    setInvoiceNumber(`INV-${now.getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`);
    setDate(now.toISOString().split('T')[0]);
  }, []);

  const [billFrom, setBillFrom] = useState('IRVING Design');
  const [billTo, setBillTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState([{ id: 1, description: '', quantity: 1, price: 0 }]);
  const [notes, setNotes] = useState('');

  const addItem = () => {
    setItems([...items, { id: Date.now(), description: '', quantity: 1, price: 0 }]);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Modern Invoice Builder V2</h1>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Invoice Details Form */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold mb-4 text-slate-800">Invoice Details</h2>
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-500 mb-6">
            <Upload className="mx-auto mb-2 text-slate-400" />
            <p>Drag & drop your work photo here or <span className="text-indigo-600 cursor-pointer">browse</span></p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input type="text" value={billFrom} onChange={e => setBillFrom(e.target.value)} className="p-2 border rounded-lg" placeholder="Bill From" />
            <input type="text" value={billTo} onChange={e => setBillTo(e.target.value)} className="p-2 border rounded-lg" placeholder="Bill To" />
          </div>
          
          <div className="grid grid-cols-3 gap-4 mb-6">
            <input type="text" value={invoiceNumber} readOnly className="p-2 border rounded-lg bg-slate-50" />
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="p-2 border rounded-lg" />
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="p-2 border rounded-lg" />
          </div>

          <h3 className="font-semibold mb-2">Items</h3>
          {items.map((item, index) => (
            <div key={item.id} className="grid grid-cols-4 gap-2 mb-2">
              <input type="text" className="col-span-2 p-2 border rounded-lg" placeholder="Description" />
              <input type="number" className="p-2 border rounded-lg" placeholder="Qty" />
              <input type="number" className="p-2 border rounded-lg" placeholder="Price" />
            </div>
          ))}
          <button onClick={addItem} className="flex items-center text-indigo-600 font-medium mt-2">
            <Plus className="w-4 h-4 mr-1" /> Add item
          </button>
        </section>

        {/* PDF Preview */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold mb-4 text-slate-800">PDF Preview</h2>
          <div className="border border-slate-200 rounded-xl p-8 bg-slate-50 h-full">
            <div className="bg-white p-8 rounded-lg shadow-sm">
              <h3 className="text-2xl font-bold text-slate-900">INVOICE</h3>
              <p className="text-slate-500">No: {invoiceNumber}</p>
              <p className="text-slate-500">Date: {date}</p>
              <hr className="my-4" />
              <p><strong>From:</strong> {billFrom}</p>
              <p><strong>To:</strong> {billTo}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import api from '../api';
import Nav from '../components/Nav';

const CATEGORIES = ['Catering','Decoration','Photography','Videography','Music/DJ','Venue','Transport','Flowers','Invitation','Makeup','Other'];
const STATUSES = ['pending','confirmed','contracted','completed'];
const STATUS_COLOR = { pending:'bg-yellow-500/20 text-yellow-400', confirmed:'bg-blue-500/20 text-blue-400', contracted:'bg-purple-500/20 text-purple-400', completed:'bg-green-500/20 text-green-400' };

const EMPTY = { name:'', category:'Catering', contact_person:'', email:'', phone:'', total_amount:'', amount_paid:'', setup_time:'', notes:'', contract_url:'', status:'pending' };

function Modal({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export default function VendorCommand() {
  const qc = useQueryClient();
  const [weddingId, setWeddingId] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [deleting, setDeleting] = useState(null);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const { data: weddings = [] } = useQuery({ queryKey: ['weddings'], queryFn: () => api.get('/api/weddings').then(r => r.data) });
  const { data: vendors = [], isLoading } = useQuery({
    queryKey: ['vendors', weddingId], enabled: !!weddingId,
    queryFn: () => api.get(`/api/vendors/${weddingId}`).then(r => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: body => editing ? api.put(`/api/vendors/${editing.id}`, body) : api.post('/api/vendors', { ...body, wedding_id: weddingId }),
    onSuccess: () => { qc.invalidateQueries(['vendors', weddingId]); setShowModal(false); setEditing(null); setForm(EMPTY); toast.success(editing ? 'Vendor updated' : 'Vendor added'); },
    onError: err => toast.error(err.response?.data?.detail || 'Failed to save vendor'),
  });

  const deleteMutation = useMutation({
    mutationFn: id => api.delete(`/api/vendors/${id}`),
    onSuccess: () => { qc.invalidateQueries(['vendors', weddingId]); setDeleting(null); toast.success('Vendor removed'); },
  });

  const openAdd = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit = v => { setEditing(v); setForm({ ...EMPTY, ...v, total_amount: v.total_amount || '', amount_paid: v.amount_paid || '' }); setShowModal(true); };

  const totalBudget = vendors.reduce((s, v) => s + (parseFloat(v.total_amount) || 0), 0);
  const totalPaid = vendors.reduce((s, v) => s + (parseFloat(v.amount_paid) || 0), 0);

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Nav />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-3xl text-white">Vendor Command Center</h2>
          <button data-testid="add-vendor-btn" onClick={openAdd} disabled={!weddingId}
            className="px-4 py-2 rounded-lg bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 text-black font-semibold text-sm transition-colors">
            + Add Vendor
          </button>
        </div>

        <div className="flex gap-3 mb-6">
          <select value={weddingId} onChange={e => setWeddingId(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500">
            <option value="">Select Wedding</option>
            {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
          </select>
        </div>

        {weddingId && vendors.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[['Total Vendors', vendors.length,'text-white'],['Total Budget', `₹${totalBudget.toLocaleString('en-IN')}`, 'text-yellow-400'],['Outstanding', `₹${(totalBudget-totalPaid).toLocaleString('en-IN')}`, totalBudget-totalPaid > 0 ? 'text-red-400' : 'text-green-400']].map(([l,v,c]) => (
              <div key={l} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="text-xs text-gray-500 mb-1">{l}</div>
                <div className={`text-2xl font-semibold ${c}`}>{v}</div>
              </div>
            ))}
          </div>
        )}

        {!weddingId ? (
          <div className="text-center py-20 text-gray-600">Select a wedding to view vendors</div>
        ) : isLoading ? (
          <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-900 rounded-lg animate-pulse" />)}</div>
        ) : vendors.length === 0 ? (
          <div className="text-center py-20 text-gray-600">
            <div className="text-4xl mb-3">🤝</div>
            <div>No vendors yet. Add your first vendor.</div>
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden" data-testid="vendor-table">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-800/50">
                  <tr>{['Vendor','Category','Contact','Total','Paid','Due','Status',''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-gray-400 font-medium">{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {vendors.map(v => {
                    const due = (parseFloat(v.total_amount)||0) - (parseFloat(v.amount_paid)||0);
                    return (
                      <tr key={v.id} data-testid="vendor-row" className="border-t border-gray-800 hover:bg-gray-800/30 transition-colors">
                        <td className="px-4 py-3 text-white font-medium">{v.name}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{v.category}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{v.contact_person || v.phone || '—'}</td>
                        <td className="px-4 py-3 text-gray-300">₹{parseFloat(v.total_amount||0).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-green-400">₹{parseFloat(v.amount_paid||0).toLocaleString('en-IN')}</td>
                        <td className={`px-4 py-3 font-medium ${due > 0 ? 'text-red-400' : 'text-gray-500'}`}>₹{due.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs ${STATUS_COLOR[v.status]||'bg-gray-800 text-gray-400'}`}>{v.status}</span></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => openEdit(v)} className="text-xs text-yellow-500 hover:text-yellow-400">Edit</button>
                            <button onClick={() => setDeleting(v)} className="text-xs text-red-500 hover:text-red-400">Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Modal open={showModal} onClose={() => { setShowModal(false); setEditing(null); }}>
        <h3 className="font-serif text-xl text-white mb-5">{editing ? 'Edit Vendor' : 'Add Vendor'}</h3>
        <form onSubmit={e => { e.preventDefault(); saveMutation.mutate({ ...form, total_amount: parseFloat(form.total_amount)||null, amount_paid: parseFloat(form.amount_paid)||null }); }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Vendor Name *</label>
              <input data-testid="vendor-name-input" required value={form.name} onChange={set('name')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Category</label>
              <select data-testid="vendor-category-select" value={form.category} onChange={set('category')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Status</label>
              <select value={form.status} onChange={set('status')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {[['contact_person','Contact Person'],['phone','Phone'],['email','Email']].map(([k,l]) => (
              <div key={k}>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">{l}</label>
                <input value={form[k]} onChange={set(k)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
              </div>
            ))}
            {[['total_amount','Total Amount (₹)'],['amount_paid','Amount Paid (₹)']].map(([k,l]) => (
              <div key={k}>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">{l}</label>
                <input type="number" min="0" value={form[k]} onChange={set(k)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
              </div>
            ))}
            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Notes</label>
              <textarea value={form.notes} onChange={set('notes')} rows={2}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500 resize-none" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="flex-1 py-2.5 rounded-lg border border-gray-700 text-gray-400 text-sm">Cancel</button>
            <button data-testid="save-vendor-btn" type="submit" disabled={saveMutation.isPending}
              className="flex-1 py-2.5 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-black font-semibold text-sm disabled:opacity-50">
              {saveMutation.isPending ? 'Saving...' : editing ? 'Update Vendor' : 'Add Vendor'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleting} onClose={() => setDeleting(null)}>
        <h3 className="font-serif text-xl text-white mb-3">Remove Vendor?</h3>
        <p className="text-gray-400 text-sm mb-5">Remove <strong className="text-white">{deleting?.name}</strong>?</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleting(null)} className="flex-1 py-2.5 rounded-lg border border-gray-700 text-gray-400 text-sm">Cancel</button>
          <button onClick={() => deleteMutation.mutate(deleting.id)} disabled={deleteMutation.isPending}
            className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-sm disabled:opacity-50">
            {deleteMutation.isPending ? 'Removing...' : 'Remove'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import api from '../api';
import Nav from '../components/Nav';

const VIP_BADGE = { vvip: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', vip: 'bg-gray-400/20 text-gray-300 border-gray-400/30', standard: 'bg-gray-800 text-gray-500 border-gray-700' };
const SIDE_BADGE = { bride: 'bg-rose-500/20 text-rose-400', groom: 'bg-blue-500/20 text-blue-400', both: 'bg-purple-500/20 text-purple-400' };
const STATUS_BADGE = { confirmed: 'bg-green-500/20 text-green-400', declined: 'bg-red-500/20 text-red-400', pending: 'bg-yellow-500/20 text-yellow-400', maybe: 'bg-orange-500/20 text-orange-400' };

function Badge({ cls, label }) {
  return <span className={`px-2 py-0.5 rounded text-xs border ${cls}`}>{label}</span>;
}

const EMPTY = { name:'', phone:'', email:'', family_side:'both', vip_level:'standard', rsvp_status:'pending', guest_count:1, arrival_date:'', arrival_time:'', flight_number:'', hotel_required:false, pickup_required:false, special_requests:'', notes:'' };

function Modal({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export default function GuestIntelligence() {
  const qc = useQueryClient();
  const [weddingId, setWeddingId] = useState('');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSide, setFilterSide] = useState('all');
  const [filterVip, setFilterVip] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [deleting, setDeleting] = useState(null);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const { data: weddings = [] } = useQuery({ queryKey: ['weddings'], queryFn: () => api.get('/api/weddings').then(r => r.data) });
  const { data: guests = [], isLoading } = useQuery({
    queryKey: ['guests', weddingId], enabled: !!weddingId,
    queryFn: () => api.get(`/api/guests/${weddingId}`).then(r => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: body => editing ? api.put(`/api/guests/${editing.id}`, body) : api.post('/api/guests', { ...body, wedding_id: weddingId }),
    onSuccess: () => { qc.invalidateQueries(['guests', weddingId]); setShowModal(false); setEditing(null); setForm(EMPTY); toast.success(editing ? 'Guest updated' : 'Guest added'); },
    onError: err => toast.error(err.response?.data?.detail || 'Failed to save guest'),
  });

  const deleteMutation = useMutation({
    mutationFn: id => api.delete(`/api/guests/${id}`),
    onSuccess: () => { qc.invalidateQueries(['guests', weddingId]); setDeleting(null); toast.success('Guest removed'); },
    onError: err => toast.error(err.response?.data?.detail || 'Failed to delete'),
  });

  const openAdd = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit = g => { setEditing(g); setForm({ ...EMPTY, ...g }); setShowModal(true); };

  const filtered = guests.filter(g => {
    if (search && !g.name.toLowerCase().includes(search.toLowerCase()) && !(g.phone || '').includes(search)) return false;
    if (filterStatus !== 'all' && g.rsvp_status !== filterStatus) return false;
    if (filterSide !== 'all' && g.family_side !== filterSide) return false;
    if (filterVip !== 'all' && g.vip_level !== filterVip) return false;
    return true;
  });

  const exportCsv = () => { window.location.href = `/api/guests/${weddingId}/export-csv`; };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Nav />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-3xl text-white">Guest Intelligence</h2>
          <div className="flex gap-3">
            {weddingId && <button onClick={exportCsv} className="px-3 py-2 rounded-lg border border-gray-700 text-gray-400 text-sm hover:border-gray-600 transition-colors">Export CSV</button>}
            <button data-testid="add-guest-btn" onClick={openAdd} disabled={!weddingId}
              className="px-4 py-2 rounded-lg bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 text-black font-semibold text-sm transition-colors">
              + Add Guest
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <select value={weddingId} onChange={e => setWeddingId(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500">
            <option value="">Select Wedding</option>
            {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
          </select>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or phone…"
            className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500 flex-1 min-w-40" />
          {[['filterStatus','Status',['all','confirmed','declined','pending','maybe']],['filterSide','Side',['all','bride','groom','both']],['filterVip','VIP',['all','vvip','vip','standard']]].map(([key,label,opts]) => (
            <select key={key} value={eval(key)} onChange={e => ({filterStatus:setFilterStatus,filterSide:setFilterSide,filterVip:setFilterVip}[key])(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500">
              {opts.map(o => <option key={o} value={o}>{o === 'all' ? `All ${label}` : o.toUpperCase()}</option>)}
            </select>
          ))}
        </div>

        {!weddingId ? (
          <div className="text-center py-20 text-gray-600">Select a wedding to view guests</div>
        ) : isLoading ? (
          <div className="space-y-2">{[1,2,3,4,5].map(i => <div key={i} className="h-12 bg-gray-900 rounded-lg animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-600">
            <div className="text-4xl mb-3">👥</div>
            <div>{guests.length === 0 ? 'No guests yet. Add your first guest or import a CSV.' : 'No guests match your filters.'}</div>
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-800 text-xs text-gray-500">{filtered.length} guests</div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="guest-table">
                <thead className="bg-gray-800/50">
                  <tr>{['Name','Phone','Side','VIP','RSVP Status','Count','Arrival','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-gray-400 font-medium">{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {filtered.map(g => (
                    <tr key={g.id} data-testid="guest-row" className="border-t border-gray-800 hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-3 text-white font-medium">{g.name}</td>
                      <td className="px-4 py-3 text-gray-400">{g.phone || '—'}</td>
                      <td className="px-4 py-3"><Badge cls={SIDE_BADGE[g.family_side] || 'bg-gray-800 text-gray-500'} label={g.family_side || '—'} /></td>
                      <td className="px-4 py-3"><Badge cls={VIP_BADGE[g.vip_level] || VIP_BADGE.standard} label={(g.vip_level || 'standard').toUpperCase()} /></td>
                      <td className="px-4 py-3"><Badge cls={STATUS_BADGE[g.rsvp_status] || 'bg-gray-800 text-gray-500'} label={g.rsvp_status} /></td>
                      <td className="px-4 py-3 text-gray-400">{g.guest_count}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{g.arrival_date || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(g)} className="text-xs text-yellow-500 hover:text-yellow-400 transition-colors">Edit</button>
                          <button data-testid="delete-guest-btn" onClick={() => setDeleting(g)} className="text-xs text-red-500 hover:text-red-400 transition-colors">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Add/Edit Modal */}
      <Modal open={showModal} onClose={() => { setShowModal(false); setEditing(null); }}>
        <h3 className="font-serif text-xl text-white mb-5">{editing ? 'Edit Guest' : 'Add Guest'}</h3>
        <form onSubmit={e => { e.preventDefault(); saveMutation.mutate({ ...form, guest_count: parseInt(form.guest_count) || 1 }); }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Full Name *</label>
              <input data-testid="guest-name-input" required value={form.name} onChange={set('name')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Phone</label>
              <input data-testid="guest-phone-input" value={form.phone} onChange={set('phone')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" placeholder="+91..." />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Email</label>
              <input type="email" value={form.email} onChange={set('email')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Family Side</label>
              <select data-testid="guest-family-side-select" value={form.family_side} onChange={set('family_side')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
                <option value="bride">Bride's Side</option><option value="groom">Groom's Side</option><option value="both">Both</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">VIP Level</label>
              <select data-testid="guest-vip-level-select" value={form.vip_level} onChange={set('vip_level')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
                <option value="standard">Standard</option><option value="vip">VIP</option><option value="vvip">VVIP</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">RSVP Status</label>
              <select data-testid="guest-rsvp-status-select" value={form.rsvp_status} onChange={set('rsvp_status')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
                <option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="declined">Declined</option><option value="maybe">Maybe</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Guest Count</label>
              <input data-testid="guest-count-input" type="number" min="1" value={form.guest_count} onChange={set('guest_count')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Arrival Date</label>
              <input type="date" value={form.arrival_date} onChange={set('arrival_date')}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Flight / Train</label>
              <input value={form.flight_number} onChange={set('flight_number')} placeholder="6E 2451"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
            </div>
            <div className="flex gap-4 items-center pt-5">
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input type="checkbox" checked={form.hotel_required} onChange={set('hotel_required')} className="accent-yellow-500" />
                Hotel needed
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input type="checkbox" checked={form.pickup_required} onChange={set('pickup_required')} className="accent-yellow-500" />
                Pickup needed
              </label>
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Notes</label>
              <textarea value={form.notes} onChange={set('notes')} rows={2}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500 resize-none" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="flex-1 py-2.5 rounded-lg border border-gray-700 text-gray-400 text-sm transition-colors">Cancel</button>
            <button data-testid="save-guest-btn" type="submit" disabled={saveMutation.isPending}
              className="flex-1 py-2.5 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-black font-semibold text-sm disabled:opacity-50 transition-colors">
              {saveMutation.isPending ? 'Saving...' : editing ? 'Update Guest' : 'Add Guest'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleting} onClose={() => setDeleting(null)}>
        <h3 className="font-serif text-xl text-white mb-3">Remove Guest?</h3>
        <p className="text-gray-400 text-sm mb-5">Remove <strong className="text-white">{deleting?.name}</strong> from the guest list?</p>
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

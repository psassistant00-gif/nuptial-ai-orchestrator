import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import api from '../api';
import Nav from '../components/Nav';

const STATUS_COLORS = { planning: 'text-yellow-400', confirmed: 'text-green-400', completed: 'text-gray-400' };

function Modal({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

const EMPTY_WEDDING = { title: '', couple_names: '', wedding_date: '', location: '', total_guests: 0 };

export default function Dashboard() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importWeddingId, setImportWeddingId] = useState('');
  const [form, setForm] = useState(EMPTY_WEDDING);
  const [previewRows, setPreviewRows] = useState([]);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef();

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const { data: weddings = [], isLoading } = useQuery({
    queryKey: ['weddings'],
    queryFn: () => api.get('/api/weddings').then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: body => api.post('/api/weddings', body),
    onSuccess: () => { qc.invalidateQueries(['weddings']); setShowCreate(false); setForm(EMPTY_WEDDING); toast.success('Wedding created'); },
    onError: err => toast.error(err.response?.data?.detail || 'Failed to create wedding'),
  });

  const normaliseStatus = v => {
    const m = { yes: 'confirmed', y: 'confirmed', confirmed: 'confirmed', no: 'declined', declined: 'declined', maybe: 'maybe', pending: 'pending', '': 'pending' };
    return m[(v || '').toLowerCase().trim()] || 'pending';
  };
  const normaliseVip = v => {
    const m = { vvip: 'vvip', vip: 'vip', standard: 'standard', normal: 'standard', '': 'standard' };
    return m[(v || '').toLowerCase().trim()] || 'standard';
  };
  const normaliseSide = v => {
    const m = { bride: 'bride', groom: 'groom', both: 'both', b: 'bride', g: 'groom' };
    return m[(v || '').toLowerCase().trim()] || 'both';
  };

  const parseRows = rows => rows
    .filter(r => r.Name || r.name)
    .map(r => ({
      name: r.Name || r.name || '',
      phone: r.Phone || r.phone || r.Mobile || r.mobile || '',
      email: r.Email || r.email || '',
      family_side: normaliseSide(r['Family Side'] || r.family_side || r.Side || r.side || ''),
      vip_level: normaliseVip(r['VIP Level'] || r.vip_level || r.VIP || r.vip || ''),
      guest_count: parseInt(r['Guest Count'] || r.guest_count || r.Count || r.count || '1') || 1,
      rsvp_status: normaliseStatus(r['RSVP Status'] || r.rsvp_status || r.RSVP || r.Status || r.status || ''),
      notes: r.Notes || r.notes || r.Remarks || r.remarks || '',
    }));

  const handleFile = e => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'csv') {
      Papa.parse(file, {
        header: true, skipEmptyLines: true,
        complete: results => setPreviewRows(parseRows(results.data)),
        error: err => toast.error('CSV parse error: ' + err.message),
      });
    } else if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = ev => {
        const wb = XLSX.read(ev.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws, { defval: '' });
        setPreviewRows(parseRows(data));
      };
      reader.readAsArrayBuffer(file);
    } else {
      toast.error('Please upload a .csv or .xlsx file');
    }
  };

  const doImport = async () => {
    if (!importWeddingId) { toast.error('Select a wedding first'); return; }
    if (!previewRows.length) { toast.error('No rows to import'); return; }
    setImporting(true);
    try {
      const { data } = await api.post('/api/guests/bulk-import', { wedding_id: importWeddingId, guests: previewRows });
      toast.success(`Imported ${data.created} guests (${data.skipped} skipped as duplicates)`);
      setShowImport(false); setPreviewRows([]); if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Import failed');
    } finally { setImporting(false); }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Nav />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl text-white">Weddings</h2>
            <p className="text-gray-500 text-sm mt-1">{weddings.length} event{weddings.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex gap-3">
            <button
              data-testid="import-guests-btn"
              onClick={() => setShowImport(true)}
              className="px-4 py-2 rounded-lg border border-yellow-600/40 text-yellow-500 text-sm hover:bg-yellow-600/10 transition-colors"
            >
              Import Guests (CSV/Excel)
            </button>
            <button
              data-testid="create-wedding-btn"
              onClick={() => setShowCreate(true)}
              className="px-4 py-2 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-black font-semibold text-sm transition-colors"
            >
              + New Wedding
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-40 bg-gray-900 rounded-2xl animate-pulse" />)}
          </div>
        ) : weddings.length === 0 ? (
          <div className="text-center py-20 text-gray-600">
            <div className="text-5xl mb-4">💍</div>
            <div className="text-lg text-gray-500">No weddings yet</div>
            <div className="text-sm mt-1">Create your first wedding to get started</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {weddings.map(w => (
              <Link
                key={w.id}
                data-testid="wedding-card"
                to={`/guests?wedding=${w.id}`}
                className="block bg-gray-900 border border-gray-800 hover:border-yellow-600/40 rounded-2xl p-5 transition-all hover:bg-gray-900/80 group"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-serif text-white text-lg group-hover:text-yellow-400 transition-colors">{w.title}</h3>
                  <span className={`text-xs capitalize ${STATUS_COLORS[w.status] || 'text-gray-400'}`}>{w.status}</span>
                </div>
                <div className="text-gray-400 text-sm space-y-1">
                  <div>{w.couple_names}</div>
                  <div>{w.wedding_date}</div>
                  <div className="text-gray-500">{w.location}</div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-800 flex gap-4 text-xs text-gray-500">
                  <span>{w.total_guests || 0} guests</span>
                  <span className="text-yellow-600/60 group-hover:text-yellow-500 ml-auto transition-colors">View →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* Create Wedding Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)}>
        <h3 className="font-serif text-xl text-white mb-5">New Wedding</h3>
        <form onSubmit={e => { e.preventDefault(); createMutation.mutate({ ...form, total_guests: parseInt(form.total_guests) || 0 }); }} className="space-y-4">
          {[['title','Wedding Title','Sharma-Gupta Wedding'],['couple_names','Couple Names','Rahul & Priya'],['wedding_date','Wedding Date',''],['location','Venue','Taj Mahal Palace, Mumbai']].map(([k,l,ph]) => (
            <div key={k}>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">{l}</label>
              <input
                type={k === 'wedding_date' ? 'date' : 'text'} required={k !== 'location'}
                value={form[k]} onChange={set(k)}
                placeholder={ph}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500 transition-colors"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Expected Guests</label>
            <input type="number" min="0" value={form.total_guests} onChange={set('total_guests')}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500 transition-colors" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-2.5 rounded-lg border border-gray-700 text-gray-400 text-sm hover:border-gray-600 transition-colors">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="flex-1 py-2.5 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-black font-semibold text-sm disabled:opacity-50 transition-colors">
              {createMutation.isPending ? 'Creating...' : 'Create Wedding'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Import Modal */}
      <Modal open={showImport} onClose={() => { setShowImport(false); setPreviewRows([]); }}>
        <h3 className="font-serif text-xl text-white mb-5">Import Guests</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Select Wedding</label>
            <select value={importWeddingId} onChange={e => setImportWeddingId(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
              <option value="">-- Choose Wedding --</option>
              {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Upload CSV or Excel</label>
            <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" onChange={handleFile}
              className="w-full text-gray-400 text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-yellow-600/20 file:text-yellow-400 file:text-xs file:cursor-pointer hover:file:bg-yellow-600/30" />
            <p className="text-xs text-gray-600 mt-1">Columns: Name, Phone, Email, Family Side, VIP Level, Guest Count, RSVP Status, Notes</p>
          </div>

          {previewRows.length > 0 && (
            <div>
              <div className="text-xs text-gray-400 mb-2">{previewRows.length} rows detected — preview (first 5):</div>
              <div className="overflow-x-auto rounded-lg border border-gray-700 max-h-48">
                <table className="w-full text-xs">
                  <thead className="bg-gray-800 sticky top-0">
                    <tr>
                      {['Name','Phone','Side','VIP','Status','Count'].map(h => (
                        <th key={h} className="px-2 py-2 text-left text-gray-400">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.slice(0,5).map((r,i) => (
                      <tr key={i} className="border-t border-gray-800">
                        <td className="px-2 py-1.5 text-white">{r.name}</td>
                        <td className="px-2 py-1.5 text-gray-400">{r.phone}</td>
                        <td className="px-2 py-1.5 text-gray-400">{r.family_side}</td>
                        <td className="px-2 py-1.5 text-gray-400">{r.vip_level}</td>
                        <td className="px-2 py-1.5 text-gray-400">{r.rsvp_status}</td>
                        <td className="px-2 py-1.5 text-gray-400">{r.guest_count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button onClick={() => { setShowImport(false); setPreviewRows([]); }} className="flex-1 py-2.5 rounded-lg border border-gray-700 text-gray-400 text-sm transition-colors hover:border-gray-600">Cancel</button>
            <button onClick={doImport} disabled={importing || !previewRows.length || !importWeddingId}
              className="flex-1 py-2.5 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-black font-semibold text-sm disabled:opacity-50 transition-colors">
              {importing ? 'Importing...' : `Import ${previewRows.length} Guests`}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

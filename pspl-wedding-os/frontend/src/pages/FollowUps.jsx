import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import api from '../api';
import Nav from '../components/Nav';

const PRIORITY_STYLE = {
  urgent: 'bg-red-500/20 text-red-400 border-red-500/30',
  high:   'bg-orange-500/20 text-orange-400 border-orange-500/30',
  normal: 'bg-gray-700 text-gray-400 border-gray-600',
};

function LogModal({ guest, onClose }) {
  const qc = useQueryClient();
  const [channel, setChannel] = useState('whatsapp');
  const [notes, setNotes] = useState('');
  const [outcome, setOutcome] = useState('no_response');

  const logMutation = useMutation({
    mutationFn: body => api.post('/api/rsvp/communication-log', body),
    onSuccess: () => {
      qc.invalidateQueries(['follow-ups']);
      toast.success('Contact logged');
      onClose();
    },
    onError: err => toast.error(err.response?.data?.detail || 'Failed to log'),
  });

  const submit = e => {
    e.preventDefault();
    logMutation.mutate({ guest_id: guest.id, channel, notes, outcome });
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <h3 className="font-serif text-xl text-white mb-1">Log Contact</h3>
        <p className="text-gray-500 text-sm mb-5">{guest.name}</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Channel</label>
            <select value={channel} onChange={e => setChannel(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
              <option value="whatsapp">WhatsApp</option>
              <option value="call">Phone Call</option>
              <option value="email">Email</option>
              <option value="in_person">In Person</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Outcome</label>
            <select value={outcome} onChange={e => setOutcome(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
              <option value="no_response">No Response</option>
              <option value="confirmed">Confirmed</option>
              <option value="declined">Declined</option>
              <option value="maybe">Maybe / Tentative</option>
              <option value="callback">Requested Callback</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
              placeholder="What was discussed…"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500 resize-none" />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-gray-700 text-gray-400 text-sm hover:border-gray-600 transition-colors">Cancel</button>
            <button type="submit" disabled={logMutation.isPending}
              className="flex-1 py-2.5 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-black font-semibold text-sm disabled:opacity-50 transition-colors">
              {logMutation.isPending ? 'Saving…' : 'Log Contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function FollowUps() {
  const [weddingId, setWeddingId] = useState('');
  const [logging, setLogging] = useState(null);

  const { data: weddings = [] } = useQuery({
    queryKey: ['weddings'],
    queryFn: () => api.get('/api/weddings').then(r => r.data),
  });

  const { data: followUps = [], isLoading } = useQuery({
    queryKey: ['follow-ups', weddingId],
    enabled: !!weddingId,
    queryFn: () => api.get(`/api/rsvp/follow-ups/${weddingId}`).then(r => r.data),
    refetchInterval: 60_000,
  });

  const urgent = followUps.filter(g => g.priority === 'urgent').length;
  const high   = followUps.filter(g => g.priority === 'high').length;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Nav />
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl text-white">Follow-ups</h2>
            <p className="text-gray-500 text-sm mt-1">Pending &amp; maybe guests — sorted by last contact</p>
          </div>
          <select
            value={weddingId}
            onChange={e => setWeddingId(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500"
          >
            <option value="">Select Wedding</option>
            {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
          </select>
        </div>

        {weddingId && !isLoading && followUps.length > 0 && (
          <div className="flex gap-3 mb-6">
            <div className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {urgent} urgent (5+ days)
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm">
              {high} high (3–4 days)
            </div>
            <div className="ml-auto text-xs text-gray-500 self-center">{followUps.length} total pending</div>
          </div>
        )}

        {!weddingId ? (
          <div className="text-center py-20 text-gray-600">Select a wedding to see follow-up queue</div>
        ) : isLoading ? (
          <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-gray-900 rounded-xl animate-pulse" />)}</div>
        ) : followUps.length === 0 ? (
          <div className="text-center py-20 text-gray-600">
            <div className="text-4xl mb-3">✅</div>
            <div className="text-gray-500">No pending follow-ups — all guests have responded!</div>
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-800/50">
                  <tr>
                    {['Guest','Phone','Status','Priority','Days Since Contact','Action'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs text-gray-400 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {followUps.map(g => (
                    <tr key={g.id} className="border-t border-gray-800 hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-3 text-white font-medium">{g.name}</td>
                      <td className="px-4 py-3 text-gray-400">{g.phone || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs border ${g.rsvp_status === 'maybe' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'}`}>
                          {g.rsvp_status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs border ${PRIORITY_STYLE[g.priority]}`}>
                          {g.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400">{g.days_since_contact}d</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setLogging(g)}
                          className="text-xs text-yellow-500 hover:text-yellow-400 transition-colors px-2 py-1 rounded border border-yellow-600/30 hover:border-yellow-500/50"
                        >
                          Log Contact
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {logging && <LogModal guest={logging} onClose={() => setLogging(null)} />}
    </div>
  );
}

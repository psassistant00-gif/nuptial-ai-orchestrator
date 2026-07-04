import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import api from '../api';
import Nav from '../components/Nav';

const VIP_BADGE = { vvip:'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30', vip:'bg-gray-300/20 text-gray-300 border border-gray-400/30', standard:'bg-gray-800 text-gray-600 border border-gray-700' };
const SIDE_BADGE = { bride:'bg-rose-500/20 text-rose-400', groom:'bg-blue-500/20 text-blue-400', both:'bg-purple-500/20 text-purple-400' };
const STATUS_BADGE = { confirmed:'bg-green-500/20 text-green-400', declined:'bg-red-500/20 text-red-400', pending:'bg-yellow-500/20 text-yellow-400', maybe:'bg-orange-500/20 text-orange-400' };
const ALERT_STYLE = { critical:'bg-red-500/10 border-red-500/30 text-red-400', warning:'bg-yellow-500/10 border-yellow-500/30 text-yellow-400', info:'bg-blue-500/10 border-blue-500/30 text-blue-400' };

function Badge({ cls, label }) {
  return <span className={`px-2 py-0.5 rounded text-xs ${cls}`}>{label}</span>;
}

function GuestCard({ g, onMarkContacted }) {
  return (
    <div className="bg-gray-800/50 rounded-xl p-3 space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <div className="font-medium text-white text-sm">{g.name}</div>
        <Badge cls={VIP_BADGE[g.vip_level] || VIP_BADGE.standard} label={(g.vip_level||'STD').toUpperCase()} />
      </div>
      {g.phone && <div className="text-xs text-gray-400">{g.phone}</div>}
      <div className="flex items-center gap-2">
        {g.family_side && <Badge cls={SIDE_BADGE[g.family_side]||''} label={g.family_side} />}
        <span className="text-xs text-gray-500">{g.days_since_contact}d ago</span>
      </div>
      <button data-testid="mark-contacted-btn" onClick={() => onMarkContacted(g.id)}
        className="w-full text-xs py-1.5 rounded-lg bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400 transition-colors">
        Mark Contacted
      </button>
    </div>
  );
}

export default function ControlTower() {
  const qc = useQueryClient();
  const [weddingId, setWeddingId] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activeTab, setActiveTab] = useState('queue');

  const { data: weddings = [] } = useQuery({ queryKey: ['weddings'], queryFn: () => api.get('/api/weddings').then(r => r.data) });

  const { data: tower, isLoading, refetch } = useQuery({
    queryKey: ['control-tower', weddingId], enabled: !!weddingId,
    queryFn: () => api.get(`/api/rsvp/control-tower/${weddingId}`).then(r => r.data),
    refetchInterval: 120_000,
    onSuccess: () => setLastUpdated(new Date()),
  });

  const contactMutation = useMutation({
    mutationFn: guest_id => api.post('/api/guests/mark-contacted', { guest_id }),
    onSuccess: () => { qc.invalidateQueries(['control-tower', weddingId]); toast.success('Contact time updated'); },
    onError: () => toast.error('Failed to mark contacted'),
  });

  const handleRefresh = () => { refetch(); setLastUpdated(new Date()); };

  const s = tower?.summary;

  const TILES = s ? [
    ['Total Guests', s.total_guests, 'text-white'],
    ['Confirmed', s.confirmed, 'text-green-400'],
    ['Declined', s.declined, 'text-red-400'],
    ['Pending', s.pending, 'text-yellow-400'],
    ['Confirmed Pax', s.total_confirmed_pax, 'text-green-300'],
    ['Hotel Needed', s.hotel_needed, 'text-blue-400'],
    ['Pickup Needed', s.pickup_needed, 'text-purple-400'],
    ['Response Rate', `${s.response_rate}%`, 'text-yellow-500'],
  ] : [];

  const queue = tower?.message_queue;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Nav />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-3xl text-white">RSVP Control Tower</h2>
          <div className="flex items-center gap-3">
            {lastUpdated && <span className="text-xs text-gray-600">Updated {lastUpdated.toLocaleTimeString()}</span>}
            <button data-testid="refresh-btn" onClick={handleRefresh}
              className="px-3 py-2 rounded-lg border border-gray-700 text-gray-400 text-sm hover:border-gray-600 transition-colors">
              Refresh
            </button>
          </div>
        </div>

        <div className="flex gap-3 mb-6">
          <select value={weddingId} onChange={e => setWeddingId(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500">
            <option value="">Select Wedding</option>
            {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
          </select>
        </div>

        {!weddingId ? (
          <div className="text-center py-20 text-gray-600">Select a wedding to open the Control Tower</div>
        ) : isLoading ? (
          <div className="grid grid-cols-4 gap-4">{[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-20 bg-gray-900 rounded-xl animate-pulse" />)}</div>
        ) : tower && (
          <>
            {/* Summary tiles */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6" data-testid="control-tower-summary">
              {TILES.map(([label, value, cls]) => (
                <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <div className="text-xs text-gray-500 mb-1">{label}</div>
                  <div className={`text-2xl font-semibold ${cls}`}>{value}</div>
                </div>
              ))}
            </div>

            {/* Alerts */}
            {tower.alerts?.length > 0 && (
              <div data-testid="alerts-section" className="mb-6 space-y-2">
                {tower.alerts.map((a, i) => (
                  <div key={i} className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm ${ALERT_STYLE[a.type] || ALERT_STYLE.info}`}>
                    <span>{a.type === 'critical' ? '🚨' : a.type === 'warning' ? '⚠️' : 'ℹ️'}</span>
                    <span>{a.message}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Tabs */}
            <div className="flex gap-1 mb-5 bg-gray-900 p-1 rounded-xl border border-gray-800 w-fit">
              {[['queue','Message Queue'],['vip','VIP Guests'],['table','Guest Ops Table'],['arrival','Arrival Timeline']].map(([t,l]) => (
                <button key={t} onClick={() => setActiveTab(t)}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${activeTab===t ? 'bg-yellow-600/20 text-yellow-400' : 'text-gray-500 hover:text-gray-300'}`}>
                  {l}
                </button>
              ))}
            </div>

            {/* Message Queue */}
            {activeTab === 'queue' && (
              <div data-testid="message-queue" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[['Urgent (5+ days)', queue?.urgent || [], 'border-red-500/30 bg-red-500/5'],['Overdue (3-5 days)', queue?.overdue || [], 'border-yellow-500/30 bg-yellow-500/5'],['Recently Contacted', queue?.recently_contacted || [], 'border-blue-500/30 bg-blue-500/5'],['No Response Yet', queue?.no_response_yet || [], 'border-gray-700 bg-gray-900']].map(([title, items, cls]) => (
                  <div key={title} className={`border rounded-2xl p-4 ${cls}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium text-gray-300">{title}</div>
                      <div className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">{items.length}</div>
                    </div>
                    {items.length === 0 ? (
                      <div className="text-xs text-gray-600 py-4 text-center">None</div>
                    ) : (
                      <div className="space-y-2 max-h-80 overflow-y-auto">
                        {items.map(g => <GuestCard key={g.id} g={g} onMarkContacted={id => contactMutation.mutate(id)} />)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* VIP Guests */}
            {activeTab === 'vip' && (
              <div className="space-y-6">
                {[['VVIP Guests', tower.vip_guests?.vvip||[], 'text-yellow-400'],['VIP Guests', tower.vip_guests?.vip||[], 'text-gray-300']].map(([title, items, cls]) => (
                  <div key={title}>
                    <h3 className={`font-serif text-xl mb-3 ${cls}`}>{title} ({items.length})</h3>
                    {items.length === 0 ? <div className="text-gray-600 text-sm">None</div> : (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {items.map(g => <GuestCard key={g.id} g={{...g, days_since_contact: 0}} onMarkContacted={id => contactMutation.mutate(id)} />)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Guest Ops Table */}
            {activeTab === 'table' && (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden" data-testid="guest-ops-table">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-800/50">
                      <tr>{['Name','Phone','Side','VIP','Status','Last Contacted','Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs text-gray-400 font-medium">{h}</th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {(tower.all_guests||[]).map(g => (
                        <tr key={g.id} className="border-t border-gray-800 hover:bg-gray-800/30 transition-colors">
                          <td className="px-4 py-3 text-white">{g.name}</td>
                          <td className="px-4 py-3 text-gray-400 text-xs">{g.phone||'—'}</td>
                          <td className="px-4 py-3"><Badge cls={SIDE_BADGE[g.family_side]||'text-gray-600'} label={g.family_side||'—'} /></td>
                          <td className="px-4 py-3"><Badge cls={VIP_BADGE[g.vip_level]||VIP_BADGE.standard} label={(g.vip_level||'STD').toUpperCase()} /></td>
                          <td className="px-4 py-3"><Badge cls={STATUS_BADGE[g.rsvp_status]||'text-gray-500'} label={g.rsvp_status} /></td>
                          <td className="px-4 py-3 text-xs text-gray-500">
                            {g.last_contacted_at ? new Date(g.last_contacted_at).toLocaleDateString() : 'Never'}
                          </td>
                          <td className="px-4 py-3">
                            <button data-testid="mark-contacted-btn" onClick={() => contactMutation.mutate(g.id)}
                              className="text-xs text-yellow-500 hover:text-yellow-400 transition-colors">
                              Mark Contacted
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Arrival Timeline */}
            {activeTab === 'arrival' && (
              <div className="space-y-3">
                <h3 className="font-serif text-xl text-white mb-4">Arrival Timeline ({tower.arrival_timeline?.length||0} guests)</h3>
                {!tower.arrival_timeline?.length ? (
                  <div className="text-gray-600 text-sm py-8 text-center">No confirmed guests with arrival dates</div>
                ) : (
                  tower.arrival_timeline.map(g => (
                    <div key={g.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-start gap-4">
                      <div className="text-center bg-yellow-600/10 border border-yellow-600/20 rounded-lg px-3 py-2 min-w-16">
                        <div className="text-xs text-gray-500">{g.arrival_date?.split('-')[1]}/{g.arrival_date?.split('-')[0]}</div>
                        <div className="text-yellow-400 font-semibold">{g.arrival_date?.split('-')[2]}</div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white font-medium">{g.name}</span>
                          <Badge cls={VIP_BADGE[g.vip_level]||VIP_BADGE.standard} label={(g.vip_level||'STD').toUpperCase()} />
                          {g.family_side && <Badge cls={SIDE_BADGE[g.family_side]||''} label={g.family_side} />}
                        </div>
                        <div className="text-xs text-gray-400 space-x-3">
                          {g.arrival_time && <span>Time: {g.arrival_time}</span>}
                          {g.flight_number && <span>Flight: {g.flight_number}</span>}
                          {g.hotel_required && <span className="text-blue-400">Hotel req.</span>}
                          {g.pickup_required && <span className="text-purple-400">Pickup req.</span>}
                          <span>{g.guest_count} pax</span>
                        </div>
                      </div>
                      <button onClick={() => contactMutation.mutate(g.id)}
                        className="text-xs text-yellow-500 hover:text-yellow-400 transition-colors whitespace-nowrap">
                        Mark Contacted
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

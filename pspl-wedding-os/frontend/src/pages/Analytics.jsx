import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api';
import Nav from '../components/Nav';

function Bar({ label, value, max, color }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="w-24 text-right text-xs text-gray-400 capitalize">{label}</div>
      <div className="flex-1 bg-gray-800 rounded-full h-3 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="w-10 text-xs text-gray-300 text-right">{value}</div>
    </div>
  );
}

function StatCard({ label, value, sub }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      <div className="text-3xl font-bold text-yellow-400">{value}</div>
      <div className="text-sm text-white mt-1">{label}</div>
      {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
    </div>
  );
}

export default function Analytics() {
  const [weddingId, setWeddingId] = useState('');

  const { data: weddings = [] } = useQuery({
    queryKey: ['weddings'],
    queryFn: () => api.get('/api/weddings').then(r => r.data),
  });

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics', weddingId],
    enabled: !!weddingId,
    queryFn: () => api.get(`/api/rsvp/analytics/${weddingId}`).then(r => r.data),
  });

  const confirmed = analytics?.by_status?.confirmed || 0;
  const declined  = analytics?.by_status?.declined  || 0;
  const pending   = analytics?.by_status?.pending   || 0;
  const maybe     = analytics?.by_status?.maybe     || 0;
  const total     = analytics?.total || 0;
  const responseRate = total > 0 ? Math.round(((confirmed + declined) / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Nav />
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl text-white">Analytics</h2>
            <p className="text-gray-500 text-sm mt-1">RSVP response breakdown</p>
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

        {!weddingId ? (
          <div className="text-center py-20 text-gray-600">Select a wedding to view analytics</div>
        ) : isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-900 rounded-2xl animate-pulse" />)}
          </div>
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard label="Total Guests" value={total} />
              <StatCard label="Confirmed" value={confirmed} sub={`${analytics.confirmed_pax} pax`} />
              <StatCard label="Pending / Maybe" value={pending + maybe} />
              <StatCard label="Response Rate" value={`${responseRate}%`} sub={`${confirmed + declined} responded`} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* RSVP Status */}
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 col-span-1">
                <h3 className="text-sm font-medium text-gray-300 mb-4 uppercase tracking-wider">RSVP Status</h3>
                <div className="space-y-3">
                  <Bar label="Confirmed" value={confirmed} max={total} color="bg-green-500" />
                  <Bar label="Pending"   value={pending}   max={total} color="bg-yellow-500" />
                  <Bar label="Maybe"     value={maybe}     max={total} color="bg-orange-500" />
                  <Bar label="Declined"  value={declined}  max={total} color="bg-red-500" />
                </div>
              </div>

              {/* Family Side */}
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 col-span-1">
                <h3 className="text-sm font-medium text-gray-300 mb-4 uppercase tracking-wider">Family Side</h3>
                <div className="space-y-3">
                  {Object.entries(analytics.by_family_side || {}).map(([k, v]) => (
                    <Bar key={k} label={k} value={v} max={total}
                      color={k === 'bride' ? 'bg-rose-500' : k === 'groom' ? 'bg-blue-500' : 'bg-purple-500'} />
                  ))}
                </div>
              </div>

              {/* VIP Level */}
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 col-span-1">
                <h3 className="text-sm font-medium text-gray-300 mb-4 uppercase tracking-wider">VIP Level</h3>
                <div className="space-y-3">
                  {Object.entries(analytics.by_vip_level || {}).map(([k, v]) => (
                    <Bar key={k} label={k} value={v} max={total}
                      color={k === 'vvip' ? 'bg-yellow-400' : k === 'vip' ? 'bg-gray-300' : 'bg-gray-600'} />
                  ))}
                </div>

                {/* Logistics */}
                <div className="mt-6 pt-5 border-t border-gray-800 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Hotel needed</span>
                    <span className="text-white">{analytics.hotel_needed}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Pickup needed</span>
                    <span className="text-white">{analytics.pickup_needed}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

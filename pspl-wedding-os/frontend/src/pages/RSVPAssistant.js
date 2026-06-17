import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import api from '../api';
import Nav from '../components/Nav';

const STAGE_LABELS = {1:'Invite Sent',2:'Attending',3:'Not Attending',4:'Needs Info',5:'Travel Received',6:'Logistics Confirmed',7:'Fully Confirmed',8:'Last-Minute Change'};

export default function RSVPAssistant() {
  const [weddingId, setWeddingId] = useState('');
  const [guestId, setGuestId] = useState('');
  const [message, setMessage] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [reply, setReply] = useState('');
  const [analysing, setAnalysing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState('');

  const { data: weddings = [] } = useQuery({ queryKey: ['weddings'], queryFn: () => api.get('/api/weddings').then(r => r.data) });
  const { data: guests = [] } = useQuery({
    queryKey: ['guests', weddingId], enabled: !!weddingId,
    queryFn: () => api.get(`/api/guests/${weddingId}`).then(r => r.data),
  });

  const selectedWedding = weddings.find(w => w.id === weddingId);

  const analyse = async () => {
    if (!message.trim()) { toast.error('Paste a WhatsApp message first'); return; }
    if (!weddingId) { toast.error('Select a wedding first'); return; }
    setAnalysing(true); setAnalysis(null); setReply('');
    try {
      const { data } = await api.post('/api/rsvp/analyze', { message, wedding_id: weddingId, existing_guest_id: guestId || null });
      setAnalysis(data.analysis);
      toast.success('Message analysed');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed');
    } finally { setAnalysing(false); }
  };

  const updateGuest = async () => {
    if (!guestId) { toast.error('Select a guest to update'); return; }
    setUpdating(true);
    try {
      await api.post('/api/rsvp/update-guest', { guest_id: guestId, analysis });
      toast.success('Guest record updated');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed');
    } finally { setUpdating(false); }
  };

  const generateReply = async () => {
    if (!analysis || !selectedWedding) return;
    setGenerating(true);
    try {
      const { data } = await api.post('/api/rsvp/generate-reply', {
        guest_name: analysis.guest_name || 'Guest',
        analysis,
        wedding_title: selectedWedding.title,
        wedding_date: selectedWedding.wedding_date,
        wedding_location: selectedWedding.location,
      });
      setReply(data.reply);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Generation failed');
    } finally { setGenerating(false); }
  };

  const copy = (text, key) => {
    navigator.clipboard.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(''), 2000); toast.success('Copied to clipboard'); });
  };

  const confidenceColor = c => c >= 0.8 ? 'bg-green-500' : c >= 0.5 ? 'bg-yellow-500' : 'bg-red-500';
  const statusColor = { confirmed:'text-green-400', declined:'text-red-400', maybe:'text-orange-400', pending:'text-yellow-400' };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Nav />
      <main className="max-w-5xl mx-auto px-6 py-8">
        <h2 className="font-serif text-3xl text-white mb-2">RSVP Assistant</h2>
        <p className="text-gray-500 text-sm mb-8">Paste a WhatsApp message — AI extracts RSVP data and drafts a reply</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left — Input */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Wedding</label>
              <select data-testid="wedding-select" value={weddingId} onChange={e => { setWeddingId(e.target.value); setGuestId(''); }}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
                <option value="">Select Wedding</option>
                {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Link to Existing Guest (optional)</label>
              <select data-testid="guest-select" value={guestId} onChange={e => setGuestId(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
                <option value="">-- Select guest --</option>
                {guests.map(g => <option key={g.id} value={g.id}>{g.name} {g.phone ? `(${g.phone})` : ''}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">WhatsApp Message</label>
              <textarea
                data-testid="message-textarea"
                value={message} onChange={e => setMessage(e.target.value)}
                rows={10}
                placeholder={"Paste the WhatsApp message here...\n\nExample:\nHi, this is Rahul Sharma. Yes we will be coming to the wedding. There will be 4 of us. We'll arrive on 15th Feb. Flight is 6E 2451 at 3pm. We need hotel for 2 nights."}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-yellow-500 resize-none font-mono"
              />
            </div>

            <button data-testid="analyze-btn" onClick={analyse} disabled={analysing || !weddingId || !message.trim()}
              className="w-full py-3 rounded-lg bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 text-black font-semibold transition-colors">
              {analysing ? 'Analysing...' : 'Analyse Message'}
            </button>
          </div>

          {/* Right — Results */}
          <div>
            {!analysis ? (
              <div className="h-full flex items-center justify-center text-gray-700 text-center p-8 border border-dashed border-gray-800 rounded-2xl">
                <div>
                  <div className="text-4xl mb-3">🤖</div>
                  <div>Analysis results will appear here</div>
                </div>
              </div>
            ) : (
              <div data-testid="analysis-result" className="space-y-4">
                {/* Main card */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-white font-semibold text-lg">{analysis.guest_name || 'Unknown Guest'}</div>
                      <div className={`text-sm font-medium mt-0.5 ${statusColor[analysis.rsvp_status] || 'text-gray-400'}`}>
                        {(analysis.rsvp_status || 'pending').toUpperCase()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">Stage {analysis.current_stage}/8</div>
                      <div className="text-xs text-gray-400">{STAGE_LABELS[analysis.current_stage] || ''}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {[['Guests',analysis.number_of_guests],['Arrival Date',analysis.arrival_date||'—'],['Arrival Time',analysis.arrival_time||'—'],['Flight/Train',analysis.flight_train_details||'—']].map(([l,v]) => (
                      <div key={l}>
                        <div className="text-xs text-gray-500">{l}</div>
                        <div className="text-gray-300">{v}</div>
                      </div>
                    ))}
                    <div>
                      <div className="text-xs text-gray-500">Hotel</div>
                      <div className={analysis.hotel_required ? 'text-yellow-400' : 'text-gray-500'}>{analysis.hotel_required ? 'Required' : 'Not needed'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Pickup</div>
                      <div className={analysis.pickup_required ? 'text-yellow-400' : 'text-gray-500'}>{analysis.pickup_required ? 'Required' : 'Not needed'}</div>
                    </div>
                  </div>

                  {/* Confidence */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Confidence</span>
                      <span>{Math.round((analysis.confidence_score||0)*100)}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${confidenceColor(analysis.confidence_score||0)}`} style={{width:`${(analysis.confidence_score||0)*100}%`}} />
                    </div>
                  </div>

                  {/* Recommended action */}
                  {analysis.recommended_action && (
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                      <div className="text-xs text-blue-400 mb-1">Recommended Action</div>
                      <div className="text-sm text-gray-300">{analysis.recommended_action}</div>
                    </div>
                  )}

                  {/* Missing info */}
                  {analysis.missing_information?.length > 0 && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                      <div className="text-xs text-yellow-400 mb-1">Missing Information</div>
                      <ul className="text-sm text-gray-300 space-y-0.5">
                        {analysis.missing_information.map((m,i) => <li key={i} className="flex gap-1"><span className="text-yellow-600">•</span>{m}</li>)}
                      </ul>
                    </div>
                  )}

                  {/* Sheet row */}
                  {analysis.sheet_row_format && (
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Sheet Row Format</div>
                      <div className="bg-gray-800 rounded-lg px-3 py-2 text-xs text-gray-300 font-mono flex items-start gap-2">
                        <span className="flex-1 break-all">{analysis.sheet_row_format}</span>
                        <button onClick={() => copy(analysis.sheet_row_format, 'sheet')}
                          className="text-yellow-500 hover:text-yellow-400 whitespace-nowrap text-xs ml-2 transition-colors">
                          {copied === 'sheet' ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button data-testid="update-guest-btn" onClick={updateGuest} disabled={updating || !guestId}
                    className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-sm font-medium transition-colors">
                    {updating ? 'Updating...' : 'Update Guest Record'}
                  </button>
                  <button data-testid="generate-reply-btn" onClick={generateReply} disabled={generating}
                    className="flex-1 py-2.5 rounded-lg bg-green-700 hover:bg-green-600 disabled:opacity-40 text-white text-sm font-medium transition-colors">
                    {generating ? 'Generating...' : 'Generate Reply'}
                  </button>
                </div>

                {/* Reply output */}
                {reply && (
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-xs text-gray-400 uppercase tracking-wider">Suggested WhatsApp Reply</div>
                      <button onClick={() => copy(reply, 'reply')} className="text-xs text-yellow-500 hover:text-yellow-400 transition-colors">
                        {copied === 'reply' ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <textarea data-testid="reply-output" value={reply} readOnly rows={6}
                      className="w-full bg-gray-800 rounded-lg px-3 py-2.5 text-gray-300 text-sm resize-none focus:outline-none" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

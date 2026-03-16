import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Plus, Edit, Trash2, Plane, Hotel, Car, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function GuestIntelligence() {
  const { weddingId } = useParams();
  const navigate = useNavigate();
  const [wedding, setWedding] = useState(null);
  const [guests, setGuests] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWedding();
    fetchGuests();
  }, [weddingId]);

  const fetchWedding = async () => {
    try {
      const response = await axios.get(`${API}/weddings/${weddingId}`);
      setWedding(response.data);
    } catch (error) {
      toast.error('Failed to fetch wedding details');
    }
  };

  const fetchGuests = async () => {
    try {
      const response = await axios.get(`${API}/guests/${weddingId}`);
      setGuests(response.data);
    } catch (error) {
      toast.error('Failed to fetch guests');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    
    const guestData = {
      wedding_id: weddingId,
      name: formData.get('name'),
      email: formData.get('email') || null,
      phone: formData.get('phone') || null,
      rsvp_status: formData.get('rsvp_status'),
      guest_count: parseInt(formData.get('guest_count')),
      flight_number: formData.get('flight_number') || null,
      arrival_date: formData.get('arrival_date') || null,
      arrival_time: formData.get('arrival_time') || null,
      hotel_name: formData.get('hotel_name') || null,
      room_number: formData.get('room_number') || null,
      pickup_required: formData.get('pickup_required') === 'on',
      pickup_time: formData.get('pickup_time') || null,
      notes: formData.get('notes') || null
    };

    try {
      if (editingGuest) {
        await axios.put(`${API}/guests/${editingGuest.id}`, guestData);
        toast.success('Guest updated!');
      } else {
        await axios.post(`${API}/guests`, guestData);
        toast.success('Guest added!');
      }
      setShowCreate(false);
      setEditingGuest(null);
      fetchGuests();
      e.target.reset();
    } catch (error) {
      toast.error('Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (guest) => {
    setEditingGuest(guest);
    setShowCreate(true);
  };

  const handleDelete = async (guestId) => {
    if (!window.confirm('Delete this guest?')) return;
    
    try {
      await axios.delete(`${API}/guests/${guestId}`);
      toast.success('Guest deleted');
      fetchGuests();
    } catch (error) {
      toast.error('Failed to delete guest');
    }
  };

  const getRSVPIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'declined':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/50 bg-card">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button 
              data-testid="back-button"
              onClick={() => navigate('/dashboard')} 
              variant="ghost" 
              size="icon"
              className="rounded-none"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <div className="text-2xl font-serif tracking-tight">{wedding?.title}</div>
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-1">
                Guest Intelligence System
              </div>
            </div>
          </div>
          <Button
            data-testid="add-guest-button"
            onClick={() => {
              setEditingGuest(null);
              setShowCreate(true);
            }}
            className="rounded-none font-mono uppercase tracking-widest text-xs h-12 px-8"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Guest
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="rounded-none border border-border/50">
            <CardContent className="p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Total Guests</div>
              <div className="text-3xl font-serif">{guests.reduce((sum, g) => sum + g.guest_count, 0)}</div>
            </CardContent>
          </Card>
          <Card className="rounded-none border border-border/50">
            <CardContent className="p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Confirmed</div>
              <div className="text-3xl font-serif text-green-600">
                {guests.filter(g => g.rsvp_status === 'confirmed').length}
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-none border border-border/50">
            <CardContent className="p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Pending</div>
              <div className="text-3xl font-serif text-yellow-600">
                {guests.filter(g => g.rsvp_status === 'pending').length}
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-none border border-border/50">
            <CardContent className="p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Pickups</div>
              <div className="text-3xl font-serif">
                {guests.filter(g => g.pickup_required).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {guests.length === 0 ? (
          <Card data-testid="empty-guests" className="rounded-none border border-border/50">
            <CardContent className="p-12 text-center">
              <h3 className="text-xl font-serif mb-2">No guests yet</h3>
              <p className="text-muted-foreground mb-6">Start adding guests to track RSVPs and travel details</p>
            </CardContent>
          </Card>
        ) : (
          <div className="rounded-none border border-border overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr className="border-b border-border/50">
                  <th className="text-left p-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">Guest</th>
                  <th className="text-left p-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">RSVP</th>
                  <th className="text-left p-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">Count</th>
                  <th className="text-left p-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">Travel</th>
                  <th className="text-left p-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">Hotel</th>
                  <th className="text-right p-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {guests.map((guest) => (
                  <tr key={guest.id} data-testid={`guest-row-${guest.id}`} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                    <td className="p-4">
                      <div className="font-sans font-medium">{guest.name}</div>
                      {guest.email && <div className="text-sm text-muted-foreground">{guest.email}</div>}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {getRSVPIcon(guest.rsvp_status)}
                        <span className="text-sm font-mono">{guest.rsvp_status}</span>
                      </div>
                    </td>
                    <td className="p-4 font-mono">{guest.guest_count}</td>
                    <td className="p-4">
                      {guest.flight_number ? (
                        <div className="flex items-center gap-2">
                          <Plane className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <div className="text-sm font-mono">{guest.flight_number}</div>
                            <div className="text-xs text-muted-foreground">{guest.arrival_date} {guest.arrival_time}</div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="p-4">
                      {guest.hotel_name ? (
                        <div className="flex items-center gap-2">
                          <Hotel className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <div className="text-sm">{guest.hotel_name}</div>
                            {guest.room_number && <div className="text-xs text-muted-foreground">Room {guest.room_number}</div>}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        {guest.pickup_required && <Car className="w-4 h-4 text-blue-600" />}
                        <Button 
                          data-testid={`edit-guest-${guest.id}`}
                          onClick={() => handleEdit(guest)} 
                          variant="ghost" 
                          size="icon"
                          className="rounded-none h-8 w-8"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          data-testid={`delete-guest-${guest.id}`}
                          onClick={() => handleDelete(guest.id)} 
                          variant="ghost" 
                          size="icon"
                          className="rounded-none h-8 w-8"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <Dialog open={showCreate} onOpenChange={(open) => {
        setShowCreate(open);
        if (!open) setEditingGuest(null);
      }}>
        <DialogContent data-testid="guest-dialog" className="rounded-none max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif">
              {editingGuest ? 'Edit Guest' : 'Add Guest'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6 pt-4">
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2">
                <Label htmlFor="name" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Full Name *</Label>
                <Input
                  data-testid="guest-name-input"
                  id="name"
                  name="name"
                  defaultValue={editingGuest?.name}
                  required
                  className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Email</Label>
                <Input
                  data-testid="guest-email-input"
                  id="email"
                  name="email"
                  type="email"
                  defaultValue={editingGuest?.email}
                  className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Phone</Label>
                <Input
                  data-testid="guest-phone-input"
                  id="phone"
                  name="phone"
                  defaultValue={editingGuest?.phone}
                  className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                />
              </div>
              <div>
                <Label htmlFor="rsvp_status" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">RSVP Status *</Label>
                <Select name="rsvp_status" defaultValue={editingGuest?.rsvp_status || 'pending'}>
                  <SelectTrigger data-testid="rsvp-status-select" className="rounded-none h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="declined">Declined</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="guest_count" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Guest Count *</Label>
                <Input
                  data-testid="guest-count-input"
                  id="guest_count"
                  name="guest_count"
                  type="number"
                  min="1"
                  defaultValue={editingGuest?.guest_count || 1}
                  required
                  className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                />
              </div>
            </div>

            <div className="border-t border-border pt-6 mt-6">
              <h3 className="text-lg font-serif mb-4">Travel Details</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="flight_number" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Flight Number</Label>
                  <Input
                    data-testid="flight-number-input"
                    id="flight_number"
                    name="flight_number"
                    defaultValue={editingGuest?.flight_number}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <div>
                  <Label htmlFor="arrival_date" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Arrival Date</Label>
                  <Input
                    data-testid="arrival-date-input"
                    id="arrival_date"
                    name="arrival_date"
                    type="date"
                    defaultValue={editingGuest?.arrival_date}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <div>
                  <Label htmlFor="arrival_time" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Arrival Time</Label>
                  <Input
                    data-testid="arrival-time-input"
                    id="arrival_time"
                    name="arrival_time"
                    type="time"
                    defaultValue={editingGuest?.arrival_time}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <h3 className="text-lg font-serif mb-4">Accommodation</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="hotel_name" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Hotel Name</Label>
                  <Input
                    data-testid="hotel-name-input"
                    id="hotel_name"
                    name="hotel_name"
                    defaultValue={editingGuest?.hotel_name}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <div>
                  <Label htmlFor="room_number" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Room Number</Label>
                  <Input
                    data-testid="room-number-input"
                    id="room_number"
                    name="room_number"
                    defaultValue={editingGuest?.room_number}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
              </div>
              <div className="mt-6 flex items-center space-x-2">
                <Checkbox 
                  data-testid="pickup-required-checkbox"
                  id="pickup_required" 
                  name="pickup_required"
                  defaultChecked={editingGuest?.pickup_required}
                />
                <Label htmlFor="pickup_required" className="text-sm font-sans cursor-pointer">
                  Airport pickup required
                </Label>
              </div>
              <div className="mt-4">
                <Label htmlFor="pickup_time" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Pickup Time</Label>
                <Input
                  data-testid="pickup-time-input"
                  id="pickup_time"
                  name="pickup_time"
                  type="time"
                  defaultValue={editingGuest?.pickup_time}
                  className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="notes" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Notes</Label>
              <Input
                data-testid="guest-notes-input"
                id="notes"
                name="notes"
                defaultValue={editingGuest?.notes}
                className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
              />
            </div>

            <Button 
              data-testid="guest-submit-button"
              type="submit" 
              disabled={loading}
              className="w-full rounded-none font-mono uppercase tracking-widest text-xs h-12"
            >
              {loading ? 'Saving...' : (editingGuest ? 'Update Guest' : 'Add Guest')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

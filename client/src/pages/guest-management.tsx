import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { apiRequest } from '@/lib/queryClient';
import { getSelectedWeddingId, setSelectedWeddingId as persistSelectedWeddingId } from '@/lib/weddingSelection';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Users,
  Plus,
  Search,
  Filter,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Edit,
  Trash2,
  Download,
  Star,
} from 'lucide-react';

function exportGuestsCSV(guests: any[]) {
  if (!guests.length) return;
  const headers = ["Name","Email","Phone","Side","RSVP","VIP","Room Required","City","Arrival Status","Dietary","Notes"];
  const rows = guests.map(g => [
    g.name ?? "",
    g.email ?? "",
    g.phone ?? "",
    g.side ?? g.familySide ?? "",
    g.rsvpStatus ?? "",
    g.vipFlag ? "Yes" : "No",
    g.roomRequired ? "Yes" : "No",
    g.city ?? "",
    g.arrivalStatus ?? "",
    g.dietaryPreferences ?? "",
    g.notes ?? "",
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "guests.csv"; a.click();
  URL.revokeObjectURL(url);
}
import Sidebar from '@/components/layout/sidebar';

const guestSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email is required').optional().or(z.literal('')),
  phone: z.string().optional(),
  relationship: z.string().min(1, 'Relationship is required'),
  side: z.enum(['bride', 'groom', 'both']),
  rsvpStatus: z.enum(['pending', 'confirmed', 'declined']),
  dietaryPreferences: z.string().optional(),
  accommodationNeeded: z.boolean().default(false),
  notes: z.string().optional(),
});

type GuestFormData = z.infer<typeof guestSchema>;

interface Guest {
  id: number;
  weddingId: number;
  name: string;
  email?: string;
  phone?: string;
  relationship?: string;
  side?: 'bride' | 'groom' | 'both';
  rsvpStatus: 'pending' | 'confirmed' | 'declined';
  dietaryPreferences?: string;
  accommodationNeeded?: boolean;
  notes?: string;
  createdAt: string;
}

interface WeddingOption {
  id: number;
  title: string;
  brideName: string;
  groomName: string;
}

export default function GuestManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSide, setFilterSide] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [selectedWeddingId, setSelectedWeddingId] = useState(() => getSelectedWeddingId());
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<GuestFormData>({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      relationship: '',
      side: 'bride',
      rsvpStatus: 'pending',
      dietaryPreferences: '',
      accommodationNeeded: false,
      notes: '',
    },
  });

  const { data: weddings = [], isLoading: weddingsLoading } = useQuery<WeddingOption[]>({
    queryKey: ['/api/weddings'],
  });

  useEffect(() => {
    if (!selectedWeddingId && weddings.length > 0) {
      setSelectedWeddingId(String(weddings[0].id));
    }
  }, [selectedWeddingId, weddings]);

  useEffect(() => {
    if (selectedWeddingId) persistSelectedWeddingId(selectedWeddingId);
  }, [selectedWeddingId]);

  const selectedWedding = weddings.find((wedding) => String(wedding.id) === selectedWeddingId);

  const { data: guests = [], isLoading } = useQuery<Guest[]>({
    queryKey: ['/api/weddings', selectedWeddingId, 'guests'],
    queryFn: () => apiRequest(`/api/weddings/${selectedWeddingId}/guests`),
    enabled: !!selectedWeddingId,
  });

  // Add guest mutation
  const addGuestMutation = useMutation({
    mutationFn: (data: GuestFormData) => apiRequest(`/api/weddings/${selectedWeddingId}/guests`, {
      method: 'POST',
      body: data,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'guests'] });
      toast({ title: 'Guest added successfully!' });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: 'Failed to add guest', variant: 'destructive' });
    }
  });

  // Update guest mutation
  const updateGuestMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<GuestFormData> }) => 
      apiRequest(`/api/guests/${id}`, {
        method: 'PATCH',
        body: data,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'guests'] });
      toast({ title: 'Guest updated successfully!' });
      setEditingGuest(null);
    },
    onError: () => {
      toast({ title: 'Failed to update guest', variant: 'destructive' });
    }
  });

  // Delete guest mutation
  const deleteGuestMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/guests/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'guests'] });
      toast({ title: 'Guest deleted successfully!' });
    },
    onError: () => {
      toast({ title: 'Failed to delete guest', variant: 'destructive' });
    }
  });

  const filteredGuests = guests.filter(guest => {
    const matchesSearch = guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (guest.relationship || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSide = filterSide === 'all' || guest.side === filterSide;
    const matchesStatus = filterStatus === 'all' || guest.rsvpStatus === filterStatus;
    
    return matchesSearch && matchesSide && matchesStatus;
  });

  const guestStats = {
    total: guests.length,
    confirmed: guests.filter(g => g.rsvpStatus === 'confirmed').length,
    pending: guests.filter(g => g.rsvpStatus === 'pending').length,
    declined: guests.filter(g => g.rsvpStatus === 'declined').length,
    bridal: guests.filter(g => g.side === 'bride' || g.side === 'both').length,
    groom: guests.filter(g => g.side === 'groom' || g.side === 'both').length,
  };

  const handleSubmit = (data: GuestFormData) => {
    if (!selectedWeddingId) {
      toast({ title: 'Select a wedding to continue', variant: 'destructive' });
      return;
    }
    if (editingGuest) {
      updateGuestMutation.mutate({ id: editingGuest.id, data });
    } else {
      addGuestMutation.mutate(data);
    }
  };

  const handleEdit = (guest: Guest) => {
    setEditingGuest(guest);
    form.reset({
      name: guest.name,
      email: guest.email || '',
      phone: guest.phone || '',
      relationship: guest.relationship || '',
      side: guest.side || 'bride',
      rsvpStatus: guest.rsvpStatus,
      dietaryPreferences: guest.dietaryPreferences || '',
      accommodationNeeded: guest.accommodationNeeded || false,
      notes: guest.notes || '',
    });
    setIsAddDialogOpen(true);
  };

  const getRSVPBadgeVariant = (status: string) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'declined': return 'destructive';
      default: return 'secondary';
    }
  };

  const getRSVPIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'declined': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Users className="w-8 h-8 text-blue-600" />
                Guest Management
              </h1>
              <p className="text-gray-600 mt-1">Manage wedding guests, RSVPs, and accommodations</p>
            </div>
            <Select value={selectedWeddingId} onValueChange={setSelectedWeddingId}>
              <SelectTrigger className="w-72 bg-white">
                <SelectValue placeholder={weddingsLoading ? 'Loading weddings...' : 'Select a wedding'} />
              </SelectTrigger>
              <SelectContent>
                {weddings.map((wedding) => (
                  <SelectItem key={wedding.id} value={String(wedding.id)}>
                    {wedding.title || `${wedding.brideName} & ${wedding.groomName}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2" disabled={!selectedWeddingId}>
                  <Plus className="w-4 h-4" />
                  Add Guest
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingGuest ? 'Edit Guest' : 'Add New Guest'}</DialogTitle>
                  <DialogDescription>
                    {editingGuest ? 'Update guest information' : 'Add a new guest to the wedding list'}
                  </DialogDescription>
                </DialogHeader>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Guest full name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="relationship"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Relationship *</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Sister, Friend, Colleague" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="guest@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <Input placeholder="+91 98765 43210" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="side"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Wedding Side *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select side" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="bride">Bride's Side</SelectItem>
                                <SelectItem value="groom">Groom's Side</SelectItem>
                                <SelectItem value="both">Both Sides</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="rsvpStatus"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>RSVP Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="declined">Declined</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="accommodationNeeded"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Accommodation</FormLabel>
                            <Select onValueChange={(value) => field.onChange(value === 'true')} defaultValue={field.value.toString()}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="false">Not Needed</SelectItem>
                                <SelectItem value="true">Required</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="dietaryPreferences"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dietary Preferences</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Vegetarian, Vegan, No nuts" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notes</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Additional notes about the guest" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end gap-2 pt-4">
                      <Button type="button" variant="outline" onClick={() => {
                        setIsAddDialogOpen(false);
                        setEditingGuest(null);
                        form.reset();
                      }}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={addGuestMutation.isPending || updateGuestMutation.isPending}>
                        {editingGuest ? 'Update Guest' : 'Add Guest'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{guestStats.total}</div>
                <div className="text-sm text-gray-600">Total Guests</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{guestStats.confirmed}</div>
                <div className="text-sm text-gray-600">Confirmed</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">{guestStats.pending}</div>
                <div className="text-sm text-gray-600">Pending</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{guestStats.declined}</div>
                <div className="text-sm text-gray-600">Declined</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-pink-600">{guestStats.bridal}</div>
                <div className="text-sm text-gray-600">Bride's Side</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{guestStats.groom}</div>
                <div className="text-sm text-gray-600">Groom's Side</div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search guests..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <Select value={filterSide} onValueChange={setFilterSide}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sides</SelectItem>
                      <SelectItem value="bride">Bride's Side</SelectItem>
                      <SelectItem value="groom">Groom's Side</SelectItem>
                      <SelectItem value="both">Both Sides</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="declined">Declined</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Guest List */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Guest List ({filteredGuests.length})</CardTitle>
                <CardDescription>Manage your wedding guest list with RSVP tracking</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => exportGuestsCSV(filteredGuests)}>
                <Download className="w-3 h-3 mr-1" />Export CSV
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">Loading guests...</div>
              ) : !selectedWeddingId ? (
                <div className="text-center py-8 text-gray-500">
                  Select a wedding to continue.
                </div>
              ) : filteredGuests.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No guests yet for {selectedWedding?.title || 'this wedding'}.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Side</TableHead>
                      <TableHead>RSVP</TableHead>
                      <TableHead>VIP</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredGuests.map((guest) => (
                      <TableRow key={guest.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{guest.name}</div>
                            {guest.dietaryPreferences && (
                              <div className="text-xs text-gray-500">
                                Diet: {guest.dietaryPreferences}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {guest.email && (
                              <div className="flex items-center gap-1 text-sm">
                                <Mail className="w-3 h-3" />
                                {guest.email}
                              </div>
                            )}
                            {guest.phone && (
                              <div className="flex items-center gap-1 text-sm">
                                <Phone className="w-3 h-3" />
                                {guest.phone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {(guest as any).familySide ?? (guest.side === 'bride' ? 'bride' : guest.side === 'groom' ? 'groom' : 'common')}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getRSVPBadgeVariant(guest.rsvpStatus)}>
                            <div className="flex items-center gap-1">
                              {getRSVPIcon(guest.rsvpStatus)}
                              {guest.rsvpStatus.charAt(0).toUpperCase() + guest.rsvpStatus.slice(1)}
                            </div>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {(guest as any).vipFlag ? <Star className="w-4 h-4 text-yellow-500 fill-yellow-400" /> : <span className="text-gray-300">—</span>}
                        </TableCell>
                        <TableCell>
                          {(guest as any).roomRequired ? (
                            <Badge variant="secondary"><MapPin className="w-3 h-3 mr-1" />Needed</Badge>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(guest)}
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteGuestMutation.mutate(guest.id)}
                              disabled={deleteGuestMutation.isPending}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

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
import { Label } from '@/components/ui/label';
import { apiRequest } from '@/lib/queryClient';
import { getSelectedWeddingId, setSelectedWeddingId as persistSelectedWeddingId } from '@/lib/weddingSelection';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Handshake,
  Plus,
  Search,
  Filter,
  Mail,
  Phone,
  MapPin,
  Star,
  DollarSign,
  Edit,
  Trash2,
  ExternalLink,
  Link2,
  Unlink,
} from 'lucide-react';
import Sidebar from '@/components/layout/sidebar';

interface WeddingVendorAssignment {
  id: number;
  weddingId: number;
  vendorId: number;
  eventId: number | null;
  contractAmount: number | null;
  status: string;
  notes: string | null;
  createdAt: string;
}

const vendorSchema = z.object({
  name: z.string().min(1, 'Vendor name is required'),
  category: z.string().min(1, 'Category is required'),
  contactPerson: z.string().optional(),
  email: z.string().email('Valid email is required').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  website: z.string().optional(),
  rating: z.number().min(1).max(5).default(5),
  budgetRange: z.string().optional(),
  services: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['active', 'contacted', 'booked', 'declined']),
});

type VendorFormData = z.infer<typeof vendorSchema>;

interface Vendor {
  id: number;
  name: string;
  category: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  rating: number;
  budgetRange?: string;
  services?: string;
  notes?: string;
  status: 'active' | 'contacted' | 'booked' | 'declined';
  createdAt: string;
}

interface WeddingOption {
  id: number;
  title: string;
  brideName: string;
  groomName: string;
}

const vendorCategories = [
  'Photography', 'Videography', 'Catering', 'Decoration', 'Florist',
  'Music & DJ', 'Transportation', 'Accommodation', 'Makeup Artist',
  'Mehendi Artist', 'Wedding Planner', 'Pandit/Priest', 'Security',
  'Sound System', 'Lighting', 'Stage Setup', 'Venue', 'Other'
];

export default function VendorDirectory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [selectedWeddingId, setSelectedWeddingId] = useState(() => getSelectedWeddingId());
  const [assignVendorId, setAssignVendorId] = useState('');
  const [assignContractAmount, setAssignContractAmount] = useState('');
  const [assignStatus, setAssignStatus] = useState('assigned');
  const [assignNotes, setAssignNotes] = useState('');
  const [showAssignForm, setShowAssignForm] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      name: '',
      category: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      website: '',
      rating: 5,
      budgetRange: '',
      services: '',
      notes: '',
      status: 'active',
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

  const { data: vendors = [], isLoading } = useQuery<Vendor[]>({
    queryKey: ['/api/weddings', selectedWeddingId, 'vendors'],
    queryFn: () => apiRequest(`/api/weddings/${selectedWeddingId}/vendors`),
    enabled: !!selectedWeddingId,
  });

  // Add vendor mutation
  const addVendorMutation = useMutation({
    mutationFn: (data: VendorFormData) => apiRequest(`/api/weddings/${selectedWeddingId}/vendors`, {
      method: 'POST',
      body: data,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'vendors'] });
      toast({ title: 'Vendor added successfully!' });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: 'Failed to add vendor', variant: 'destructive' });
    }
  });

  // Update vendor mutation
  const updateVendorMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<VendorFormData> }) => 
      apiRequest(`/api/vendors/${id}`, {
        method: 'PATCH',
        body: { ...data, weddingId: selectedWeddingId },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'vendors'] });
      toast({ title: 'Vendor updated successfully!' });
      setEditingVendor(null);
    },
    onError: () => {
      toast({ title: 'Failed to update vendor', variant: 'destructive' });
    }
  });

  // Delete vendor mutation
  const deleteVendorMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/vendors/${id}`, { method: 'DELETE', body: { weddingId: selectedWeddingId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'vendors'] });
      toast({ title: 'Vendor deleted successfully!' });
    },
    onError: () => {
      toast({ title: 'Failed to delete vendor', variant: 'destructive' });
    }
  });

  // Vendor assignments
  const { data: allVendors = [] } = useQuery<Vendor[]>({
    queryKey: ['/api/vendors'],
    queryFn: () => apiRequest('/api/vendors'),
  });

  const { data: assignments = [] } = useQuery<WeddingVendorAssignment[]>({
    queryKey: ['/api/weddings', selectedWeddingId, 'vendor-assignments'],
    queryFn: () => apiRequest(`/api/weddings/${selectedWeddingId}/vendor-assignments`),
    enabled: !!selectedWeddingId,
  });

  const assignMutation = useMutation({
    mutationFn: (vendorId: string) =>
      apiRequest(`/api/weddings/${selectedWeddingId}/vendors/${vendorId}`, {
        method: 'POST',
        body: {
          contractAmount: assignContractAmount ? Number(assignContractAmount) : null,
          status: assignStatus,
          notes: assignNotes || null,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'vendor-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'vendors'] });
      setAssignVendorId('');
      setAssignContractAmount('');
      setAssignStatus('assigned');
      setAssignNotes('');
      setShowAssignForm(false);
      toast({ title: 'Vendor assigned to wedding.' });
    },
    onError: () => toast({ title: 'Assignment failed', variant: 'destructive' }),
  });

  const removeAssignmentMutation = useMutation({
    mutationFn: (vendorId: number) =>
      apiRequest(`/api/weddings/${selectedWeddingId}/vendors/${vendorId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'vendor-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/weddings', selectedWeddingId, 'vendors'] });
      toast({ title: 'Vendor removed from wedding.' });
    },
    onError: () => toast({ title: 'Could not remove assignment', variant: 'destructive' }),
  });

  const assignedVendorIds = new Set(assignments.map((a) => a.vendorId));
  const unassignedVendors = allVendors.filter((v) => !assignedVendorIds.has(v.id));

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || vendor.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || vendor.status === filterStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const vendorStats = {
    total: vendors.length,
    active: vendors.filter(v => v.status === 'active').length,
    contacted: vendors.filter(v => v.status === 'contacted').length,
    booked: vendors.filter(v => v.status === 'booked').length,
    declined: vendors.filter(v => v.status === 'declined').length,
    avgRating: vendors.length > 0 ? (vendors.reduce((sum, v) => sum + v.rating, 0) / vendors.length).toFixed(1) : '0',
  };

  const handleSubmit = (data: VendorFormData) => {
    if (!selectedWeddingId) {
      toast({ title: 'Select a wedding to continue', variant: 'destructive' });
      return;
    }
    if (editingVendor) {
      updateVendorMutation.mutate({ id: editingVendor.id, data });
    } else {
      addVendorMutation.mutate(data);
    }
  };

  const handleEdit = (vendor: Vendor) => {
    setEditingVendor(vendor);
    form.reset({
      name: vendor.name,
      category: vendor.category,
      contactPerson: vendor.contactPerson || '',
      email: vendor.email || '',
      phone: vendor.phone || '',
      address: vendor.address || '',
      website: vendor.website || '',
      rating: vendor.rating,
      budgetRange: vendor.budgetRange || '',
      services: vendor.services || '',
      notes: vendor.notes || '',
      status: vendor.status,
    });
    setIsAddDialogOpen(true);
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'booked': return 'default';
      case 'contacted': return 'secondary';
      case 'declined': return 'destructive';
      default: return 'outline';
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`w-3 h-3 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
      />
    ));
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
                <Handshake className="w-8 h-8 text-green-600" />
                Vendor Directory
              </h1>
              <p className="text-gray-600 mt-1">Manage wedding vendors and service providers</p>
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
                  Add Vendor
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingVendor ? 'Edit Vendor' : 'Add New Vendor'}</DialogTitle>
                  <DialogDescription>
                    {editingVendor ? 'Update vendor information' : 'Add a new vendor to your directory'}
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
                            <FormLabel>Vendor Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Vendor business name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {vendorCategories.map(category => (
                                  <SelectItem key={category} value={category}>{category}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="contactPerson"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Person</FormLabel>
                            <FormControl>
                              <Input placeholder="Primary contact name" {...field} />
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

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="vendor@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="website"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website</FormLabel>
                            <FormControl>
                              <Input placeholder="https://vendorwebsite.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Business address" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="rating"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rating (1-5)</FormLabel>
                            <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value.toString()}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {[1, 2, 3, 4, 5].map(rating => (
                                  <SelectItem key={rating} value={rating.toString()}>
                                    {rating} Star{rating > 1 ? 's' : ''}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="budgetRange"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Budget Range</FormLabel>
                            <FormControl>
                              <Input placeholder="₹50K - ₹1L" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="contacted">Contacted</SelectItem>
                                <SelectItem value="booked">Booked</SelectItem>
                                <SelectItem value="declined">Declined</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="services"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Services Offered</FormLabel>
                          <FormControl>
                            <Textarea placeholder="List of services provided by this vendor" {...field} />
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
                            <Textarea placeholder="Additional notes about the vendor" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end gap-2 pt-4">
                      <Button type="button" variant="outline" onClick={() => {
                        setIsAddDialogOpen(false);
                        setEditingVendor(null);
                        form.reset();
                      }}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={addVendorMutation.isPending || updateVendorMutation.isPending}>
                        {editingVendor ? 'Update Vendor' : 'Add Vendor'}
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
                <div className="text-2xl font-bold text-green-600">{vendorStats.total}</div>
                <div className="text-sm text-gray-600">Total Vendors</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{vendorStats.active}</div>
                <div className="text-sm text-gray-600">Active</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">{vendorStats.contacted}</div>
                <div className="text-sm text-gray-600">Contacted</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-emerald-600">{vendorStats.booked}</div>
                <div className="text-sm text-gray-600">Booked</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{vendorStats.declined}</div>
                <div className="text-sm text-gray-600">Declined</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">{vendorStats.avgRating}</div>
                <div className="text-sm text-gray-600">Avg Rating</div>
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
                    placeholder="Search vendors..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <Select value={filterCategory} onValueChange={setFilterCategory}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {vendorCategories.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="booked">Booked</SelectItem>
                    <SelectItem value="declined">Declined</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Vendor List */}
          <Card>
            <CardHeader>
              <CardTitle>Vendor Directory ({filteredVendors.length})</CardTitle>
              <CardDescription>
                Manage your wedding vendor network with ratings and contact information
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">Loading vendors...</div>
              ) : !selectedWeddingId ? (
                <div className="text-center py-8 text-gray-500">
                  Select a wedding to continue.
                </div>
              ) : filteredVendors.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No vendors yet for {selectedWedding?.title || 'this wedding'}.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Budget</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVendors.map((vendor) => (
                      <TableRow key={vendor.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{vendor.name}</div>
                            {vendor.contactPerson && (
                              <div className="text-sm text-gray-500">
                                Contact: {vendor.contactPerson}
                              </div>
                            )}
                            {vendor.website && (
                              <div className="text-xs text-blue-500 flex items-center gap-1">
                                <ExternalLink className="w-3 h-3" />
                                <a href={vendor.website} target="_blank" rel="noopener noreferrer">
                                  Website
                                </a>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{vendor.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {vendor.email && (
                              <div className="flex items-center gap-1 text-sm">
                                <Mail className="w-3 h-3" />
                                {vendor.email}
                              </div>
                            )}
                            {vendor.phone && (
                              <div className="flex items-center gap-1 text-sm">
                                <Phone className="w-3 h-3" />
                                {vendor.phone}
                              </div>
                            )}
                            {vendor.address && (
                              <div className="flex items-center gap-1 text-sm text-gray-500">
                                <MapPin className="w-3 h-3" />
                                {vendor.address.slice(0, 30)}...
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {renderStars(vendor.rating)}
                            <span className="text-sm text-gray-600 ml-1">({vendor.rating})</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {vendor.budgetRange ? (
                            <div className="flex items-center gap-1 text-sm">
                              <DollarSign className="w-3 h-3" />
                              {vendor.budgetRange}
                            </div>
                          ) : (
                            <span className="text-gray-400">Not specified</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(vendor.status)}>
                            {vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(vendor)}
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteVendorMutation.mutate(vendor.id)}
                              disabled={deleteVendorMutation.isPending}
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
          {/* Vendor Assignments */}
          {selectedWeddingId && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Link2 className="w-5 h-5 text-purple-600" />
                      Wedding Assignments
                      <Badge variant="outline">{assignments.length}</Badge>
                    </CardTitle>
                    <CardDescription>Vendors currently assigned to {selectedWedding?.title || 'this wedding'}</CardDescription>
                  </div>
                  {!showAssignForm && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={unassignedVendors.length === 0}
                      onClick={() => setShowAssignForm(true)}
                    >
                      <Plus className="w-3 h-3 mr-1" /> Assign Vendor
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {showAssignForm && (
                  <div className="border rounded-lg p-4 bg-gray-50 space-y-3">
                    <p className="text-sm font-medium text-gray-700">Assign existing vendor to this wedding</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Vendor</Label>
                        <Select value={assignVendorId} onValueChange={setAssignVendorId}>
                          <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                          <SelectContent>
                            {unassignedVendors.map((v) => (
                              <SelectItem key={v.id} value={String(v.id)}>{v.name} ({v.category})</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Contract Amount (₹)</Label>
                        <Input
                          type="number"
                          placeholder="Optional"
                          value={assignContractAmount}
                          onChange={(e) => setAssignContractAmount(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Status</Label>
                        <Select value={assignStatus} onValueChange={setAssignStatus}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="assigned">Assigned</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Notes</Label>
                        <Input
                          placeholder="Optional notes"
                          value={assignNotes}
                          onChange={(e) => setAssignNotes(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        disabled={!assignVendorId || assignMutation.isPending}
                        onClick={() => assignMutation.mutate(assignVendorId)}
                      >
                        Assign
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setShowAssignForm(false)}>Cancel</Button>
                    </div>
                  </div>
                )}

                {assignments.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No vendors assigned to this wedding yet.</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Vendor</TableHead>
                        <TableHead>Contract Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assignments.map((assignment) => {
                        const vendor = allVendors.find((v) => v.id === assignment.vendorId);
                        return (
                          <TableRow key={assignment.id}>
                            <TableCell>
                              <div className="font-medium">{vendor?.name ?? `Vendor #${assignment.vendorId}`}</div>
                              {vendor && <div className="text-xs text-gray-500">{vendor.category}</div>}
                            </TableCell>
                            <TableCell>
                              {assignment.contractAmount
                                ? `₹${assignment.contractAmount.toLocaleString('en-IN')}`
                                : <span className="text-gray-400">—</span>}
                            </TableCell>
                            <TableCell>
                              <Badge variant={assignment.status === 'confirmed' ? 'default' : 'outline'}>
                                {assignment.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-gray-600 max-w-xs truncate">
                              {assignment.notes || <span className="text-gray-400">—</span>}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-500 hover:text-red-700"
                                disabled={removeAssignmentMutation.isPending}
                                onClick={() => removeAssignmentMutation.mutate(assignment.vendorId)}
                              >
                                <Unlink className="w-3 h-3 mr-1" /> Remove
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

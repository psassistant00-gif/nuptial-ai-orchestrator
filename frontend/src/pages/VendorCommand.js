import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Edit, Trash2, DollarSign, FileText, Clock, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const VENDOR_CATEGORIES = [
  'Venue', 'Catering', 'Photography', 'Videography', 'Decoration', 
  'Music/DJ', 'Entertainment', 'Florist', 'Transportation', 'Makeup/Hair', 'Other'
];

export default function VendorCommand() {
  const { weddingId } = useParams();
  const navigate = useNavigate();
  const [wedding, setWedding] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWedding();
    fetchVendors();
  }, [weddingId]);

  const fetchWedding = async () => {
    try {
      const response = await axios.get(`${API}/weddings/${weddingId}`);
      setWedding(response.data);
    } catch (error) {
      toast.error('Failed to fetch wedding details');
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await axios.get(`${API}/vendors/${weddingId}`);
      setVendors(response.data);
    } catch (error) {
      toast.error('Failed to fetch vendors');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    
    const vendorData = {
      wedding_id: weddingId,
      name: formData.get('name'),
      category: formData.get('category'),
      contact_person: formData.get('contact_person') || null,
      email: formData.get('email') || null,
      phone: formData.get('phone') || null,
      total_amount: parseFloat(formData.get('total_amount')) || 0,
      amount_paid: parseFloat(formData.get('amount_paid')) || 0,
      setup_time: formData.get('setup_time') || null,
      notes: formData.get('notes') || null,
      contract_url: formData.get('contract_url') || null
    };

    try {
      if (editingVendor) {
        await axios.put(`${API}/vendors/${editingVendor.id}`, vendorData);
        toast.success('Vendor updated!');
      } else {
        await axios.post(`${API}/vendors`, vendorData);
        toast.success('Vendor added!');
      }
      setShowCreate(false);
      setEditingVendor(null);
      fetchVendors();
      e.target.reset();
    } catch (error) {
      toast.error('Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (vendor) => {
    setEditingVendor(vendor);
    setShowCreate(true);
  };

  const handleDelete = async (vendorId) => {
    if (!window.confirm('Delete this vendor?')) return;
    
    try {
      await axios.delete(`${API}/vendors/${vendorId}`);
      toast.success('Vendor deleted');
      fetchVendors();
    } catch (error) {
      toast.error('Failed to delete vendor');
    }
  };

  const totalBudget = vendors.reduce((sum, v) => sum + v.total_amount, 0);
  const totalPaid = vendors.reduce((sum, v) => sum + v.amount_paid, 0);
  const totalPending = totalBudget - totalPaid;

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
                Vendor Command Center
              </div>
            </div>
          </div>
          <Button
            data-testid="add-vendor-button"
            onClick={() => {
              setEditingVendor(null);
              setShowCreate(true);
            }}
            className="rounded-none font-mono uppercase tracking-widest text-xs h-12 px-8"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Vendor
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="rounded-none border border-border/50">
            <CardContent className="p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Total Vendors</div>
              <div className="text-3xl font-serif">{vendors.length}</div>
            </CardContent>
          </Card>
          <Card className="rounded-none border border-border/50">
            <CardContent className="p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Total Budget</div>
              <div className="text-3xl font-serif font-mono">₹{totalBudget.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card className="rounded-none border border-border/50">
            <CardContent className="p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Amount Paid</div>
              <div className="text-3xl font-serif font-mono text-green-600">₹{totalPaid.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card className="rounded-none border border-border/50">
            <CardContent className="p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Pending</div>
              <div className="text-3xl font-serif font-mono text-red-600">₹{totalPending.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        {vendors.length === 0 ? (
          <Card data-testid="empty-vendors" className="rounded-none border border-border/50">
            <CardContent className="p-12 text-center">
              <h3 className="text-xl font-serif mb-2">No vendors yet</h3>
              <p className="text-muted-foreground mb-6">Start adding vendors to manage contracts and payments</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vendors.map((vendor) => {
              const paymentProgress = vendor.total_amount > 0 
                ? (vendor.amount_paid / vendor.total_amount) * 100 
                : 0;

              return (
                <Card 
                  key={vendor.id}
                  data-testid={`vendor-card-${vendor.id}`}
                  className="rounded-none border border-border/50 hover:shadow-md transition-shadow duration-300"
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">
                          {vendor.category}
                        </div>
                        <h3 className="text-lg font-serif">{vendor.name}</h3>
                        {vendor.contact_person && (
                          <div className="text-sm text-muted-foreground">{vendor.contact_person}</div>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button 
                          data-testid={`edit-vendor-${vendor.id}`}
                          onClick={() => handleEdit(vendor)} 
                          variant="ghost" 
                          size="icon"
                          className="rounded-none h-8 w-8"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          data-testid={`delete-vendor-${vendor.id}`}
                          onClick={() => handleDelete(vendor.id)} 
                          variant="ghost" 
                          size="icon"
                          className="rounded-none h-8 w-8"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {vendor.email && (
                        <div className="text-sm text-muted-foreground">{vendor.email}</div>
                      )}
                      {vendor.phone && (
                        <div className="text-sm text-muted-foreground">{vendor.phone}</div>
                      )}

                      <div className="pt-3 border-t border-border/50">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Payment Progress</span>
                          <span className="font-mono">{paymentProgress.toFixed(0)}%</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary transition-all duration-300"
                            style={{ width: `${paymentProgress}%` }}
                          />
                        </div>
                        <div className="flex justify-between mt-2 text-sm">
                          <span className="font-mono text-green-600">₹{vendor.amount_paid.toLocaleString()}</span>
                          <span className="font-mono">of ₹{vendor.total_amount.toLocaleString()}</span>
                        </div>
                      </div>

                      {vendor.setup_time && (
                        <div className="flex items-center gap-2 text-sm pt-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="font-mono">{vendor.setup_time}</span>
                        </div>
                      )}

                      {vendor.contract_url && (
                        <a 
                          href={vendor.contract_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-primary hover:underline pt-2"
                        >
                          <FileText className="w-4 h-4" />
                          View Contract
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <Dialog open={showCreate} onOpenChange={(open) => {
        setShowCreate(open);
        if (!open) setEditingVendor(null);
      }}>
        <DialogContent data-testid="vendor-dialog" className="rounded-none max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif">
              {editingVendor ? 'Edit Vendor' : 'Add Vendor'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6 pt-4">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Vendor Name *</Label>
                <Input
                  data-testid="vendor-name-input"
                  id="name"
                  name="name"
                  defaultValue={editingVendor?.name}
                  required
                  className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                />
              </div>
              <div>
                <Label htmlFor="category" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Category *</Label>
                <Select name="category" defaultValue={editingVendor?.category || VENDOR_CATEGORIES[0]} required>
                  <SelectTrigger data-testid="vendor-category-select" className="rounded-none h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VENDOR_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="contact_person" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Contact Person</Label>
                <Input
                  data-testid="contact-person-input"
                  id="contact_person"
                  name="contact_person"
                  defaultValue={editingVendor?.contact_person}
                  className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Phone</Label>
                <Input
                  data-testid="vendor-phone-input"
                  id="phone"
                  name="phone"
                  defaultValue={editingVendor?.phone}
                  className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="email" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Email</Label>
                <Input
                  data-testid="vendor-email-input"
                  id="email"
                  name="email"
                  type="email"
                  defaultValue={editingVendor?.email}
                  className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                />
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <h3 className="text-lg font-serif mb-4">Payment Details</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="total_amount" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Total Amount (₹)</Label>
                  <Input
                    data-testid="total-amount-input"
                    id="total_amount"
                    name="total_amount"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={editingVendor?.total_amount || 0}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-mono"
                  />
                </div>
                <div>
                  <Label htmlFor="amount_paid" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Amount Paid (₹)</Label>
                  <Input
                    data-testid="amount-paid-input"
                    id="amount_paid"
                    name="amount_paid"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={editingVendor?.amount_paid || 0}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <h3 className="text-lg font-serif mb-4">Additional Details</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="setup_time" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Setup Time</Label>
                  <Input
                    data-testid="setup-time-input"
                    id="setup_time"
                    name="setup_time"
                    placeholder="e.g., 2:00 PM - Day before wedding"
                    defaultValue={editingVendor?.setup_time}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <div>
                  <Label htmlFor="contract_url" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Contract URL</Label>
                  <Input
                    data-testid="contract-url-input"
                    id="contract_url"
                    name="contract_url"
                    type="url"
                    placeholder="Google Drive link or document URL"
                    defaultValue={editingVendor?.contract_url}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <div>
                  <Label htmlFor="notes" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Notes</Label>
                  <Input
                    data-testid="vendor-notes-input"
                    id="notes"
                    name="notes"
                    defaultValue={editingVendor?.notes}
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
              </div>
            </div>

            <Button 
              data-testid="vendor-submit-button"
              type="submit" 
              disabled={loading}
              className="w-full rounded-none font-mono uppercase tracking-widest text-xs h-12"
            >
              {loading ? 'Saving...' : (editingVendor ? 'Update Vendor' : 'Add Vendor')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Calendar, Users, Building2, LogOut, Sparkles, Monitor } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [weddings, setWeddings] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWeddings();
  }, []);

  const fetchWeddings = async () => {
    try {
      const response = await axios.get(`${API}/weddings`);
      setWeddings(response.data);
    } catch (error) {
      toast.error('Failed to fetch weddings');
    }
  };

  const handleCreateWedding = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    try {
      await axios.post(`${API}/weddings`, {
        title: formData.get('title'),
        couple_names: formData.get('couple_names'),
        wedding_date: formData.get('wedding_date'),
        location: formData.get('location')
      });
      toast.success('Wedding created!');
      setShowCreate(false);
      fetchWeddings();
      e.target.reset();
    } catch (error) {
      toast.error('Failed to create wedding');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/50 bg-card">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 flex justify-between items-center">
          <div>
            <div className="text-2xl font-serif tracking-tight">PSPL</div>
            <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-1">
              Wedding Operations
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-sans">{user?.name}</div>
              <div className="text-xs text-muted-foreground">{user?.email}</div>
            </div>
            <Button 
              data-testid="logout-button"
              onClick={handleLogout} 
              variant="ghost" 
              size="icon"
              className="rounded-none"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif tracking-tight mb-2">Your Weddings</h1>
            <p className="text-muted-foreground font-sans">Manage all your luxury wedding events</p>
          </div>
          <Button
            data-testid="create-wedding-button"
            onClick={() => setShowCreate(true)}
            className="rounded-none font-mono uppercase tracking-widest text-xs h-12 px-8"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Wedding
          </Button>
        </div>

        {weddings.length === 0 ? (
          <Card data-testid="empty-state" className="rounded-none border border-border/50">
            <CardContent className="p-12 text-center">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" strokeWidth={1} />
              <h3 className="text-xl font-serif mb-2">No weddings yet</h3>
              <p className="text-muted-foreground mb-6">Create your first wedding project to get started</p>
              <Button
                data-testid="empty-create-button"
                onClick={() => setShowCreate(true)}
                className="rounded-none font-mono uppercase tracking-widest text-xs h-12 px-8"
              >
                Create Wedding
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {weddings.map((wedding) => (
              <Card 
                key={wedding.id} 
                data-testid={`wedding-card-${wedding.id}`}
                className="rounded-none border border-border/50 hover:shadow-md transition-shadow duration-300 cursor-pointer"
              >
                <CardHeader className="p-6 pb-2">
                  <CardTitle className="text-2xl font-serif">{wedding.title}</CardTitle>
                  <div className="text-sm text-muted-foreground font-sans">{wedding.couple_names}</div>
                </CardHeader>
                <CardContent className="p-6 pt-4">
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                      <span className="font-mono">{wedding.wedding_date}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">{wedding.location}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <Button
                      data-testid={`guests-button-${wedding.id}`}
                      onClick={() => navigate(`/guests/${wedding.id}`)}
                      variant="outline"
                      size="sm"
                      className="rounded-none font-mono uppercase tracking-wider text-xs"
                    >
                      <Users className="w-3 h-3 mr-1" />
                      Guests
                    </Button>
                    <Button
                      data-testid={`vendors-button-${wedding.id}`}
                      onClick={() => navigate(`/vendors/${wedding.id}`)}
                      variant="outline"
                      size="sm"
                      className="rounded-none font-mono uppercase tracking-wider text-xs"
                    >
                      <Building2 className="w-3 h-3 mr-1" />
                      Vendors
                    </Button>
                    <Button
                      data-testid={`rsvp-button-${wedding.id}`}
                      onClick={() => navigate(`/rsvp/${wedding.id}`)}
                      variant="outline"
                      size="sm"
                      className="rounded-none font-mono uppercase tracking-wider text-xs"
                    >
                      <Sparkles className="w-3 h-3 mr-1" />
                      RSVP
                    </Button>
                    <Button
                      data-testid={`control-tower-button-${wedding.id}`}
                      onClick={() => navigate(`/control-tower/${wedding.id}`)}
                      variant="default"
                      size="sm"
                      className="rounded-none font-mono uppercase tracking-wider text-xs"
                    >
                      <Monitor className="w-3 h-3 mr-1" />
                      Tower
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent data-testid="create-wedding-dialog" className="rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif">Create Wedding</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleCreateWedding} className="space-y-6 pt-4">
            <div>
              <Label htmlFor="title" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Event Title</Label>
              <Input
                data-testid="wedding-title-input"
                id="title"
                name="title"
                type="text"
                required
                placeholder="The Grand Celebration"
                className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
              />
            </div>
            <div>
              <Label htmlFor="couple_names" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Couple Names</Label>
              <Input
                data-testid="couple-names-input"
                id="couple_names"
                name="couple_names"
                type="text"
                required
                placeholder="John & Jane"
                className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
              />
            </div>
            <div>
              <Label htmlFor="wedding_date" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Wedding Date</Label>
              <Input
                data-testid="wedding-date-input"
                id="wedding_date"
                name="wedding_date"
                type="date"
                required
                className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
              />
            </div>
            <div>
              <Label htmlFor="location" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Location</Label>
              <Input
                data-testid="location-input"
                id="location"
                name="location"
                type="text"
                required
                placeholder="Udaipur, Rajasthan"
                className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
              />
            </div>
            <Button 
              data-testid="create-wedding-submit-button"
              type="submit" 
              disabled={loading}
              className="w-full rounded-none font-mono uppercase tracking-widest text-xs h-12"
            >
              {loading ? 'Creating...' : 'Create Wedding'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Users, Building2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export default function LandingPage() {
  const navigate = useNavigate();
  const { login, register, user } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    try {
      await login(formData.get('email'), formData.get('password'));
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    try {
      await register(
        formData.get('email'),
        formData.get('password'),
        formData.get('name')
      );
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="relative min-h-screen">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1768777270882-9f74939fee50)',
            filter: 'brightness(0.4)'
          }}
        />
        
        <div className="relative z-10 min-h-screen flex flex-col">
          <nav className="flex justify-between items-center p-6 md:p-12">
            <div className="text-2xl font-serif text-white tracking-tight">PSPL</div>
            <Button 
              data-testid="auth-button"
              onClick={() => setShowAuth(true)}
              className="rounded-none font-mono uppercase tracking-widest text-xs h-12 px-8 bg-white text-primary hover:bg-white/90"
            >
              Sign In
            </Button>
          </nav>

          <div className="flex-1 flex items-center justify-center px-6">
            <div className="max-w-5xl mx-auto text-center">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif text-white tracking-tight leading-[1.1] mb-8">
                Luxury Wedding Operations,
                <br />
                Perfected by AI
              </h1>
              <p className="text-lg md:text-xl text-white/90 font-sans leading-relaxed max-w-2xl mx-auto mb-12">
                The command center for luxury wedding planners. Manage guests, vendors, and timelines with AI-powered precision.
              </p>
              <Button 
                data-testid="get-started-button"
                onClick={() => setShowAuth(true)}
                className="rounded-none font-mono uppercase tracking-widest text-xs h-14 px-12 bg-white text-primary hover:bg-white/90 text-sm"
              >
                Get Started
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6 md:p-12 border-t border-white/20">
            <div className="text-center">
              <Users className="w-8 h-8 text-white mx-auto mb-3" strokeWidth={1.5} />
              <div className="text-xs font-mono uppercase tracking-widest text-white/70 mb-2">Guest Intelligence</div>
              <div className="text-white/90 font-sans text-sm">RSVP, travel & hotel management</div>
            </div>
            <div className="text-center">
              <Building2 className="w-8 h-8 text-white mx-auto mb-3" strokeWidth={1.5} />
              <div className="text-xs font-mono uppercase tracking-widest text-white/70 mb-2">Vendor Command</div>
              <div className="text-white/90 font-sans text-sm">Contracts, payments & timelines</div>
            </div>
            <div className="text-center">
              <Calendar className="w-8 h-8 text-white mx-auto mb-3" strokeWidth={1.5} />
              <div className="text-xs font-mono uppercase tracking-widest text-white/70 mb-2">Timeline Generator</div>
              <div className="text-white/90 font-sans text-sm">AI-powered event scheduling</div>
            </div>
            <div className="text-center">
              <Sparkles className="w-8 h-8 text-white mx-auto mb-3" strokeWidth={1.5} />
              <div className="text-xs font-mono uppercase tracking-widest text-white/70 mb-2">AI Insights</div>
              <div className="text-white/90 font-sans text-sm">Smart recommendations</div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showAuth} onOpenChange={setShowAuth}>
        <DialogContent data-testid="auth-dialog" className="rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif">Welcome</DialogTitle>
          </DialogHeader>
          
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-none">
              <TabsTrigger data-testid="login-tab" value="login" className="rounded-none font-mono text-xs uppercase tracking-wider">Sign In</TabsTrigger>
              <TabsTrigger data-testid="register-tab" value="register" className="rounded-none font-mono text-xs uppercase tracking-wider">Register</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-6 pt-4">
                <div>
                  <Label htmlFor="login-email" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Email</Label>
                  <Input
                    data-testid="login-email-input"
                    id="login-email"
                    name="email"
                    type="email"
                    required
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <div>
                  <Label htmlFor="login-password" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Password</Label>
                  <Input
                    data-testid="login-password-input"
                    id="login-password"
                    name="password"
                    type="password"
                    required
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <Button 
                  data-testid="login-submit-button"
                  type="submit" 
                  disabled={loading}
                  className="w-full rounded-none font-mono uppercase tracking-widest text-xs h-12"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-6 pt-4">
                <div>
                  <Label htmlFor="register-name" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Full Name</Label>
                  <Input
                    data-testid="register-name-input"
                    id="register-name"
                    name="name"
                    type="text"
                    required
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <div>
                  <Label htmlFor="register-email" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Email</Label>
                  <Input
                    data-testid="register-email-input"
                    id="register-email"
                    name="email"
                    type="email"
                    required
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <div>
                  <Label htmlFor="register-password" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Password</Label>
                  <Input
                    data-testid="register-password-input"
                    id="register-password"
                    name="password"
                    type="password"
                    required
                    className="rounded-none border-x-0 border-t-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-12 font-sans"
                  />
                </div>
                <Button 
                  data-testid="register-submit-button"
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-none font-mono uppercase tracking-widest text-xs h-12"
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
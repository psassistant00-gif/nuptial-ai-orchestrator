import { useEffect } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

export default function AuthCallback() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.log("Auth callback triggered, URL:", window.location.href);
        
        // Check if we have URL fragments or query params
        const urlHash = window.location.hash;
        const searchParams = new URLSearchParams(window.location.search);
        console.log("URL hash:", urlHash);
        console.log("Search params:", Object.fromEntries(searchParams.entries()));
        
        // Force Supabase to process the URL hash/fragments
        if (urlHash.includes('access_token') || urlHash.includes('refresh_token')) {
          console.log("Processing OAuth tokens from URL hash...");
          
          // Let Supabase detect and process the session from URL
          const { data, error } = await supabase.auth.getSession();
          console.log("Initial session check:", data, error);
          
          // If no session yet, wait a bit more for processing
          if (!data.session) {
            console.log("No session yet, waiting for Supabase to process tokens...");
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // Try getting session again
            const { data: retryData, error: retryError } = await supabase.auth.getSession();
            console.log("Retry session check:", retryData, retryError);
            
            if (retryData.session?.user) {
              const user = retryData.session.user;
              console.log("Auth successful for user:", user.email);
              
              // Check email allow-list
              const allowedEmails = [
                'pankhurysharmandco@gmail.com', 
                'psassistant00@gmail.com',
                'psncoweddings@gmail.com',
                'salespsplweddings@gmail.com',
                'contactpsplwedding@gmail.com',
                'infopsplweddings@gmail.com',
                'pankurysharma-ndco@gmail.com',
                'pankhurisharma18@gmail.com',
                'pankhurisharma.pspl@gmail.com',
                'pankhurisharma1@gmail.com'
              ];
              
              if (!allowedEmails.includes(user.email || '')) {
                console.log("Email not in allow-list:", user.email);
                toast({
                  title: "Access denied",
                  description: `Your email ${user.email} is not authorized`,
                  variant: "destructive",
                });
                await supabase.auth.signOut();
                setLocation("/login");
                return;
              }
              
              toast({
                title: "Welcome!",
                description: `Signed in as ${user.email}`,
              });
              
              // Clear the hash from URL and redirect
              window.history.replaceState(null, '', window.location.pathname);
              setTimeout(() => {
                setLocation("/dashboard");
              }, 1000);
              return;
            }
          } else if (data.session?.user) {
            // Session found immediately
            const user = data.session.user;
            console.log("Auth successful for user:", user.email);
            
            toast({
              title: "Welcome!",
              description: `Signed in as ${user.email}`,
            });
            
            // Clear hash and redirect
            window.history.replaceState(null, '', window.location.pathname);
            setTimeout(() => {
              setLocation("/dashboard");
            }, 500);
            return;
          }
        }
        
        // If we get here, authentication failed
        console.log("Authentication failed - no tokens or session");
        toast({
          title: "Authentication incomplete",
          description: "Please try signing in again",
          variant: "destructive",
        });
        setLocation("/login");
        
      } catch (error) {
        console.error("Callback handling error:", error);
        toast({
          title: "Authentication error",
          description: "Something went wrong during sign-in",
          variant: "destructive",
        });
        setLocation("/login");
      }
    };

    handleAuthCallback();
  }, [setLocation, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-blush-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-300 mx-auto mb-4"></div>
        <p className="text-gray-600">Completing sign-in...</p>
      </div>
    </div>
  );
}
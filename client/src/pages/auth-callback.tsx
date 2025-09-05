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
        
        const urlHash = window.location.hash;
        console.log("URL hash:", urlHash);
        
        if (urlHash.includes('access_token')) {
          console.log("Processing OAuth tokens from URL hash...");
          
          // Parse tokens from URL hash manually
          const hashParams = new URLSearchParams(urlHash.substring(1));
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          const tokenType = hashParams.get('token_type');
          
          console.log("Extracted tokens:", { accessToken: accessToken ? 'present' : 'missing', refreshToken: refreshToken ? 'present' : 'missing', tokenType });
          
          if (accessToken) {
            // Set the session manually using the tokens
            const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken || ''
            });
            
            console.log("Session set result:", sessionData, sessionError);
            
            if (sessionError) {
              console.error("Failed to set session:", sessionError);
              toast({
                title: "Authentication failed",
                description: sessionError.message || "Unable to complete sign-in",
                variant: "destructive",
              });
              setLocation("/login");
              return;
            }
            
            if (sessionData.session?.user) {
              const user = sessionData.session.user;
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
              
              // Clear the hash from URL and redirect to dashboard
              window.history.replaceState(null, '', window.location.pathname);
              setTimeout(() => {
                setLocation("/dashboard");
              }, 500);
              return;
            }
          }
        }
        
        // If we get here, authentication failed
        console.log("Authentication failed - no valid tokens found");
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
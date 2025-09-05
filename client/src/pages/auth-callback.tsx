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
        
        // Let Supabase process the auth callback first
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const { data, error } = await supabase.auth.getSession();
        console.log("Session data:", data);
        console.log("Session error:", error);
        
        if (error) {
          console.error("Auth callback error:", error);
          toast({
            title: "Authentication failed",
            description: error.message || "Unable to complete sign-in",
            variant: "destructive",
          });
          setLocation("/login");
          return;
        }

        if (data.session?.user) {
          console.log("Auth successful for user:", data.session.user.email);
          
          // Check if this email is in our allow-list locally first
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
          
          if (!allowedEmails.includes(data.session.user.email || '')) {
            console.log("Email not in allow-list:", data.session.user.email);
            toast({
              title: "Access denied",
              description: `Your email ${data.session.user.email} is not authorized`,
              variant: "destructive",
            });
            await supabase.auth.signOut();
            setLocation("/login");
            return;
          }
          
          toast({
            title: "Welcome!",
            description: `Signed in as ${data.session.user.email}`,
          });
          
          // Navigate to dashboard
          setTimeout(() => {
            setLocation("/dashboard");
          }, 1000);
        } else {
          console.log("No session found in callback");
          toast({
            title: "Authentication incomplete",
            description: "Please try signing in again",
            variant: "destructive",
          });
          setLocation("/login");
        }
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
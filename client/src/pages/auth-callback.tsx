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
        const { data, error } = await supabase.auth.getSession();
        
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
          toast({
            title: "Welcome!",
            description: `Signed in as ${data.session.user.email}`,
          });
          setLocation("/dashboard");
        } else {
          setLocation("/login");
        }
      } catch (error) {
        console.error("Callback handling error:", error);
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
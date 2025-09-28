import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import GameRoom from "./pages/GameRoom";
import Wallet from "./pages/Wallet";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { useEffect, useState } from "react";
import { wsService } from "./lib/websocket";
import { useUserStore } from "./lib/store";
import { authService } from "./lib/auth";
import { AuthModal } from "./components/AuthModal";
import { LoadingScreen } from "./components/LoadingScreen";
import { SportSelection } from "./components/SportSelection";

const queryClient = new QueryClient();

const App = () => {
  const { user, selectedSport, setUser, setSelectedSport } = useUserStore();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize auth service
    authService.init();
    
    // Subscribe to auth state changes
    const unsubscribe = authService.subscribe((authUser) => {
      setUser(authUser);
      setIsLoading(false);
      if (!authUser) {
        setShowAuthModal(true);
      } else {
        setShowAuthModal(false);
      }
    });

    // Connect to WebSocket for live events
    wsService.connect();

    return () => {
      unsubscribe();
      wsService.disconnect();
    };
  }, [setUser]);

  // Force loading to false after a timeout to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsLoading(false);
    }, 3000); // 3 second timeout

    return () => clearTimeout(timeout);
  }, []);

  // Show loading screen while checking authentication
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Show auth modal if not logged in
  if (!user) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
            <AuthModal 
              open={true} 
              onOpenChange={() => {}} 
            />
          </div>
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  // Show sport selection if user is logged in but no sport selected
  if (user && !selectedSport) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <SportSelection onSportSelect={setSelectedSport} />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/game/:gameId" element={<GameRoom />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;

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
import { useEffect } from "react";
import { wsService } from "./lib/websocket";
import { useUserStore } from "./lib/store";

const queryClient = new QueryClient();

const App = () => {
  const { user, setUser } = useUserStore();

  useEffect(() => {
    // Initialize demo user if none exists
    if (!user) {
      setUser({
        id: 'demo_user',
        name: 'Sports Fan',
        playCoins: 1000,
        favoriteTeams: ['49ers', 'Cowboys'],
        stats: {
          createdProps: 0,
          joinedProps: 0,
          wins: 0,
          losses: 0,
          roi: 0,
          hitRate: 0,
        },
      });
    }

    // Connect to WebSocket for live events
    wsService.connect();

    return () => {
      wsService.disconnect();
    };
  }, [user, setUser]);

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

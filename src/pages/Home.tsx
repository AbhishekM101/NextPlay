import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Trophy, Coins, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useGameStore, useUserStore } from "@/lib/store";
import { sportradarService, DEMO_NFL_GAMES } from "@/lib/sportradar";
import { getSampleGames } from "@/lib/sport-data";
import type { Game } from "@/types";

// Remove old demo games - we'll use Sportradar data

function GameCard({ game }: { game: Game }) {
  const navigate = useNavigate();
  const isLive = game.status === 'live';

  return (
    <Card className="game-tile hover-lift card-hover fade-in cursor-pointer bg-black/30 backdrop-blur-sm border-white/10 p-6 rounded-2xl"
          onClick={() => navigate(`/game/${game.id}`)}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Badge variant={isLive ? "default" : "secondary"}
                 className={`px-4 py-2 text-sm font-bold rounded-full ${
                   isLive 
                     ? "bg-gradient-to-r from-red-500 to-pink-500 text-white animate-pulse" 
                     : "bg-white/10 text-gray-300"
                 }`}>
            {isLive ? "🔴 LIVE" : game.status.toUpperCase()}
          </Badge>
          <span className="text-sm text-gray-400 font-medium bg-white/5 px-3 py-1 rounded-full">{game.league}</span>
        </div>
        {game.quarter && game.clock && (
          <div className="text-lg font-bold text-blue-400 bg-blue-500/20 px-4 py-2 rounded-full">
            Q{game.quarter} {game.clock}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex-1">
          <div className={`text-2xl font-bold mb-1 ${game.possession === 'away' ? 'text-blue-400' : 'text-white'}`}>
            {game.awayTeam}
          </div>
          <div className="text-sm text-gray-400">Away</div>
        </div>

        {game.score && (
          <div className="px-6 py-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl border border-white/10">
            <div className="text-center font-bold text-3xl text-white">
              {game.score.away} - {game.score.home}
            </div>
          </div>
        )}

        <div className="flex-1 text-right">
          <div className={`text-2xl font-bold mb-1 ${game.possession === 'home' ? 'text-blue-400' : 'text-white'}`}>
            {game.homeTeam}
          </div>
          <div className="text-sm text-gray-400">Home</div>
        </div>
      </div>

      <Button variant="outline" className="w-full group button-glow hover-lift touch-button bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-white/20 text-white hover:from-blue-500/30 hover:to-purple-500/30 py-3 rounded-xl">
        <Play className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" />
        <span className="text-lg font-medium">Join Game Room</span>
      </Button>
    </Card>
  );
}

export default function Home() {
  const { games, setGames } = useGameStore();
  const { user, selectedSport } = useUserStore();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [useRealData, setUseRealData] = useState(false);

  useEffect(() => {
    loadGames();
  }, []);

  const loadGames = async () => {
    setIsLoading(true);
    try {
      if (selectedSport === 'NFL') {
        // Try to load real NFL data from Sportradar
        const [liveGames, upcomingGames, recentGames] = await Promise.all([
          sportradarService.getLiveGames(),
          sportradarService.getUpcomingGames(),
          sportradarService.getRecentGames()
        ]);

        const allGames = [...liveGames, ...upcomingGames, ...recentGames];
        
        if (allGames.length > 0) {
          setGames(allGames);
          setUseRealData(true);
        } else {
          // Fallback to demo data
          setGames(getSampleGames(selectedSport));
          setUseRealData(false);
        }
      } else {
        // For NBA and NCAAF, use sample data
        setGames(getSampleGames(selectedSport || 'NFL'));
        setUseRealData(false);
      }
    } catch (error) {
      console.error('Failed to load real data, using sample data:', error);
      setGames(getSampleGames(selectedSport || 'NFL'));
      setUseRealData(false);
    } finally {
      setIsLoading(false);
    }
  };

  const liveGames = games.filter(g => g.status === 'live');
  const upcomingGames = games.filter(g => g.status === 'upcoming');
  const finalGames = games.filter(g => g.status === 'final');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20"></div>
        <div className="relative px-6 py-12 md:px-12 md:py-20">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="fade-in">
                        <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 mb-2">
                          NextPlay
                        </h1>
                        <p className="text-lg md:text-xl text-gray-300 font-medium">
                          Real-time {selectedSport} predictions
                        </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 px-6 py-3 bg-black/40 backdrop-blur-sm rounded-2xl border border-white/10 hover-lift">
                  <Coins className="w-6 h-6 text-yellow-400 animate-pulse" />
                  <span className="font-bold text-xl text-white">{user?.playCoins || 0}</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="lg" 
                  onClick={() => navigate('/profile')}
                  className="hover-lift button-glow text-white hover:bg-white/10"
                >
                  <span className="hidden md:inline text-lg">{user?.displayName || 'Profile'}</span>
                  <span className="md:hidden text-2xl">👤</span>
                </Button>
              </div>
            </div>

            {/* Welcome Message */}
            <div className="mb-12 text-center">
              <h2 className="text-2xl md:text-4xl font-bold text-white mb-4">
                Welcome back, {user?.displayName || 'Player'}! 🎯
              </h2>
              <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-4">
                Ready to predict the next play? Join live games and compete with friends in real-time.
              </p>
              <div className="flex items-center justify-center gap-4">
                <Button 
                  onClick={loadGames} 
                  disabled={isLoading}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  {isLoading ? 'Loading...' : 'Refresh Games'}
                </Button>
                        {useRealData && (
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                            📡 Live {selectedSport} Data
                          </Badge>
                        )}
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card className="stat-card text-center hover-lift bg-black/30 backdrop-blur-sm border-white/10 p-6">
                <Trophy className="w-8 h-8 mx-auto mb-3 text-green-400" />
                <div className="text-3xl font-bold text-green-400 mb-1">{user?.stats.wins || 0}</div>
                <div className="text-gray-300 font-medium">Wins</div>
              </Card>
              <Card className="stat-card text-center hover-lift bg-black/30 backdrop-blur-sm border-white/10 p-6">
                <div className="text-3xl font-bold text-blue-400 mb-1">{((user?.stats.hitRate || 0) * 100).toFixed(0)}%</div>
                <div className="text-gray-300 font-medium">Hit Rate</div>
              </Card>
              <Card className="stat-card text-center hover-lift bg-black/30 backdrop-blur-sm border-white/10 p-6">
                <div className="text-3xl font-bold text-yellow-400 mb-1">${((user?.stats.roi || 0) * 100).toFixed(0)}</div>
                <div className="text-gray-300 font-medium">ROI</div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Games Section */}
      <div className="px-6 md:px-12 pb-24">
        <div className="max-w-7xl mx-auto">
          <Tabs defaultValue="live" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8 bg-black/40 backdrop-blur-sm border-white/10 p-1 rounded-2xl">
              <TabsTrigger value="live" className="hover-lift touch-tab rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                <span className="hidden md:inline text-lg font-medium">Live ({liveGames.length})</span>
                <span className="md:hidden text-sm font-medium">Live</span>
              </TabsTrigger>
              <TabsTrigger value="upcoming" className="hover-lift touch-tab rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white">
                <span className="hidden md:inline text-lg font-medium">Upcoming ({upcomingGames.length})</span>
                <span className="md:hidden text-sm font-medium">Upcoming</span>
              </TabsTrigger>
              <TabsTrigger value="results" className="hover-lift touch-tab rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-teal-500 data-[state=active]:text-white">
                <span className="hidden md:inline text-lg font-medium">Results ({finalGames.length})</span>
                <span className="md:hidden text-sm font-medium">Results</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="live" className="space-y-6">
              {liveGames.length > 0 ? (
                liveGames.map(game => <GameCard key={game.id} game={game} />)
              ) : (
                <Card className="p-12 text-center bg-black/30 backdrop-blur-sm border-white/10">
                  <div className="text-2xl text-gray-300 mb-2">No live games right now</div>
                  <div className="text-gray-500">Check back later for exciting matchups!</div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="upcoming" className="space-y-6">
              {upcomingGames.length > 0 ? (
                upcomingGames.map(game => <GameCard key={game.id} game={game} />)
              ) : (
                <Card className="p-12 text-center bg-black/30 backdrop-blur-sm border-white/10">
                  <div className="text-2xl text-gray-300 mb-2">No upcoming games</div>
                  <div className="text-gray-500">More games will be added soon!</div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="results" className="space-y-6">
              <Card className="p-12 text-center bg-black/30 backdrop-blur-sm border-white/10">
                <div className="text-2xl text-gray-300 mb-2">No completed games yet</div>
                <div className="text-gray-500">Game results will appear here after completion</div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-sm border-t border-white/10 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-4 gap-2">
            <Button variant="ghost" size="lg" className="text-blue-400 hover:bg-blue-500/20 rounded-xl">
              <Play className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate('/wallet')} className="text-yellow-400 hover:bg-yellow-500/20 rounded-xl">
              <Coins className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate('/leaderboard')} className="text-green-400 hover:bg-green-500/20 rounded-xl">
              <Trophy className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate('/profile')} className="text-purple-400 hover:bg-purple-500/20 rounded-xl">
              <span className="text-sm font-medium">Profile</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
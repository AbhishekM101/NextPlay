import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Trophy, Coins } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useGameStore, useUserStore } from "@/lib/store";
import type { Game } from "@/types";

const DEMO_GAMES: Game[] = [
  {
    id: 'game_1',
    league: 'NFL',
    home: '49ers',
    away: 'Cowboys',
    status: 'live',
    startTime: new Date().toISOString(),
    score: { home: 14, away: 10 },
    quarter: 2,
    clock: '8:42',
    possession: 'home',
    down: 2,
    distance: 7,
    yardLine: 35,
  },
  {
    id: 'game_2',
    league: 'NFL',
    home: 'Patriots',
    away: 'Bills',
    status: 'live',
    startTime: new Date().toISOString(),
    score: { home: 7, away: 21 },
    quarter: 3,
    clock: '12:15',
    possession: 'away',
    down: 1,
    distance: 10,
    yardLine: 22,
  },
  {
    id: 'game_3',
    league: 'NFL',
    home: 'Rams',
    away: 'Seahawks',
    status: 'upcoming',
    startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  },
];

function GameCard({ game }: { game: Game }) {
  const navigate = useNavigate();
  const isLive = game.status === 'live';

  return (
    <Card className="p-4 border-border transition-smooth hover:border-primary/50 cursor-pointer"
          onClick={() => navigate(`/game/${game.id}`)}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Badge variant={isLive ? "default" : "secondary"}
                 className={isLive ? "live-pulse gradient-primary" : ""}>
            {isLive ? "LIVE" : game.status.toUpperCase()}
          </Badge>
          <span className="text-xs text-muted-foreground font-medium">{game.league}</span>
        </div>
        {game.quarter && game.clock && (
          <div className="text-sm font-bold text-primary">
            Q{game.quarter} {game.clock}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex-1">
          <div className={`text-lg font-bold ${game.possession === 'away' ? 'text-accent' : ''}`}>
            {game.away}
          </div>
          <div className="text-xs text-muted-foreground">Away</div>
        </div>

        {game.score && (
          <div className="px-3 py-2 bg-secondary rounded-lg">
            <div className="text-center font-bold text-lg">
              {game.score.away} - {game.score.home}
            </div>
          </div>
        )}

        <div className="flex-1 text-right">
          <div className={`text-lg font-bold ${game.possession === 'home' ? 'text-accent' : ''}`}>
            {game.home}
          </div>
          <div className="text-xs text-muted-foreground">Home</div>
        </div>
      </div>

      <Button variant="outline" className="w-full group">
        <Play className="w-4 h-4 mr-2 transition-transform group-hover:scale-110" />
        Join Game Room
      </Button>
    </Card>
  );
}

export default function Home() {
  const { games, setGames } = useGameStore();
  const { user } = useUserStore();
  const navigate = useNavigate();

  useEffect(() => {
    // Load demo games
    setGames(DEMO_GAMES);
  }, [setGames]);

  const liveGames = games.filter(g => g.status === 'live');
  const upcomingGames = games.filter(g => g.status === 'upcoming');
  const finalGames = games.filter(g => g.status === 'final');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="px-4 py-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
              NextPlay
            </h1>
            <p className="text-sm text-muted-foreground">Real-time predictions</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-card rounded-lg">
              <Coins className="w-4 h-4 text-warning" />
              <span className="font-bold">{user?.playCoins || 0}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>
              {user?.name || 'Profile'}
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-3 text-center">
            <Trophy className="w-5 h-5 mx-auto mb-1 text-success" />
            <div className="text-lg font-bold">{user?.stats.wins || 0}</div>
            <div className="text-xs text-muted-foreground">Wins</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-lg font-bold">{((user?.stats.hitRate || 0) * 100).toFixed(0)}%</div>
            <div className="text-xs text-muted-foreground">Hit Rate</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-lg font-bold">${((user?.stats.roi || 0) * 100).toFixed(0)}</div>
            <div className="text-xs text-muted-foreground">ROI</div>
          </Card>
        </div>
      </div>

      {/* Games List */}
      <div className="px-4 py-6">
        <Tabs defaultValue="live" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="live">Live ({liveGames.length})</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming ({upcomingGames.length})</TabsTrigger>
            <TabsTrigger value="results">Results ({finalGames.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="live" className="space-y-4">
            {liveGames.length > 0 ? (
              liveGames.map(game => <GameCard key={game.id} game={game} />)
            ) : (
              <Card className="p-8 text-center">
                <div className="text-muted-foreground">No live games right now</div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="space-y-4">
            {upcomingGames.length > 0 ? (
              upcomingGames.map(game => <GameCard key={game.id} game={game} />)
            ) : (
              <Card className="p-8 text-center">
                <div className="text-muted-foreground">No upcoming games</div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            <Card className="p-8 text-center">
              <div className="text-muted-foreground">No completed games yet</div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4">
        <div className="grid grid-cols-4 gap-2">
          <Button variant="ghost" size="sm" className="text-primary">
            <Play className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/wallet')}>
            <Coins className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/leaderboard')}>
            <Trophy className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>
            Profile
          </Button>
        </div>
      </div>
    </div>
  );
}
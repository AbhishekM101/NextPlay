import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Trophy, Medal, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/lib/store";

export default function Leaderboard() {
  const navigate = useNavigate();
  const { user } = useUserStore();

  const leaderboardData = [
    { rank: 1, name: 'PropMaster', coins: 2850, wins: 45, hitRate: 78 },
    { rank: 2, name: 'SportsBetting', coins: 2340, wins: 38, hitRate: 72 },
    { rank: 3, name: 'GamePredictor', coins: 1950, wins: 32, hitRate: 69 },
    { rank: 4, name: user?.name || 'You', coins: user?.playCoins || 1000, wins: user?.stats.wins || 0, hitRate: (user?.stats.hitRate || 0) * 100 },
    { rank: 5, name: 'CrystalBall', coins: 1650, wins: 28, hitRate: 65 },
    { rank: 6, name: 'NextPlayPro', coins: 1420, wins: 24, hitRate: 62 },
    { rank: 7, name: 'PredictionKing', coins: 1180, wins: 21, hitRate: 58 },
    { rank: 8, name: 'SportsSeer', coins: 980, wins: 18, hitRate: 55 },
  ];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-warning" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-yellow-600" />;
    return <div className="w-5 h-5 flex items-center justify-center text-sm font-bold">{rank}</div>;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center gap-3 mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Leaderboard</h1>
            <p className="text-sm text-muted-foreground">Top Predictors</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6">
        <Tabs defaultValue="coins" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="coins">PlayCoins</TabsTrigger>
            <TabsTrigger value="wins">Wins</TabsTrigger>
            <TabsTrigger value="hit-rate">Hit Rate</TabsTrigger>
          </TabsList>

          <TabsContent value="coins" className="space-y-3">
            {leaderboardData.map((player) => (
              <Card key={player.rank} className={`p-4 ${player.name === user?.name ? 'border-primary' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getRankIcon(player.rank)}
                    <div>
                      <div className="font-medium">{player.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {player.wins} wins • {player.hitRate}% hit rate
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg">{player.coins.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">PlayCoins</div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="wins" className="space-y-3">
            {[...leaderboardData].sort((a, b) => b.wins - a.wins).map((player, index) => (
              <Card key={player.rank} className={`p-4 ${player.name === user?.name ? 'border-primary' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getRankIcon(index + 1)}
                    <div>
                      <div className="font-medium">{player.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {player.coins.toLocaleString()} coins • {player.hitRate}% hit rate
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg text-success">{player.wins}</div>
                    <div className="text-xs text-muted-foreground">Wins</div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="hit-rate" className="space-y-3">
            {[...leaderboardData].sort((a, b) => b.hitRate - a.hitRate).map((player, index) => (
              <Card key={player.rank} className={`p-4 ${player.name === user?.name ? 'border-primary' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getRankIcon(index + 1)}
                    <div>
                      <div className="font-medium">{player.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {player.coins.toLocaleString()} coins • {player.wins} wins
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg text-accent">{player.hitRate}%</div>
                    <div className="text-xs text-muted-foreground">Hit Rate</div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
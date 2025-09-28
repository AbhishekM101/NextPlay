import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Trophy, Medal, Award, Crown, Star, Target, TrendingUp, Users, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/lib/store";
import { userDb } from "@/lib/database";
import { useEffect, useState } from "react";

export default function Leaderboard() {
  const navigate = useNavigate();
  const { user } = useUserStore();
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [userRank, setUserRank] = useState<number>(0);

  useEffect(() => {
    // Get all users and create leaderboard
    const allUsers = userDb.getAll();
    const sortedByCoins = [...allUsers].sort((a, b) => b.playCoins - a.playCoins);
    const sortedByWins = [...allUsers].sort((a, b) => b.stats.wins - a.stats.wins);
    const sortedByHitRate = [...allUsers].sort((a, b) => b.stats.hitRate - a.stats.hitRate);

    setLeaderboardData(sortedByCoins);
    
    if (user) {
      const userIndex = sortedByCoins.findIndex(u => u.id === user.id);
      setUserRank(userIndex + 1);
    }
  }, [user]);

  const achievements = [
    { id: 'first_win', name: 'First Win', description: 'Win your first prediction', icon: '🏆', unlocked: user?.stats.wins > 0 },
    { id: 'win_streak', name: 'Win Streak', description: 'Win 5 predictions in a row', icon: '🔥', unlocked: false },
    { id: 'high_roller', name: 'High Roller', description: 'Stake 100+ coins in a single prop', icon: '💎', unlocked: false },
    { id: 'prop_creator', name: 'Prop Creator', description: 'Create 10 custom props', icon: '🎯', unlocked: user?.stats.createdProps >= 10 },
    { id: 'social_butterfly', name: 'Social Butterfly', description: 'Join 50+ props', icon: '🦋', unlocked: user?.stats.joinedProps >= 50 },
    { id: 'prediction_master', name: 'Prediction Master', description: 'Achieve 80%+ hit rate', icon: '🎯', unlocked: (user?.stats.hitRate || 0) >= 80 },
  ];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-warning" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Award className="w-6 h-6 text-yellow-600" />;
    return <div className="w-6 h-6 flex items-center justify-center text-sm font-bold text-muted-foreground">{rank}</div>;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Badge className="bg-warning text-warning-foreground">#1</Badge>;
    if (rank === 2) return <Badge variant="secondary">#2</Badge>;
    if (rank === 3) return <Badge variant="outline">#3</Badge>;
    return <Badge variant="outline">#{rank}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      <div className="px-4 py-4 border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-10">
        <div className="flex items-center gap-3 mb-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate('/')}
            className="hover-lift"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gradient">Leaderboard</h1>
            <p className="text-sm text-muted-foreground">Top Predictors & Achievements</p>
          </div>
        </div>

        {/* User Rank Summary */}
        {user && (
          <Card className="p-4 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-lg">{user.displayName}</div>
                <div className="text-sm text-muted-foreground">Your current rank</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">#{userRank || 'N/A'}</div>
                <div className="text-sm text-muted-foreground">of {leaderboardData.length}</div>
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="px-4 py-6">
        <Tabs defaultValue="coins" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6 bg-card/50 backdrop-blur-sm">
            <TabsTrigger value="coins" className="hover-lift">
              <TrendingUp className="w-4 h-4 mr-2" />
              PlayCoins
            </TabsTrigger>
            <TabsTrigger value="wins" className="hover-lift">
              <Trophy className="w-4 h-4 mr-2" />
              Wins
            </TabsTrigger>
            <TabsTrigger value="hit-rate" className="hover-lift">
              <Target className="w-4 h-4 mr-2" />
              Hit Rate
            </TabsTrigger>
            <TabsTrigger value="achievements" className="hover-lift">
              <Star className="w-4 h-4 mr-2" />
              Achievements
            </TabsTrigger>
          </TabsList>

          <TabsContent value="coins" className="space-y-3">
            {leaderboardData.map((player, index) => (
              <Card 
                key={player.id} 
                className={`prop-card hover-lift ${player.id === user?.id ? 'border-primary bg-primary/5' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {getRankIcon(index + 1)}
                    <div>
                      <div className="font-bold text-base flex items-center gap-2">
                        {player.name}
                        {player.id === user?.id && (
                          <Badge variant="outline" className="text-xs">You</Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {player.stats.wins} wins • {Math.round(player.stats.hitRate * 100)}% hit rate
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl coin-balance">{player.playCoins.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">PlayCoins</div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="wins" className="space-y-3">
            {[...leaderboardData].sort((a, b) => b.stats.wins - a.stats.wins).map((player, index) => (
              <Card 
                key={player.id} 
                className={`prop-card hover-lift ${player.id === user?.id ? 'border-primary bg-primary/5' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {getRankIcon(index + 1)}
                    <div>
                      <div className="font-bold text-base flex items-center gap-2">
                        {player.name}
                        {player.id === user?.id && (
                          <Badge variant="outline" className="text-xs">You</Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {player.playCoins.toLocaleString()} coins • {Math.round(player.stats.hitRate * 100)}% hit rate
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl text-success">{player.stats.wins}</div>
                    <div className="text-xs text-muted-foreground">Wins</div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="hit-rate" className="space-y-3">
            {[...leaderboardData].sort((a, b) => b.stats.hitRate - a.stats.hitRate).map((player, index) => (
              <Card 
                key={player.id} 
                className={`prop-card hover-lift ${player.id === user?.id ? 'border-primary bg-primary/5' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {getRankIcon(index + 1)}
                    <div>
                      <div className="font-bold text-base flex items-center gap-2">
                        {player.name}
                        {player.id === user?.id && (
                          <Badge variant="outline" className="text-xs">You</Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {player.playCoins.toLocaleString()} coins • {player.stats.wins} wins
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl text-primary">{Math.round(player.stats.hitRate * 100)}%</div>
                    <div className="text-xs text-muted-foreground">Hit Rate</div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="achievements" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <Card 
                  key={achievement.id} 
                  className={`prop-card hover-lift ${achievement.unlocked ? 'border-success bg-success/5' : 'opacity-60'}`}
                >
                  <div className="text-center">
                    <div className="text-3xl mb-2">{achievement.icon}</div>
                    <div className="font-bold text-base mb-1">{achievement.name}</div>
                    <div className="text-sm text-muted-foreground mb-2">{achievement.description}</div>
                    {achievement.unlocked ? (
                      <Badge className="bg-success text-success-foreground">Unlocked</Badge>
                    ) : (
                      <Badge variant="outline">Locked</Badge>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Coins, TrendingUp, TrendingDown, Gift, History, Trophy, Target, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/lib/store";
import { transactionDb } from "@/lib/database";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Wallet() {
  const navigate = useNavigate();
  const { user, updateCoins } = useUserStore();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [lastBonusClaim, setLastBonusClaim] = useState<number>(0);

  useEffect(() => {
    if (user) {
      const userTransactions = transactionDb.getByUserId(user.id);
      setTransactions(userTransactions);
    }
  }, [user]);

  const claimDailyBonus = () => {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    
    if (now - lastBonusClaim < oneDay) {
      toast({
        title: "Bonus already claimed",
        description: "Come back tomorrow for your daily bonus!",
        variant: "destructive",
      });
      return;
    }

    const bonusAmount = 100;
    updateCoins(bonusAmount);
    setLastBonusClaim(now);
    
    // Create transaction record
    transactionDb.create({
      userId: user!.id,
      type: 'bonus',
      amount: bonusAmount,
      description: 'Daily bonus claimed'
    });

    toast({
      title: "Daily bonus claimed!",
      description: `You received ${bonusAmount} PlayCoins`,
    });
  };

  const claimFaucet = () => {
    if (user && user.playCoins >= 10) {
      toast({
        title: "Faucet not available",
        description: "You have enough PlayCoins already!",
        variant: "destructive",
      });
      return;
    }

    const faucetAmount = 50;
    updateCoins(faucetAmount);
    
    transactionDb.create({
      userId: user!.id,
      type: 'bonus',
      amount: faucetAmount,
      description: 'Faucet refill'
    });

    toast({
      title: "Faucet refilled!",
      description: `You received ${faucetAmount} PlayCoins`,
    });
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
            <h1 className="text-2xl font-bold text-gradient">Wallet</h1>
            <p className="text-sm text-muted-foreground">PlayCoins & Transactions</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Balance Card */}
        <Card className="p-6 text-center gradient-primary hover-lift">
          <Coins className="w-10 h-10 mx-auto mb-4 text-white animate-coin-spin" />
          <div className="text-4xl font-bold text-white mb-2 coin-balance">
            {user?.playCoins || 0}
          </div>
          <div className="text-white/80 text-base">PlayCoins Balance</div>
          
          <div className="flex gap-2 mt-4">
            <Button 
              variant="secondary" 
              className="flex-1 button-glow hover-lift"
              onClick={claimDailyBonus}
            >
              <Gift className="w-4 h-4 mr-2" />
              Daily Bonus (+100)
            </Button>
            {user && user.playCoins < 10 && (
              <Button 
                variant="outline" 
                className="flex-1 button-glow hover-lift"
                onClick={claimFaucet}
              >
                <Zap className="w-4 h-4 mr-2" />
                Faucet (+50)
              </Button>
            )}
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          <Card className="stat-card text-center hover-lift">
            <TrendingUp className="w-6 h-6 mx-auto mb-2 text-success" />
            <div className="text-xl font-bold text-success">+{user?.stats.wins || 0}</div>
            <div className="text-xs text-muted-foreground">Wins</div>
          </Card>
          <Card className="stat-card text-center hover-lift">
            <TrendingDown className="w-6 h-6 mx-auto mb-2 text-destructive" />
            <div className="text-xl font-bold text-destructive">-{user?.stats.losses || 0}</div>
            <div className="text-xs text-muted-foreground">Losses</div>
          </Card>
          <Card className="stat-card text-center hover-lift">
            <Target className="w-6 h-6 mx-auto mb-2 text-primary" />
            <div className="text-xl font-bold text-primary">{user?.stats.hitRate || 0}%</div>
            <div className="text-xs text-muted-foreground">Hit Rate</div>
          </Card>
          <Card className="stat-card text-center hover-lift">
            <Trophy className="w-6 h-6 mx-auto mb-2 text-warning" />
            <div className="text-xl font-bold text-warning">${user?.stats.roi || 0}</div>
            <div className="text-xs text-muted-foreground">ROI</div>
          </Card>
        </div>

        {/* Transactions */}
        <Tabs defaultValue="recent" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-card/50 backdrop-blur-sm">
            <TabsTrigger value="recent" className="hover-lift">
              <History className="w-4 h-4 mr-2" />
              Recent
            </TabsTrigger>
            <TabsTrigger value="all" className="hover-lift">
              <Coins className="w-4 h-4 mr-2" />
              All Time
            </TabsTrigger>
          </TabsList>

          <TabsContent value="recent" className="space-y-3 mt-4">
            {transactions.slice(0, 10).map((tx) => (
              <Card key={tx.id} className="prop-card hover-lift">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.type === 'win' ? 'bg-success/10 text-success' :
                      tx.type === 'loss' ? 'bg-destructive/10 text-destructive' :
                      tx.type === 'bonus' ? 'bg-warning/10 text-warning' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {tx.type === 'win' ? <TrendingUp className="w-5 h-5" /> :
                       tx.type === 'loss' ? <TrendingDown className="w-5 h-5" /> :
                       tx.type === 'bonus' ? <Gift className="w-5 h-5" /> :
                       <Coins className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-bold text-base">{tx.description}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(tx.created_at * 1000).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className={`font-bold text-lg ${
                    tx.amount > 0 ? 'text-success' : 'text-destructive'
                  }`}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount}
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="all" className="space-y-3 mt-4">
            {transactions.map((tx) => (
              <Card key={tx.id} className="prop-card hover-lift">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.type === 'win' ? 'bg-success/10 text-success' :
                      tx.type === 'loss' ? 'bg-destructive/10 text-destructive' :
                      tx.type === 'bonus' ? 'bg-warning/10 text-warning' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {tx.type === 'win' ? <TrendingUp className="w-5 h-5" /> :
                       tx.type === 'loss' ? <TrendingDown className="w-5 h-5" /> :
                       tx.type === 'bonus' ? <Gift className="w-5 h-5" /> :
                       <Coins className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-bold text-base">{tx.description}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(tx.created_at * 1000).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className={`font-bold text-lg ${
                    tx.amount > 0 ? 'text-success' : 'text-destructive'
                  }`}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount}
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>
        </Tabs>

        {/* Disclaimer */}
        <Card className="p-4 bg-gradient-to-r from-warning/10 to-warning/5 border-warning/30 rounded-xl">
          <div className="text-sm text-warning font-medium">
            <strong>🎮 Entertainment Only:</strong> PlayCoins have no monetary value and cannot be exchanged for real money. This is a demo application for educational purposes.
          </div>
        </Card>
      </div>
    </div>
  );
}
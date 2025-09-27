import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Coins, TrendingUp, TrendingDown, Gift } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/lib/store";

export default function Wallet() {
  const navigate = useNavigate();
  const { user, updateCoins } = useUserStore();

  const claimDailyBonus = () => {
    updateCoins(100);
  };

  const transactions = [
    { id: 1, type: 'win', amount: 25, desc: 'Won: Next play Pass', time: '2 min ago' },
    { id: 2, type: 'join', amount: -10, desc: 'Joined: Over 4.5 yards', time: '5 min ago' },
    { id: 3, type: 'bonus', amount: 100, desc: 'Daily bonus claimed', time: '1 hour ago' },
    { id: 4, type: 'loss', amount: -15, desc: 'Lost: Under 6.5 yards', time: '2 hours ago' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center gap-3 mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Wallet</h1>
            <p className="text-sm text-muted-foreground">PlayCoins & Transactions</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Balance Card */}
        <Card className="p-6 text-center gradient-primary">
          <Coins className="w-8 h-8 mx-auto mb-3 text-white" />
          <div className="text-3xl font-bold text-white mb-1">
            {user?.playCoins || 0}
          </div>
          <div className="text-white/80 text-sm">PlayCoins Balance</div>
          
          <Button 
            variant="secondary" 
            className="mt-4"
            onClick={claimDailyBonus}
          >
            <Gift className="w-4 h-4 mr-2" />
            Claim Daily Bonus (+100)
          </Button>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="p-4 text-center">
            <TrendingUp className="w-5 h-5 mx-auto mb-2 text-success" />
            <div className="text-lg font-bold text-success">+{user?.stats.wins || 0}</div>
            <div className="text-xs text-muted-foreground">Wins</div>
          </Card>
          <Card className="p-4 text-center">
            <TrendingDown className="w-5 h-5 mx-auto mb-2 text-destructive" />
            <div className="text-lg font-bold text-destructive">-{user?.stats.losses || 0}</div>
            <div className="text-xs text-muted-foreground">Losses</div>
          </Card>
        </div>

        {/* Transactions */}
        <div>
          <h3 className="font-semibold mb-3">Recent Transactions</h3>
          <div className="space-y-3">
            {transactions.map((tx) => (
              <Card key={tx.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      tx.type === 'win' ? 'bg-success/10 text-success' :
                      tx.type === 'loss' ? 'bg-destructive/10 text-destructive' :
                      tx.type === 'bonus' ? 'bg-warning/10 text-warning' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {tx.type === 'win' ? <TrendingUp className="w-4 h-4" /> :
                       tx.type === 'loss' ? <TrendingDown className="w-4 h-4" /> :
                       tx.type === 'bonus' ? <Gift className="w-4 h-4" /> :
                       <Coins className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{tx.desc}</div>
                      <div className="text-xs text-muted-foreground">{tx.time}</div>
                    </div>
                  </div>
                  <div className={`font-bold ${
                    tx.amount > 0 ? 'text-success' : 'text-destructive'
                  }`}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <Card className="p-4 bg-warning/10 border-warning/20">
          <div className="text-sm text-warning">
            <strong>Entertainment Only:</strong> PlayCoins have no monetary value and cannot be exchanged for real money.
          </div>
        </Card>
      </div>
    </div>
  );
}
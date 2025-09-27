import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, User, Trophy, Target, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/lib/store";
import { useState } from "react";

export default function Profile() {
  const navigate = useNavigate();
  const { user, setUser } = useUserStore();
  const [name, setName] = useState(user?.name || '');

  const handleSave = () => {
    if (user && name.trim()) {
      setUser({
        ...user,
        name: name.trim(),
      });
    }
  };

  const resetDemo = () => {
    if (user) {
      setUser({
        ...user,
        playCoins: 1000,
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
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center gap-3 mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Profile</h1>
            <p className="text-sm text-muted-foreground">Your NextPlay Stats</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Profile Info */}
        <Card className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{user?.name}</h2>
              <p className="text-muted-foreground">Sports Predictor</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <Label htmlFor="name">Display Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="mt-1"
              />
            </div>
            <Button onClick={handleSave} variant="outline" size="sm">
              Save Changes
            </Button>
          </div>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="p-4 text-center">
            <Trophy className="w-6 h-6 mx-auto mb-2 text-success" />
            <div className="text-2xl font-bold">{user?.stats.wins || 0}</div>
            <div className="text-sm text-muted-foreground">Total Wins</div>
          </Card>
          
          <Card className="p-4 text-center">
            <Target className="w-6 h-6 mx-auto mb-2 text-accent" />
            <div className="text-2xl font-bold">{((user?.stats.hitRate || 0) * 100).toFixed(0)}%</div>
            <div className="text-sm text-muted-foreground">Hit Rate</div>
          </Card>
          
          <Card className="p-4 text-center">
            <TrendingUp className="w-6 h-6 mx-auto mb-2 text-warning" />
            <div className="text-2xl font-bold">{user?.stats.createdProps || 0}</div>
            <div className="text-sm text-muted-foreground">Props Created</div>
          </Card>
          
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold">{user?.stats.joinedProps || 0}</div>
            <div className="text-sm text-muted-foreground">Props Joined</div>
          </Card>
        </div>

        {/* Favorite Teams */}
        <Card className="p-6">
          <h3 className="font-semibold mb-3">Favorite Teams</h3>
          <div className="flex flex-wrap gap-2">
            {user?.favoriteTeams?.map((team) => (
              <div key={team} className="px-3 py-1 bg-secondary rounded-full text-sm">
                {team}
              </div>
            ))}
          </div>
        </Card>

        {/* Demo Actions */}
        <Card className="p-6">
          <h3 className="font-semibold mb-3">Demo Settings</h3>
          <div className="space-y-3">
            <Button variant="outline" onClick={resetDemo} className="w-full">
              Reset Demo Data
            </Button>
            <div className="text-xs text-muted-foreground">
              This will reset your PlayCoins to 1,000 and clear all stats.
            </div>
          </div>
        </Card>

        {/* Disclaimer */}
        <Card className="p-4 bg-warning/10 border-warning/20">
          <div className="text-sm text-warning">
            <strong>Demo App:</strong> This is a demonstration of NextPlay. No real money is involved.
            PlayCoins have no monetary value.
          </div>
        </Card>
      </div>
    </div>
  );
}
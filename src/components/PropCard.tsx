import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, Users, Coins } from "lucide-react";
import type { Prop } from "@/types";
import { useUserStore, usePropStore } from "@/lib/store";
import { useState } from "react";

interface PropCardProps {
  prop: Prop;
  onJoin?: (propId: string, sideId: string, stake: number) => void;
}

export function PropCard({ prop, onJoin }: PropCardProps) {
  const { user, updateCoins } = useUserStore();
  const { joinProp } = usePropStore();
  const [selectedStake, setSelectedStake] = useState(10);

  const totalPool = prop.sides.reduce((sum, side) => sum + side.totalStake, 0);
  const timeLeft = Math.max(0, prop.lockAt - Date.now());
  const isLocked = prop.status !== 'open' || timeLeft === 0;

  const formatTimeLeft = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const handleJoinSide = (sideId: string) => {
    if (!user || isLocked || user.playCoins < selectedStake) return;
    
    joinProp(prop.id, sideId, user.id, selectedStake);
    updateCoins(-selectedStake);
    onJoin?.(prop.id, sideId, selectedStake);
  };

  const getPoolPercentage = (side: typeof prop.sides[0]) => {
    if (totalPool === 0) return 50;
    return (side.totalStake / totalPool) * 100;
  };

  const getStatusColor = () => {
    switch (prop.status) {
      case 'open': return 'default';
      case 'locked': return 'destructive';
      case 'settled': return prop.winningSideId ? 'success' : 'secondary';
      case 'void': return 'secondary';
      default: return 'default';
    }
  };

  return (
    <Card className="prop-card hover-lift">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-bold text-base leading-tight mb-3 text-gradient">
            {prop.descriptor}
          </h3>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-warning" />
              <span className="font-medium">{totalPool} total</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <span className="font-medium">{prop.sides.reduce((sum, side) => sum + side.participants.length, 0)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <Badge variant={getStatusColor() as any} className="text-xs font-bold">
            {prop.status === 'open' && timeLeft > 0 ? 'OPEN' : prop.status.toUpperCase()}
          </Badge>
          {prop.status === 'open' && timeLeft > 0 && (
            <div className="flex items-center gap-1 text-sm text-warning countdown-timer">
              <Clock className="w-4 h-4" />
              {formatTimeLeft(timeLeft)}
            </div>
          )}
        </div>
      </div>

      {/* Pool visualization */}
      <div className="space-y-3 mb-4">
        {prop.sides.map((side, index) => {
          const percentage = getPoolPercentage(side);
          return (
            <div key={side.id} className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-base">{side.label}</span>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground font-medium">{percentage.toFixed(0)}%</span>
                  <span className="font-bold text-warning">{side.totalStake} coins</span>
                </div>
              </div>
              <Progress 
                value={percentage} 
                className="h-3 bg-secondary/50"
              />
            </div>
          );
        })}
      </div>

      {/* Join buttons */}
      {prop.status === 'open' && !isLocked && user && (
        <div className="grid grid-cols-2 gap-3">
          {prop.sides.map((side) => (
            <Button
              key={side.id}
              variant="outline"
              size="sm"
              onClick={() => handleJoinSide(side.id)}
              disabled={user.playCoins < selectedStake}
              className="text-sm font-bold button-glow hover-lift"
            >
              {side.label} ({selectedStake})
            </Button>
          ))}
        </div>
      )}

      {/* Settled result */}
      {prop.status === 'settled' && prop.winningSideId && (
        <div className="bg-gradient-to-r from-success/10 to-success/5 border border-success/30 rounded-xl p-3">
          <div className="text-base font-bold text-success text-center">
            🏆 Winner: {prop.sides.find(s => s.id === prop.winningSideId)?.label}
          </div>
        </div>
      )}
    </Card>
  );
}
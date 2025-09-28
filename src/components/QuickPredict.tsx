import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, Target, Clock } from "lucide-react";
import { useUserStore, usePropStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";

interface QuickPredictProps {
  gameId: string;
  className?: string;
}

const QUICK_PREDICTIONS = [
  { id: 'pass', label: 'Pass', emoji: '🏈', stake: 10 },
  { id: 'run', label: 'Run', emoji: '🏃', stake: 10 },
  { id: 'first_down', label: 'First Down', emoji: '📏', stake: 15 },
  { id: 'touchdown', label: 'Touchdown', emoji: '🎉', stake: 25 },
  { id: 'over_5', label: 'Over 5.5 yds', emoji: '📈', stake: 10 },
  { id: 'under_5', label: 'Under 5.5 yds', emoji: '📉', stake: 10 },
];

export function QuickPredict({ gameId, className }: QuickPredictProps) {
  const { user, updateCoins } = useUserStore();
  const { createProp } = usePropStore();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState<string | null>(null);

  const handleQuickPredict = async (prediction: typeof QUICK_PREDICTIONS[0]) => {
    if (!user || user.playCoins < prediction.stake) {
      toast({
        title: "Insufficient funds",
        description: `You need ${prediction.stake} PlayCoins to make this prediction`,
        variant: "destructive",
      });
      return;
    }

    setIsCreating(prediction.id);

    try {
      // Create a quick prop
      const prop = {
        gameId,
        sport: 'NFL' as const, // Default to NFL for quick predictions
        creatorId: user.id,
        marketType: prediction.id.includes('over') || prediction.id.includes('under') ? 'HIGHER_LOWER' : 'BINARY',
        betCategory: prediction.id.includes('over') || prediction.id.includes('under') ? 'next_play_yards' as const : 'next_play_type' as const,
        descriptor: `Quick Predict: ${prediction.label}`,
        threshold: prediction.id.includes('over') || prediction.id.includes('under') ? 5.5 : undefined,
        sides: prediction.id.includes('over') || prediction.id.includes('under') 
          ? [
              { id: 'OVER', label: 'Over 5.5', totalStake: 0, participants: [] },
              { id: 'UNDER', label: 'Under 5.5', totalStake: 0, participants: [] },
            ]
          : [
              { id: 'A', label: prediction.label, totalStake: 0, participants: [] },
              { id: 'B', label: prediction.id === 'pass' ? 'Run' : prediction.id === 'run' ? 'Pass' : 'No', totalStake: 0, participants: [] },
            ],
        lockAt: Date.now() + 30000, // 30 seconds
        status: 'open' as const,
        resolutionScope: { plays: 1 },
      };

      createProp(prop);
      updateCoins(-prediction.stake);

      toast({
        title: "Quick prediction created!",
        description: `${prediction.emoji} ${prediction.label} for ${prediction.stake} PlayCoins`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create prediction",
        variant: "destructive",
      });
    } finally {
      setIsCreating(null);
    }
  };

  if (!user) {
    return (
      <Card className={`p-4 ${className}`}>
        <div className="text-center text-muted-foreground">
          <Zap className="w-8 h-8 mx-auto mb-2" />
          <p>Sign in to make quick predictions</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`p-4 ${className}`}>
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-5 h-5 text-warning" />
        <h3 className="font-bold text-lg">Quick Predict</h3>
        <Badge variant="outline" className="text-xs">30s lock</Badge>
      </div>

      <div className="grid mobile-quick-predict md:grid-cols-2 gap-2 md:gap-3">
        {QUICK_PREDICTIONS.map((prediction) => (
          <Button
            key={prediction.id}
            variant="outline"
            className="h-auto p-2 md:p-3 flex flex-col items-center gap-1 md:gap-2 hover-lift button-glow touch-button"
            onClick={() => handleQuickPredict(prediction)}
            disabled={isCreating === prediction.id || user.playCoins < prediction.stake}
          >
            <div className="text-2xl">{prediction.emoji}</div>
            <div className="text-sm font-medium">{prediction.label}</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Target className="w-3 h-3" />
              {prediction.stake} coins
            </div>
            {isCreating === prediction.id && (
              <div className="flex items-center gap-1 text-xs text-primary">
                <Clock className="w-3 h-3 animate-spin" />
                Creating...
              </div>
            )}
          </Button>
        ))}
      </div>

      <div className="mt-4 p-3 bg-secondary/50 rounded-lg">
        <div className="text-xs text-muted-foreground text-center">
          💡 Quick predictions lock in 30 seconds and resolve after the next play
        </div>
      </div>
    </Card>
  );
}

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Game } from "@/types";

interface LiveTileProps {
  game: Game;
}

export function LiveTile({ game }: LiveTileProps) {
  const isLive = game.status === 'live';

  return (
    <Card className="p-4 bg-card border-border">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Badge variant={isLive ? "default" : "secondary"} 
                 className={isLive ? "live-pulse gradient-primary" : ""}>
            {isLive ? "LIVE" : game.status.toUpperCase()}
          </Badge>
          <span className="text-xs text-muted-foreground">{game.league}</span>
        </div>
        {game.quarter && (
          <div className="text-sm font-medium">
            Q{game.quarter} {game.clock}
          </div>
        )}
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className={`text-lg font-bold ${game.possession === 'away' ? 'text-primary' : ''}`}>
            {game.away}
          </div>
          <div className="text-sm text-muted-foreground">Away</div>
        </div>
        
        {game.score && (
          <div className="px-4 py-2 bg-secondary rounded-lg">
            <div className="text-center font-bold text-lg">
              {game.score.away} - {game.score.home}
            </div>
          </div>
        )}
        
        <div className="flex-1 text-right">
          <div className={`text-lg font-bold ${game.possession === 'home' ? 'text-primary' : ''}`}>
            {game.home}
          </div>
          <div className="text-sm text-muted-foreground">Home</div>
        </div>
      </div>
      
      {game.down && game.distance && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="text-sm text-center">
            <span className="font-medium">
              {game.down === 1 ? '1st' : game.down === 2 ? '2nd' : game.down === 3 ? '3rd' : '4th'} & {game.distance}
            </span>
            {game.yardLine && (
              <span className="text-muted-foreground ml-2">
                at {game.possession === 'home' ? game.home : game.away} {game.yardLine}
              </span>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
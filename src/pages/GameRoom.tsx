import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Plus } from "lucide-react";
import { LiveTile } from "@/components/LiveTile";
import { PropCard } from "@/components/PropCard";
import { CreatePropModal } from "@/components/CreatePropModal";
import { useGameStore, usePropStore, useMomentStore, useUserStore } from "@/lib/store";
import { wsService } from "@/lib/websocket";
import type { LiveEvent, Prop } from "@/types";

export default function GameRoom() {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { games, updateGame } = useGameStore();
  const { getGameProps, lockProp, settleProp } = usePropStore();
  const { addMoment } = useMomentStore();
  const { user } = useUserStore();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const game = games.find(g => g.id === gameId);
  const gameProps = gameId ? getGameProps(gameId) : [];
  const openProps = gameProps.filter(p => p.status === 'open');
  const lockedProps = gameProps.filter(p => p.status === 'locked');
  const settledProps = gameProps.filter(p => p.status === 'settled');

  useEffect(() => {
    if (!gameId) return;

    // Subscribe to live events for this game
    const unsubscribe = wsService.subscribe((event: LiveEvent) => {
      if (event.gameId !== gameId) return;

      // Update game state with latest play info
      updateGame(gameId, {
        quarter: event.play.quarter,
        clock: event.play.clock,
        down: event.play.down,
        distance: event.play.distance,
        yardLine: event.play.yardLine,
        possession: event.play.possession,
      });

      // Auto-lock open props when play starts
      const openGameProps = getGameProps(gameId).filter(p => p.status === 'open');
      openGameProps.forEach(prop => {
        if (prop.resolutionScope.plays === 1) {
          lockProp(prop.id);
          addMoment({
            kind: 'PROP_LOCKED',
            propId: prop.id,
            ts: Date.now(),
          });
        }
      });

      // Resolve locked props based on the play
      const lockedGameProps = getGameProps(gameId).filter(p => p.status === 'locked');
      lockedGameProps.forEach(prop => {
        setTimeout(() => {
          const winningSide = resolveProp(prop, event);
          if (winningSide) {
            settleProp(prop.id, winningSide);
            addMoment({
              kind: 'PROP_SETTLED',
              propId: prop.id,
              ts: Date.now(),
              winningSideId: winningSide,
            });
          }
        }, 2000); // Delay to show "locked" state
      });

      // Add highlight moment for big plays
      if (event.play.yardsGained && event.play.yardsGained >= 15) {
        addMoment({
          kind: 'HIGHLIGHT',
          gameId,
          text: `Big play! ${event.play.yardsGained} yard ${event.play.type}!`,
          ts: Date.now(),
        });
      }
    });

    return unsubscribe;
  }, [gameId, updateGame, getGameProps, lockProp, settleProp, addMoment]);

  const resolveProp = (prop: Prop, event: LiveEvent): string | null => {
    if (prop.marketType === 'BINARY') {
      // Binary props like Pass vs Run
      if (prop.descriptor.toLowerCase().includes('pass') && prop.descriptor.toLowerCase().includes('run')) {
        return event.play.type === 'pass' ? prop.sides.find(s => s.label.toLowerCase().includes('pass'))?.id || null
             : event.play.type === 'run' ? prop.sides.find(s => s.label.toLowerCase().includes('run'))?.id || null
             : null;
      }
    } else if (prop.marketType === 'HIGHER_LOWER' && prop.threshold !== undefined) {
      // Higher/Lower props for yards
      if (event.play.yardsGained !== undefined) {
        return event.play.yardsGained >= prop.threshold 
          ? prop.sides.find(s => s.id === 'OVER')?.id || null
          : prop.sides.find(s => s.id === 'UNDER')?.id || null;
      }
    }
    return null;
  };

  const createQuickProp = (type: 'pass_run' | 'yards_4_5' | 'first_down') => {
    if (!gameId || !user) return;

    const baseProps = {
      gameId,
      creatorId: user.id,
      lockAt: Date.now() + 30000, // 30 seconds
      resolutionScope: { plays: 1 },
      status: 'open' as const,
    };

    if (type === 'pass_run') {
      return {
        ...baseProps,
        marketType: 'BINARY' as const,
        descriptor: 'Next play: Pass or Run?',
        sides: [
          { id: 'PASS', label: 'Pass', totalStake: 0, participants: [] },
          { id: 'RUN', label: 'Run', totalStake: 0, participants: [] },
        ],
      };
    } else if (type === 'yards_4_5') {
      return {
        ...baseProps,
        marketType: 'HIGHER_LOWER' as const,
        descriptor: 'Next play yards ≥ 4.5',
        threshold: 4.5,
        sides: [
          { id: 'OVER', label: 'Over 4.5', totalStake: 0, participants: [] },
          { id: 'UNDER', label: 'Under 4.5', totalStake: 0, participants: [] },
        ],
      };
    } else if (type === 'first_down') {
      return {
        ...baseProps,
        marketType: 'BINARY' as const,
        descriptor: 'Next play: First down?',
        sides: [
          { id: 'YES', label: 'Yes', totalStake: 0, participants: [] },
          { id: 'NO', label: 'No', totalStake: 0, participants: [] },
        ],
      };
    }
  };

  if (!game) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <div className="text-muted-foreground">Game not found</div>
          <Button variant="outline" onClick={() => navigate('/')} className="mt-4">
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center gap-3 mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">{game.away} @ {game.home}</h1>
            <p className="text-sm text-muted-foreground">{game.league} Game Room</p>
          </div>
        </div>
        
        <LiveTile game={game} />
      </div>

      {/* Content */}
      <div className="px-4 py-6">
        <Tabs defaultValue="next-play" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="next-play">Next Play</TabsTrigger>
            <TabsTrigger value="moments">Moments</TabsTrigger>
            <TabsTrigger value="chat">Watch Party</TabsTrigger>
          </TabsList>

          <TabsContent value="next-play" className="space-y-6">
            {/* Quick Picks */}
            <div>
              <h3 className="font-semibold mb-3">Quick Picks</h3>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="h-16 flex-col gap-1"
                  onClick={() => {
                    const prop = createQuickProp('pass_run');
                    if (prop) {
                      usePropStore.getState().createProp(prop);
                      addMoment({
                        kind: 'PROP_CREATED',
                        propId: `prop_${Date.now()}`,
                        ts: Date.now(),
                      });
                    }
                  }}
                >
                  <div className="font-medium">Pass vs Run</div>
                  <div className="text-xs text-muted-foreground">10 coins</div>
                </Button>
                
                <Button
                  variant="outline"
                  className="h-16 flex-col gap-1"
                  onClick={() => {
                    const prop = createQuickProp('yards_4_5');
                    if (prop) {
                      usePropStore.getState().createProp(prop);
                    }
                  }}
                >
                  <div className="font-medium">Over 4.5 Yards</div>
                  <div className="text-xs text-muted-foreground">10 coins</div>
                </Button>
              </div>
              
              <Button
                variant="default"
                className="w-full mt-3 gradient-primary"
                onClick={() => setShowCreateModal(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Custom Prop
              </Button>
            </div>

            {/* Open Props */}
            <div>
              <h3 className="font-semibold mb-3">Open Props ({openProps.length})</h3>
              <div className="space-y-3">
                {openProps.length > 0 ? (
                  openProps.map(prop => (
                    <PropCard key={prop.id} prop={prop} />
                  ))
                ) : (
                  <Card className="p-6 text-center">
                    <div className="text-muted-foreground">No open props yet</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      Create the first prediction!
                    </div>
                  </Card>
                )}
              </div>
            </div>

            {/* Recent Props */}
            {(lockedProps.length > 0 || settledProps.length > 0) && (
              <div>
                <h3 className="font-semibold mb-3">Recent Props</h3>
                <div className="space-y-3">
                  {[...lockedProps, ...settledProps].slice(0, 5).map(prop => (
                    <PropCard key={prop.id} prop={prop} />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="moments">
            <Card className="p-6 text-center">
              <div className="text-muted-foreground">Moment feed coming soon</div>
            </Card>
          </TabsContent>

          <TabsContent value="chat">
            <Card className="p-6 text-center">
              <div className="text-muted-foreground">Watch party chat coming soon</div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <CreatePropModal
        gameId={gameId || ''}
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </div>
  );
}
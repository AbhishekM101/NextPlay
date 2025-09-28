import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, X, Target, Users, TrendingUp, Clock, Trophy } from "lucide-react";
import { useUserStore } from "@/lib/store";
import { sportradarService } from "@/lib/sportradar";
import { getBetCategories, getSportConfig } from "@/lib/sport-data";
import type { Prop, BetCategory, MarketType, SportradarPlayer, Sport } from "@/types";

interface EnhancedCreatePropModalProps {
  gameId: string;
  homeTeam: string;
  awayTeam: string;
  sport: Sport;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateProp: (prop: Omit<Prop, 'id' | 'createdAt'>) => void;
}

// Sport-specific bet categories
const getBetCategoriesForSport = (sport: Sport) => {
  const baseCategories = [
    {
      id: 'team_score' as BetCategory,
      name: 'Team Score',
      description: 'Bet on team total points',
      icon: Trophy,
      marketTypes: ['HIGHER_LOWER', 'EXACT_SCORE'] as MarketType[],
    },
    {
      id: 'player_yards' as BetCategory,
      name: 'Player Yards',
      description: 'Bet on player rushing/receiving yards',
      icon: TrendingUp,
      marketTypes: ['HIGHER_LOWER'] as MarketType[],
    },
    {
      id: 'next_play_type' as BetCategory,
      name: 'Next Play Type',
      description: 'Predict the next play type',
      icon: Target,
      marketTypes: ['BINARY'] as MarketType[],
    },
    {
      id: 'next_play_yards' as BetCategory,
      name: 'Next Play Yards',
      description: 'Bet on yards gained on next play',
      icon: TrendingUp,
      marketTypes: ['HIGHER_LOWER'] as MarketType[],
    },
    {
      id: 'first_down' as BetCategory,
      name: 'First Down',
      description: 'Will the next play result in a first down?',
      icon: Target,
      marketTypes: ['BINARY'] as MarketType[],
    },
    {
      id: 'player_touchdowns' as BetCategory,
      name: 'Player Touchdowns',
      description: 'Bet on player touchdowns',
      icon: Trophy,
      marketTypes: ['HIGHER_LOWER', 'EXACT_SCORE'] as MarketType[],
    },
    {
      id: 'player_receptions' as BetCategory,
      name: 'Player Receptions',
      description: 'Bet on player receptions',
      icon: Users,
      marketTypes: ['HIGHER_LOWER'] as MarketType[],
    },
    {
      id: 'turnover' as BetCategory,
      name: 'Turnover',
      description: 'Will there be a turnover on the next play?',
      icon: Target,
      marketTypes: ['BINARY'] as MarketType[],
    },
  ];

  const basketballCategories = [
    {
      id: 'player_points' as BetCategory,
      name: 'Player Points',
      description: 'Bet on player total points',
      icon: Trophy,
      marketTypes: ['HIGHER_LOWER', 'EXACT_SCORE'] as MarketType[],
    },
    {
      id: 'player_assists' as BetCategory,
      name: 'Player Assists',
      description: 'Bet on player assists',
      icon: Users,
      marketTypes: ['HIGHER_LOWER'] as MarketType[],
    },
    {
      id: 'player_rebounds' as BetCategory,
      name: 'Player Rebounds',
      description: 'Bet on player rebounds',
      icon: TrendingUp,
      marketTypes: ['HIGHER_LOWER'] as MarketType[],
    },
    {
      id: 'next_shot_type' as BetCategory,
      name: 'Next Shot Type',
      description: 'Predict the next shot type',
      icon: Target,
      marketTypes: ['BINARY'] as MarketType[],
    },
    {
      id: 'next_shot_made' as BetCategory,
      name: 'Next Shot Made',
      description: 'Will the next shot be made?',
      icon: Target,
      marketTypes: ['BINARY'] as MarketType[],
    },
    {
      id: 'quarter_score' as BetCategory,
      name: 'Quarter Score',
      description: 'Bet on quarter total points',
      icon: Trophy,
      marketTypes: ['HIGHER_LOWER'] as MarketType[],
    },
  ];

  if (sport === 'NBA') {
    return basketballCategories;
  } else {
    return baseCategories;
  }
};

export function EnhancedCreatePropModal({ 
  gameId, 
  homeTeam, 
  awayTeam, 
  sport,
  open, 
  onOpenChange, 
  onCreateProp 
}: EnhancedCreatePropModalProps) {
  const { user } = useUserStore();
  const [selectedCategory, setSelectedCategory] = useState<BetCategory>('team_score');
  const [marketType, setMarketType] = useState<MarketType>('HIGHER_LOWER');
  const [descriptor, setDescriptor] = useState('');
  const [threshold, setThreshold] = useState<number>(0);
  const [stakePerJoin, setStakePerJoin] = useState(10);
  const [maxParticipants, setMaxParticipants] = useState(10);
  const [lockAt, setLockAt] = useState(5); // minutes
  const [selectedPlayer, setSelectedPlayer] = useState<string>('');
  const [selectedTeam, setSelectedTeam] = useState<'home' | 'away'>('home');
  const [players, setPlayers] = useState<SportradarPlayer[]>([]);
  const [isLoadingPlayers, setIsLoadingPlayers] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setSelectedCategory('team_score');
      setMarketType('HIGHER_LOWER');
      setDescriptor('');
      setThreshold(0);
      setStakePerJoin(10);
      setMaxParticipants(10);
      setLockAt(5);
      setSelectedPlayer('');
      setSelectedTeam('home');
    }
  }, [open]);

  // Load players when team is selected
  useEffect(() => {
    if (selectedCategory.includes('player') && selectedTeam) {
      loadPlayers();
    }
  }, [selectedCategory, selectedTeam]);

  const loadPlayers = async () => {
    setIsLoadingPlayers(true);
    try {
      const teamName = selectedTeam === 'home' ? homeTeam : awayTeam;
      const roster = await sportradarService.getTeamRoster(teamName);
      
      if (roster && roster.players) {
        setPlayers(roster.players);
      } else {
        console.warn(`No roster found for team: ${teamName}`);
        setPlayers([]);
      }
    } catch (error) {
      console.error('Failed to load players:', error);
      setPlayers([]);
    } finally {
      setIsLoadingPlayers(false);
    }
  };

  const getCategoryInfo = (category: BetCategory) => {
    return getBetCategoriesForSport(sport).find(cat => cat.id === category);
  };

  const generateDescriptor = () => {
    const categoryInfo = getCategoryInfo(selectedCategory);
    const teamName = selectedTeam === 'home' ? homeTeam : awayTeam;
    const playerName = selectedPlayer ? players.find(p => p.id === selectedPlayer)?.name : '';

    switch (selectedCategory) {
      case 'team_score':
        if (marketType === 'HIGHER_LOWER') {
          return `${teamName} total points over/under ${threshold}`;
        } else {
          return `${teamName} exact total points: ${threshold}`;
        }
      
      case 'player_yards':
        if (playerName) {
          return `${playerName} (${teamName}) ${marketType === 'HIGHER_LOWER' ? 'over/under' : 'exact'} ${threshold} yards`;
        }
        return `Player yards ${marketType === 'HIGHER_LOWER' ? 'over/under' : 'exact'} ${threshold}`;
      
      case 'next_play_type':
        return `Next play type: Pass or Run? (${teamName} possession)`;
      
      case 'next_play_yards':
        return `Next play yards over/under ${threshold} (${teamName} possession)`;
      
      case 'first_down':
        return `Next play: First down? (${teamName} possession)`;
      
      case 'player_touchdowns':
        if (playerName) {
          return `${playerName} (${teamName}) ${marketType === 'HIGHER_LOWER' ? 'over/under' : 'exact'} ${threshold} touchdowns`;
        }
        return `Player touchdowns ${marketType === 'HIGHER_LOWER' ? 'over/under' : 'exact'} ${threshold}`;
      
      case 'player_receptions':
        if (playerName) {
          return `${playerName} (${teamName}) ${marketType === 'HIGHER_LOWER' ? 'over/under' : 'exact'} ${threshold} receptions`;
        }
        return `Player receptions ${marketType === 'HIGHER_LOWER' ? 'over/under' : 'exact'} ${threshold}`;
      
      case 'turnover':
        return `Next play: Turnover? (${teamName} possession)`;
      
      default:
        return categoryInfo?.name || 'Custom bet';
    }
  };

  const generateSides = () => {
    switch (selectedCategory) {
      case 'team_score':
      case 'player_yards':
      case 'next_play_yards':
      case 'player_touchdowns':
      case 'player_receptions':
        if (marketType === 'HIGHER_LOWER') {
          return [
            { id: 'OVER', label: `Over ${threshold}`, totalStake: 0, participants: [], odds: 1.9 },
            { id: 'UNDER', label: `Under ${threshold}`, totalStake: 0, participants: [], odds: 1.9 }
          ];
        } else {
          return [
            { id: 'EXACT', label: `Exactly ${threshold}`, totalStake: 0, participants: [], odds: 3.0 }
          ];
        }
      
      case 'next_play_type':
        return [
          { id: 'PASS', label: 'Pass', totalStake: 0, participants: [], odds: 1.8 },
          { id: 'RUN', label: 'Run', totalStake: 0, participants: [], odds: 2.2 }
        ];
      
      case 'first_down':
        return [
          { id: 'YES', label: 'Yes', totalStake: 0, participants: [], odds: 2.5 },
          { id: 'NO', label: 'No', totalStake: 0, participants: [], odds: 1.5 }
        ];
      
      case 'turnover':
        return [
          { id: 'YES', label: 'Yes', totalStake: 0, participants: [], odds: 4.0 },
          { id: 'NO', label: 'No', totalStake: 0, participants: [], odds: 1.25 }
        ];
      
      default:
        return [
          { id: 'YES', label: 'Yes', totalStake: 0, participants: [], odds: 2.0 },
          { id: 'NO', label: 'No', totalStake: 0, participants: [], odds: 2.0 }
        ];
    }
  };

  const handleCreate = () => {
    if (!user) return;

    const selectedPlayerData = players.find(p => p.id === selectedPlayer);
    
    const prop: Omit<Prop, 'id' | 'createdAt'> = {
      gameId,
      sport,
      creatorId: user.id,
      marketType,
      betCategory: selectedCategory,
      descriptor: descriptor || generateDescriptor(),
      threshold: threshold || undefined,
      playerId: selectedPlayer || undefined,
      playerName: selectedPlayerData?.name,
      team: selectedCategory.includes('team') ? selectedTeam : undefined,
      sides: generateSides(),
      lockAt: Date.now() + (lockAt * 60 * 1000),
      status: 'open',
      resolutionScope: { plays: 1 },
      metadata: {
        quarter: undefined,
        period: undefined,
        timeRemaining: undefined,
        minYards: marketType === 'HIGHER_LOWER' ? threshold : undefined,
        maxYards: marketType === 'HIGHER_LOWER' ? threshold : undefined,
        exactValue: marketType === 'EXACT_SCORE' ? threshold : undefined,
        playerPosition: selectedPlayerData?.position,
        shotType: sport === 'NBA' ? '2pt' : undefined,
        shotDistance: sport === 'NBA' ? undefined : undefined,
      }
    };

    onCreateProp(prop);
    onOpenChange(false);
  };

  const categoryInfo = getCategoryInfo(selectedCategory);
  const BET_CATEGORIES = getBetCategoriesForSport(sport);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-black/90 backdrop-blur-sm border-white/20">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <Target className="w-6 h-6 text-blue-400" />
            Create Advanced Bet
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="category" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-black/40 border-white/20">
            <TabsTrigger value="category" className="text-white">Category</TabsTrigger>
            <TabsTrigger value="details" className="text-white">Details</TabsTrigger>
            <TabsTrigger value="settings" className="text-white">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="category" className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {BET_CATEGORIES.map((category) => {
                const Icon = category.icon;
                const isSelected = selectedCategory === category.id;
                
                return (
                  <Card
                    key={category.id}
                    className={`p-4 cursor-pointer transition-all hover:bg-white/10 ${
                      isSelected ? 'bg-blue-500/20 border-blue-500/50' : 'bg-black/30 border-white/10'
                    }`}
                    onClick={() => {
                      setSelectedCategory(category.id);
                      const firstMarketType = category.marketTypes[0];
                      if (firstMarketType) setMarketType(firstMarketType);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <Icon className="w-6 h-6 text-blue-400 mt-1" />
                      <div className="flex-1">
                        <h3 className="font-semibold text-white">{category.name}</h3>
                        <p className="text-sm text-gray-400">{category.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {category.marketTypes.map((type) => (
                            <Badge key={type} variant="secondary" className="text-xs">
                              {type.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="details" className="space-y-4">
            {categoryInfo && (
              <div className="flex items-center gap-3 p-4 bg-black/30 rounded-lg border border-white/10">
                <categoryInfo.icon className="w-6 h-6 text-blue-400" />
                <div>
                  <h3 className="font-semibold text-white">{categoryInfo.name}</h3>
                  <p className="text-sm text-gray-400">{categoryInfo.description}</p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {/* Market Type Selection */}
              <div>
                <Label className="text-white">Market Type</Label>
                <Select value={marketType} onValueChange={(value: MarketType) => setMarketType(value)}>
                  <SelectTrigger className="bg-black/40 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryInfo?.marketTypes.map((type) => (
                      <SelectItem key={type} value={type} className="text-white">
                        {type.replace('_', ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Team Selection for all bet types */}
              <div>
                <Label className="text-white">Team</Label>
                <Select value={selectedTeam} onValueChange={(value: 'home' | 'away') => setSelectedTeam(value)}>
                  <SelectTrigger className="bg-black/40 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home" className="text-white">{homeTeam}</SelectItem>
                    <SelectItem value="away" className="text-white">{awayTeam}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Player Selection for player bets */}
              {selectedCategory.includes('player') && (
                <div>
                  <Label className="text-white">Player</Label>
                  {isLoadingPlayers ? (
                    <div className="p-4 bg-black/40 rounded-lg text-center">
                      <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                      <p className="text-gray-400">Loading players...</p>
                    </div>
                  ) : (
                    <Select value={selectedPlayer} onValueChange={setSelectedPlayer}>
                      <SelectTrigger className="bg-black/40 border-white/20 text-white">
                        <SelectValue placeholder="Select a player" />
                      </SelectTrigger>
                      <SelectContent>
                        {players.map((player) => (
                          <SelectItem key={player.id} value={player.id} className="text-white">
                            #{player.jersey} {player.name} ({player.position})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              )}

              {/* Threshold for over/under and exact bets */}
              {(marketType === 'HIGHER_LOWER' || marketType === 'EXACT_SCORE') && (
                <div>
                  <Label className="text-white">
                    {marketType === 'HIGHER_LOWER' ? 'Over/Under Value' : 'Exact Value'}
                    {selectedCategory.includes('yards') && ' (yards)'}
                    {selectedCategory.includes('touchdowns') && ' (touchdowns)'}
                    {selectedCategory.includes('receptions') && ' (receptions)'}
                    {selectedCategory.includes('score') && ' (points)'}
                  </Label>
                  <Input
                    type="number"
                    step={selectedCategory.includes('yards') ? '0.5' : '1'}
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="bg-black/40 border-white/20 text-white"
                    placeholder={
                      selectedCategory.includes('yards') ? 'e.g., 4.5' :
                      selectedCategory.includes('touchdowns') ? 'e.g., 2' :
                      selectedCategory.includes('receptions') ? 'e.g., 5' :
                      selectedCategory.includes('score') ? 'e.g., 24' :
                      marketType === 'HIGHER_LOWER' ? 'e.g., 25.5' : 'e.g., 25'
                    }
                  />
                </div>
              )}

              {/* Custom Descriptor */}
              <div>
                <Label className="text-white">Custom Description (Optional)</Label>
                <Input
                  value={descriptor}
                  onChange={(e) => setDescriptor(e.target.value)}
                  className="bg-black/40 border-white/20 text-white"
                  placeholder={generateDescriptor()}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label className="text-white">Stake Per Join (PlayCoins)</Label>
                <Input
                  type="number"
                  value={stakePerJoin}
                  onChange={(e) => setStakePerJoin(Number(e.target.value))}
                  className="bg-black/40 border-white/20 text-white"
                  min="1"
                />
              </div>

              <div>
                <Label className="text-white">Max Participants</Label>
                <Input
                  type="number"
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(Number(e.target.value))}
                  className="bg-black/40 border-white/20 text-white"
                  min="2"
                  max="50"
                />
              </div>

              <div>
                <Label className="text-white">Lock In (minutes)</Label>
                <Input
                  type="number"
                  value={lockAt}
                  onChange={(e) => setLockAt(Number(e.target.value))}
                  className="bg-black/40 border-white/20 text-white"
                  min="1"
                  max="60"
                />
              </div>
            </div>

            {/* Preview */}
            <Card className="p-4 bg-black/30 border-white/10">
              <h3 className="font-semibold text-white mb-2">Bet Preview</h3>
              <p className="text-gray-300 mb-2">{generateDescriptor()}</p>
              <div className="flex flex-wrap gap-2">
                {generateSides().map((side) => (
                  <Badge key={side.id} variant="outline" className="text-white border-white/30">
                    {side.label} ({side.odds}x)
                  </Badge>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex gap-3 pt-4">
          <Button
            onClick={handleCreate}
            className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
            disabled={!user || (selectedCategory.includes('player') && !selectedPlayer)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Bet
          </Button>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-white/20 text-white hover:bg-white/10"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

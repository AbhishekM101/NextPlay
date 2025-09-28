export type User = {
  id: string;
  name: string;
  avatarUrl?: string;
  playCoins: number;
  favoriteTeams?: string[];
  stats: {
    createdProps: number;
    joinedProps: number;
    wins: number;
    losses: number;
    roi: number;
    hitRate: number;
  };
};

export type Sport = 'NFL' | 'NBA' | 'NCAAF';

export type Game = {
  id: string;
  sport: Sport;
  league: string;
  homeTeam: string;
  awayTeam: string;
  status: 'live' | 'upcoming' | 'final';
  startTime: string;
  score?: { home: number; away: number };
  quarter?: number;
  clock?: string;
  possession?: 'home' | 'away';
  down?: number;
  distance?: number;
  yardLine?: number;
  // Sport-specific fields
  period?: number; // For NBA (quarters), NCAAF (quarters)
  timeouts?: { home: number; away: number };
  fouls?: { home: number; away: number }; // For NBA
};

// Sportradar specific types
export type SportradarGame = {
  id: string;
  status: 'scheduled' | 'inprogress' | 'closed' | 'postponed' | 'cancelled';
  scheduled: string;
  home: {
    id: string;
    name: string;
    alias: string;
    sr_id: string;
  };
  away: {
    id: string;
    name: string;
    alias: string;
    sr_id: string;
  };
  scoring?: {
    home_points: number;
    away_points: number;
  };
  clock?: string;
  quarter?: number;
};

export type SportradarPlayer = {
  id: string;
  name: string;
  jersey: string;
  position: string;
  height: string;
  weight: string;
  age: number;
  birth_date: string;
  birth_place: string;
  college: string;
  experience: number;
  salary: number;
  sr_id: string;
};

export type SportradarTeam = {
  id: string;
  name: string;
  alias: string;
  market: string;
  sr_id: string;
  players: SportradarPlayer[];
};

export type LiveEvent = {
  gameId: string;
  ts: number;
  play: {
    quarter: number;
    clock: string;
    down?: number;
    distance?: number;
    yardLine?: number;
    possession?: 'home' | 'away';
    type: 'run' | 'pass' | 'punt' | 'kick' | 'penalty' | 'timeout';
    yardsGained?: number;
    targetedPlayer?: string;
  };
};

export type MarketType = 'BINARY' | 'HIGHER_LOWER' | 'EXACT_SCORE' | 'PLAYER_STATS' | 'NEXT_PLAY' | 'TEAM_TOTAL';

export type BetCategory = 
  // Football (NFL/NCAAF)
  | 'team_score' 
  | 'player_yards' 
  | 'player_touchdowns' 
  | 'next_play_type' 
  | 'next_play_yards' 
  | 'first_down' 
  | 'turnover' 
  | 'field_goal' 
  | 'safety' 
  | 'team_total_points' 
  | 'player_receptions' 
  | 'player_passing_yards' 
  | 'player_rushing_yards' 
  | 'player_receiving_yards'
  // Basketball (NBA)
  | 'player_points'
  | 'player_assists'
  | 'player_rebounds'
  | 'player_steals'
  | 'player_blocks'
  | 'team_total_points_basketball'
  | 'next_shot_type'
  | 'next_shot_made'
  | 'quarter_score'
  | 'player_three_pointers'
  | 'player_free_throws';

export type PropSide = {
  id: string;
  label: string;
  totalStake: number;
  participants: { userId: string; stake: number }[];
  odds?: number; // For different payout odds
};

export type Prop = {
  id: string;
  gameId: string;
  creatorId: string;
  sport: Sport; // Add sport to prop
  marketType: MarketType;
  betCategory: BetCategory;
  descriptor: string;
  threshold?: number;
  playerId?: string; // For player-specific bets
  playerName?: string; // Display name for player
  team?: 'home' | 'away'; // For team-specific bets
  sides: PropSide[];
  lockAt: number;
  status: 'open' | 'locked' | 'settled' | 'void';
  resolutionScope: { plays: number };
  resolvedByEventIds?: string[];
  winningSideId?: string;
  createdAt: number;
  // Additional metadata for different bet types
  metadata?: {
    quarter?: number; // Specific quarter for the bet
    period?: number; // For NBA periods
    timeRemaining?: string; // Time constraint
    minYards?: number; // Minimum yards for over/under
    maxYards?: number; // Maximum yards for over/under
    exactValue?: number; // For exact score bets
    playerPosition?: string; // Player position filter
    shotType?: '2pt' | '3pt' | 'free_throw'; // For basketball
    shotDistance?: number; // For basketball
  };
};

export type Moment =
  | { kind: 'HIGHLIGHT'; gameId: string; text: string; ts: number }
  | { kind: 'PROP_CREATED'; propId: string; ts: number }
  | { kind: 'PROP_LOCKED'; propId: string; ts: number }
  | { kind: 'PROP_SETTLED'; propId: string; ts: number; winningSideId: string }
  | { kind: 'CHAT'; gameId: string; userId: string; message: string; ts: number }
  | { kind: 'POLL'; gameId: string; question: string; options: string[]; ts: number };
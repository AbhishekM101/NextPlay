// Sport-specific data and configurations
import type { Sport, Game, BetCategory } from '@/types';

export interface SportConfig {
  name: string;
  fullName: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  betCategories: BetCategory[];
  gameFields: string[];
  playerPositions: string[];
  sampleTeams: string[];
}

export const SPORT_CONFIGS: Record<Sport, SportConfig> = {
  NFL: {
    name: 'NFL',
    fullName: 'National Football League',
    icon: '🏈',
    color: 'from-orange-500 to-red-500',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    betCategories: [
      'team_score',
      'player_yards',
      'player_touchdowns',
      'next_play_type',
      'next_play_yards',
      'first_down',
      'turnover',
      'field_goal',
      'safety',
      'team_total_points',
      'player_receptions',
      'player_passing_yards',
      'player_rushing_yards',
      'player_receiving_yards'
    ],
    gameFields: ['quarter', 'clock', 'down', 'distance', 'yardLine', 'possession'],
    playerPositions: ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'CB', 'S', 'K', 'P'],
    sampleTeams: [
      'Kansas City Chiefs', 'Buffalo Bills', 'San Francisco 49ers', 'Dallas Cowboys',
      'Philadelphia Eagles', 'Miami Dolphins', 'New England Patriots', 'Green Bay Packers',
      'Los Angeles Rams', 'Tampa Bay Buccaneers', 'Denver Broncos', 'Las Vegas Raiders'
    ]
  },
  NBA: {
    name: 'NBA',
    fullName: 'National Basketball Association',
    icon: '🏀',
    color: 'from-blue-500 to-purple-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    betCategories: [
      'player_points',
      'player_assists',
      'player_rebounds',
      'player_steals',
      'player_blocks',
      'team_total_points_basketball',
      'next_shot_type',
      'next_shot_made',
      'quarter_score',
      'player_three_pointers',
      'player_free_throws'
    ],
    gameFields: ['period', 'clock', 'possession', 'timeouts', 'fouls'],
    playerPositions: ['PG', 'SG', 'SF', 'PF', 'C'],
    sampleTeams: [
      'Los Angeles Lakers', 'Boston Celtics', 'Golden State Warriors', 'Miami Heat',
      'Denver Nuggets', 'Phoenix Suns', 'Milwaukee Bucks', 'Philadelphia 76ers',
      'Dallas Mavericks', 'Brooklyn Nets', 'Chicago Bulls', 'New York Knicks'
    ]
  },
  NCAAF: {
    name: 'College Football',
    fullName: 'NCAA Football',
    icon: '🏈',
    color: 'from-green-500 to-teal-500',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    betCategories: [
      'team_score',
      'player_yards',
      'player_touchdowns',
      'next_play_type',
      'next_play_yards',
      'first_down',
      'turnover',
      'field_goal',
      'safety',
      'team_total_points',
      'player_receptions',
      'player_passing_yards',
      'player_rushing_yards',
      'player_receiving_yards'
    ],
    gameFields: ['quarter', 'clock', 'down', 'distance', 'yardLine', 'possession'],
    playerPositions: ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'CB', 'S', 'K', 'P'],
    sampleTeams: [
      'Alabama Crimson Tide', 'Georgia Bulldogs', 'Ohio State Buckeyes', 'Michigan Wolverines',
      'Clemson Tigers', 'LSU Tigers', 'Oklahoma Sooners', 'Texas Longhorns',
      'USC Trojans', 'Notre Dame Fighting Irish', 'Florida Gators', 'Auburn Tigers'
    ]
  }
};

// Sample games for each sport
export const SAMPLE_GAMES: Record<Sport, Game[]> = {
  NFL: [
    {
      id: 'nfl_1',
      sport: 'NFL',
      league: 'NFL',
      homeTeam: 'Kansas City Chiefs',
      awayTeam: 'Buffalo Bills',
      status: 'live',
      startTime: new Date().toISOString(),
      score: { home: 24, away: 21 },
      quarter: 4,
      clock: '02:15',
      possession: 'home',
      down: 2,
      distance: 7,
      yardLine: 35,
    },
    {
      id: 'nfl_2',
      sport: 'NFL',
      league: 'NFL',
      homeTeam: 'San Francisco 49ers',
      awayTeam: 'Dallas Cowboys',
      status: 'upcoming',
      startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      score: { home: 0, away: 0 },
    },
    {
      id: 'nfl_3',
      sport: 'NFL',
      league: 'NFL',
      homeTeam: 'Philadelphia Eagles',
      awayTeam: 'Miami Dolphins',
      status: 'live',
      startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      score: { home: 14, away: 17 },
      quarter: 2,
      clock: '08:42',
      possession: 'away',
      down: 1,
      distance: 10,
      yardLine: 25,
    },
  ],
  NBA: [
    {
      id: 'nba_1',
      sport: 'NBA',
      league: 'NBA',
      homeTeam: 'Los Angeles Lakers',
      awayTeam: 'Boston Celtics',
      status: 'live',
      startTime: new Date().toISOString(),
      score: { home: 98, away: 102 },
      period: 4,
      clock: '05:30',
      possession: 'away',
      timeouts: { home: 4, away: 3 },
      fouls: { home: 18, away: 16 },
    },
    {
      id: 'nba_2',
      sport: 'NBA',
      league: 'NBA',
      homeTeam: 'Golden State Warriors',
      awayTeam: 'Miami Heat',
      status: 'upcoming',
      startTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
      score: { home: 0, away: 0 },
    },
    {
      id: 'nba_3',
      sport: 'NBA',
      league: 'NBA',
      homeTeam: 'Denver Nuggets',
      awayTeam: 'Phoenix Suns',
      status: 'live',
      startTime: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      score: { home: 85, away: 78 },
      period: 3,
      clock: '02:15',
      possession: 'home',
      timeouts: { home: 5, away: 4 },
      fouls: { home: 12, away: 15 },
    },
  ],
  NCAAF: [
    {
      id: 'ncaaf_1',
      sport: 'NCAAF',
      league: 'SEC',
      homeTeam: 'Alabama Crimson Tide',
      awayTeam: 'Georgia Bulldogs',
      status: 'live',
      startTime: new Date().toISOString(),
      score: { home: 21, away: 17 },
      quarter: 3,
      clock: '12:45',
      possession: 'home',
      down: 1,
      distance: 10,
      yardLine: 45,
    },
    {
      id: 'ncaaf_2',
      sport: 'NCAAF',
      league: 'Big Ten',
      homeTeam: 'Ohio State Buckeyes',
      awayTeam: 'Michigan Wolverines',
      status: 'upcoming',
      startTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      score: { home: 0, away: 0 },
    },
    {
      id: 'ncaaf_3',
      sport: 'NCAAF',
      league: 'ACC',
      homeTeam: 'Clemson Tigers',
      awayTeam: 'Florida State Seminoles',
      status: 'live',
      startTime: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      score: { home: 14, away: 10 },
      quarter: 2,
      clock: '06:30',
      possession: 'away',
      down: 2,
      distance: 8,
      yardLine: 32,
    },
  ]
};

// Get sport configuration
export function getSportConfig(sport: Sport): SportConfig {
  return SPORT_CONFIGS[sport];
}

// Get sample games for a sport
export function getSampleGames(sport: Sport): Game[] {
  return SAMPLE_GAMES[sport];
}

// Get bet categories for a sport
export function getBetCategories(sport: Sport): BetCategory[] {
  return SPORT_CONFIGS[sport].betCategories;
}

// Check if a bet category is valid for a sport
export function isValidBetCategory(sport: Sport, category: BetCategory): boolean {
  return SPORT_CONFIGS[sport].betCategories.includes(category);
}

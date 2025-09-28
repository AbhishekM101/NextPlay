// Sportradar NFL API Service
// Note: You'll need to get a free API key from https://developer.sportradar.com/

const SPORTRADAR_API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your actual API key
const BASE_URL = 'https://api.sportradar.us/nfl/official';

export interface SportradarGame {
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
}

export interface SportradarPlayer {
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
}

export interface SportradarTeam {
  id: string;
  name: string;
  alias: string;
  market: string;
  sr_id: string;
  players: SportradarPlayer[];
}

class SportradarService {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string = SPORTRADAR_API_KEY) {
    this.apiKey = apiKey;
    this.baseUrl = BASE_URL;
  }

  private async makeRequest(endpoint: string): Promise<any> {
    const url = `${this.baseUrl}${endpoint}?api_key=${this.apiKey}`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Sportradar API request failed:', error);
      throw error;
    }
  }

  // Get current season schedule
  async getCurrentSeasonSchedule(): Promise<SportradarGame[]> {
    try {
      const data = await this.makeRequest('/v7/en/games/2024/REG/schedule.json');
      return data.week?.games || [];
    } catch (error) {
      console.error('Failed to fetch season schedule:', error);
      return [];
    }
  }

  // Get today's games
  async getTodaysGames(): Promise<SportradarGame[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const data = await this.makeRequest(`/v7/en/games/${today}/schedule.json`);
      return data.games || [];
    } catch (error) {
      console.error('Failed to fetch today\'s games:', error);
      return [];
    }
  }

  // Get team roster by team name (with fallback to mock data)
  async getTeamRoster(teamName: string): Promise<SportradarTeam | null> {
    // Enhanced mock data with realistic NFL players
    const enhancedRosters: SportradarTeam[] = [
      {
        id: 'sr_team_kc',
        name: 'Kansas City Chiefs',
        alias: 'KC',
        market: 'Kansas City',
        sr_id: 'sr:team:123',
        players: [
          { id: 'sr_player_mahomes', name: 'Patrick Mahomes', jersey: '15', position: 'QB', height: "6'3\"", weight: '230', age: 28, birth_date: '1995-09-17', birth_place: 'Tyler, TX', college: 'Texas Tech', experience: 7, salary: 450000000, sr_id: 'sr:player:mahomes' },
          { id: 'sr_player_kelce', name: 'Travis Kelce', jersey: '87', position: 'TE', height: "6'5\"", weight: '260', age: 34, birth_date: '1989-10-05', birth_place: 'Westlake, OH', college: 'Cincinnati', experience: 11, salary: 57000000, sr_id: 'sr:player:kelce' },
          { id: 'sr_player_hill', name: 'Tyreek Hill', jersey: '10', position: 'WR', height: "5'10\"", weight: '185', age: 29, birth_date: '1994-03-01', birth_place: 'Pearson, GA', college: 'West Alabama', experience: 8, salary: 72000000, sr_id: 'sr:player:hill' },
          { id: 'sr_player_jones', name: 'Chris Jones', jersey: '95', position: 'DT', height: "6'6\"", weight: '310', age: 29, birth_date: '1994-07-03', birth_place: 'Houston, MS', college: 'Mississippi State', experience: 8, salary: 80000000, sr_id: 'sr:player:jones' },
        ],
      },
      {
        id: 'sr_team_buf',
        name: 'Buffalo Bills',
        alias: 'BUF',
        market: 'Buffalo',
        sr_id: 'sr:team:456',
        players: [
          { id: 'sr_player_allen', name: 'Josh Allen', jersey: '17', position: 'QB', height: "6'5\"", weight: '237', age: 27, birth_date: '1996-05-21', birth_place: 'Firebaugh, CA', college: 'Wyoming', experience: 6, salary: 258000000, sr_id: 'sr:player:allen' },
          { id: 'sr_player_diggs', name: 'Stefon Diggs', jersey: '14', position: 'WR', height: "6'0\"", weight: '191', age: 30, birth_date: '1993-11-29', birth_place: 'Gaithersburg, MD', college: 'Maryland', experience: 9, salary: 72000000, sr_id: 'sr:player:diggs' },
          { id: 'sr_player_davis', name: 'Gabe Davis', jersey: '13', position: 'WR', height: "6'2\"", weight: '210', age: 25, birth_date: '1999-04-01', birth_place: 'Sanford, FL', college: 'UCF', experience: 4, salary: 4000000, sr_id: 'sr:player:davis' },
          { id: 'sr_player_miller', name: 'Von Miller', jersey: '40', position: 'LB', height: "6'3\"", weight: '250', age: 34, birth_date: '1989-03-26', birth_place: 'DeSoto, TX', college: 'Texas A&M', experience: 12, salary: 120000000, sr_id: 'sr:player:miller' },
        ],
      },
      {
        id: 'sr_team_sf',
        name: 'San Francisco 49ers',
        alias: 'SF',
        market: 'San Francisco',
        sr_id: 'sr:team:789',
        players: [
          { id: 'sr_player_purdy', name: 'Brock Purdy', jersey: '13', position: 'QB', height: "6'1\"", weight: '220', age: 24, birth_date: '1999-12-27', birth_place: 'Queen Creek, AZ', college: 'Iowa State', experience: 2, salary: 870000, sr_id: 'sr:player:purdy' },
          { id: 'sr_player_mccaffrey', name: 'Christian McCaffrey', jersey: '23', position: 'RB', height: "5'11\"", weight: '205', age: 28, birth_date: '1996-06-07', birth_place: 'Castle Rock, CO', college: 'Stanford', experience: 7, salary: 16000000, sr_id: 'sr:player:mccaffrey' },
          { id: 'sr_player_kittle', name: 'George Kittle', jersey: '85', position: 'TE', height: "6'4\"", weight: '250', age: 30, birth_date: '1993-10-09', birth_place: 'Madison, WI', college: 'Iowa', experience: 7, salary: 75000000, sr_id: 'sr:player:kittle' },
          { id: 'sr_player_bosa', name: 'Nick Bosa', jersey: '97', position: 'DE', height: "6'4\"", weight: '266', age: 26, birth_date: '1997-10-20', birth_place: 'Fort Lauderdale, FL', college: 'Ohio State', experience: 5, salary: 34000000, sr_id: 'sr:player:bosa' },
        ],
      },
      {
        id: 'sr_team_dal',
        name: 'Dallas Cowboys',
        alias: 'DAL',
        market: 'Dallas',
        sr_id: 'sr:team:101',
        players: [
          { id: 'sr_player_prescott', name: 'Dak Prescott', jersey: '4', position: 'QB', height: "6'2\"", weight: '238', age: 30, birth_date: '1993-07-29', birth_place: 'Sulphur, LA', college: 'Mississippi State', experience: 8, salary: 40000000, sr_id: 'sr:player:prescott' },
          { id: 'sr_player_lamb', name: 'CeeDee Lamb', jersey: '88', position: 'WR', height: "6'2\"", weight: '200', age: 25, birth_date: '1999-04-08', birth_place: 'Opelousas, LA', college: 'Oklahoma', experience: 4, salary: 14000000, sr_id: 'sr:player:lamb' },
          { id: 'sr_player_parsons', name: 'Micah Parsons', jersey: '11', position: 'LB', height: "6'3\"", weight: '245', age: 25, birth_date: '1999-05-26', birth_place: 'Harrisburg, PA', college: 'Penn State', experience: 3, salary: 3000000, sr_id: 'sr:player:parsons' },
          { id: 'sr_player_elliott', name: 'Ezekiel Elliott', jersey: '21', position: 'RB', height: "6'0\"", weight: '225', age: 28, birth_date: '1995-07-22', birth_place: 'Alton, IL', college: 'Ohio State', experience: 8, salary: 90000000, sr_id: 'sr:player:elliott' },
        ],
      },
    ];
    
    // Find team by name or alias
    const team = enhancedRosters.find(t => 
      t.name.toLowerCase().includes(teamName.toLowerCase()) || 
      t.alias.toLowerCase() === teamName.toLowerCase() ||
      teamName.toLowerCase().includes(t.name.toLowerCase())
    );
    
    if (team) {
      return team;
    }
    
    // Try to use real API if team not found in mock data
    try {
      const data = await this.makeRequest(`/v7/en/teams/${teamName}/profile.json`);
      return data;
    } catch (error) {
      console.error(`Failed to fetch team roster for ${teamName}:`, error);
      return null;
    }
  }

  // Get player profile
  async getPlayerProfile(playerId: string): Promise<SportradarPlayer | null> {
    try {
      const data = await this.makeRequest(`/v7/en/players/${playerId}/profile.json`);
      return data;
    } catch (error) {
      console.error(`Failed to fetch player profile for ${playerId}:`, error);
      return null;
    }
  }

  // Get game statistics
  async getGameStatistics(gameId: string): Promise<any> {
    try {
      const data = await this.makeRequest(`/v7/en/games/${gameId}/statistics.json`);
      return data;
    } catch (error) {
      console.error(`Failed to fetch game statistics for ${gameId}:`, error);
      return null;
    }
  }

  // Get league hierarchy (teams)
  async getLeagueHierarchy(): Promise<any> {
    try {
      const data = await this.makeRequest('/v7/en/league/hierarchy.json');
      return data;
    } catch (error) {
      console.error('Failed to fetch league hierarchy:', error);
      return null;
    }
  }

  // Convert Sportradar game to our Game format
  convertToGame(sportradarGame: SportradarGame): any {
    const statusMap = {
      'scheduled': 'upcoming',
      'inprogress': 'live',
      'closed': 'final',
      'postponed': 'upcoming',
      'cancelled': 'final'
    };

    return {
      id: sportradarGame.id,
      league: 'NFL',
      homeTeam: sportradarGame.home.name,
      awayTeam: sportradarGame.away.name,
      status: statusMap[sportradarGame.status] || 'upcoming',
      startTime: new Date(sportradarGame.scheduled).toISOString(),
      score: sportradarGame.scoring ? {
        home: sportradarGame.scoring.home_points,
        away: sportradarGame.scoring.away_points
      } : { home: 0, away: 0 },
      quarter: sportradarGame.quarter || null,
      clock: sportradarGame.clock || null,
      possession: null, // Not available in basic game data
      down: null,
      distance: null,
      yardLine: null,
    };
  }

  // Get live games (games in progress)
  async getLiveGames(): Promise<any[]> {
    try {
      const games = await this.getTodaysGames();
      return games
        .filter(game => game.status === 'inprogress')
        .map(game => this.convertToGame(game));
    } catch (error) {
      console.error('Failed to fetch live games:', error);
      return [];
    }
  }

  // Get upcoming games
  async getUpcomingGames(): Promise<any[]> {
    try {
      const games = await this.getTodaysGames();
      return games
        .filter(game => game.status === 'scheduled')
        .map(game => this.convertToGame(game));
    } catch (error) {
      console.error('Failed to fetch upcoming games:', error);
      return [];
    }
  }

  // Get recent completed games
  async getRecentGames(): Promise<any[]> {
    try {
      const games = await this.getTodaysGames();
      return games
        .filter(game => game.status === 'closed')
        .map(game => this.convertToGame(game));
    } catch (error) {
      console.error('Failed to fetch recent games:', error);
      return [];
    }
  }
}

// Create singleton instance
export const sportradarService = new SportradarService();

// Demo data fallback when API is not available
export const DEMO_NFL_GAMES = [
  {
    id: 'demo_1',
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
    id: 'demo_2',
    league: 'NFL',
    homeTeam: 'San Francisco 49ers',
    awayTeam: 'Dallas Cowboys',
    status: 'upcoming',
    startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    score: { home: 0, away: 0 },
    quarter: null,
    clock: null,
    possession: null,
    down: null,
    distance: null,
    yardLine: null,
  },
  {
    id: 'demo_3',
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
];

export default sportradarService;

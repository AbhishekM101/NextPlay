import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sportradarService } from "@/lib/sportradar";
import type { SportradarPlayer, SportradarTeam } from "@/types";
import { Search, Users, Shirt } from "lucide-react";

interface PlayerRosterProps {
  gameId: string;
  homeTeam: string;
  awayTeam: string;
}

export function PlayerRoster({ gameId, homeTeam, awayTeam }: PlayerRosterProps) {
  const [teams, setTeams] = useState<SportradarTeam[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<string>('');
  const [players, setPlayers] = useState<SportradarPlayer[]>([]);
  const [filteredPlayers, setFilteredPlayers] = useState<SportradarPlayer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [positionFilter, setPositionFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadTeamData();
  }, [homeTeam, awayTeam]);

  useEffect(() => {
    filterPlayers();
  }, [players, searchTerm, positionFilter]);

  const loadTeamData = async () => {
    setIsLoading(true);
    try {
      // For demo purposes, we'll create mock team data
      // In a real implementation, you'd fetch team IDs and rosters from Sportradar
      const mockTeams: SportradarTeam[] = [
        {
          id: 'home_team',
          name: homeTeam,
          alias: homeTeam.split(' ').pop() || homeTeam,
          market: homeTeam.split(' ')[0] || homeTeam,
          sr_id: 'home_team_sr',
          players: generateMockPlayers(homeTeam, 25)
        },
        {
          id: 'away_team',
          name: awayTeam,
          alias: awayTeam.split(' ').pop() || awayTeam,
          market: awayTeam.split(' ')[0] || awayTeam,
          sr_id: 'away_team_sr',
          players: generateMockPlayers(awayTeam, 25)
        }
      ];
      
      setTeams(mockTeams);
      if (mockTeams.length > 0) {
        setSelectedTeam(mockTeams[0].id);
        setPlayers(mockTeams[0].players);
      }
    } catch (error) {
      console.error('Failed to load team data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateMockPlayers = (teamName: string, count: number): SportradarPlayer[] => {
    const positions = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'CB', 'S', 'K', 'P'];
    const firstNames = ['John', 'Mike', 'David', 'Chris', 'James', 'Robert', 'William', 'Richard', 'Thomas', 'Mark'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
    
    return Array.from({ length: count }, (_, i) => ({
      id: `${teamName.toLowerCase().replace(/\s+/g, '_')}_player_${i}`,
      name: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
      jersey: String(Math.floor(Math.random() * 99) + 1),
      position: positions[Math.floor(Math.random() * positions.length)],
      height: `${Math.floor(Math.random() * 6) + 5}'${Math.floor(Math.random() * 12)}"`,
      weight: String(Math.floor(Math.random() * 100) + 180),
      age: Math.floor(Math.random() * 10) + 22,
      birth_date: '1990-01-01',
      birth_place: 'USA',
      college: 'University of Football',
      experience: Math.floor(Math.random() * 8) + 1,
      salary: Math.floor(Math.random() * 10000000) + 500000,
      sr_id: `player_${i}_sr`
    }));
  };

  const filterPlayers = () => {
    let filtered = players;

    if (searchTerm) {
      filtered = filtered.filter(player =>
        player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        player.jersey.includes(searchTerm) ||
        player.position.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (positionFilter) {
      filtered = filtered.filter(player => player.position === positionFilter);
    }

    setFilteredPlayers(filtered);
  };

  const handleTeamChange = (teamId: string) => {
    setSelectedTeam(teamId);
    const team = teams.find(t => t.id === teamId);
    if (team) {
      setPlayers(team.players);
    }
  };

  const getPositionColor = (position: string) => {
    const colors: { [key: string]: string } = {
      'QB': 'bg-blue-500/20 text-blue-400',
      'RB': 'bg-green-500/20 text-green-400',
      'WR': 'bg-yellow-500/20 text-yellow-400',
      'TE': 'bg-purple-500/20 text-purple-400',
      'OL': 'bg-red-500/20 text-red-400',
      'DL': 'bg-orange-500/20 text-orange-400',
      'LB': 'bg-pink-500/20 text-pink-400',
      'CB': 'bg-indigo-500/20 text-indigo-400',
      'S': 'bg-cyan-500/20 text-cyan-400',
      'K': 'bg-gray-500/20 text-gray-400',
      'P': 'bg-gray-500/20 text-gray-400',
    };
    return colors[position] || 'bg-gray-500/20 text-gray-400';
  };

  if (isLoading) {
    return (
      <Card className="p-6 bg-black/30 backdrop-blur-sm border-white/10">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Loading roster...</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-black/30 backdrop-blur-sm border-white/10">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-6 h-6 text-blue-400" />
        <h3 className="text-xl font-bold text-white">Player Roster</h3>
      </div>

      {/* Team Selection */}
      <div className="mb-6">
        <Select value={selectedTeam} onValueChange={handleTeamChange}>
          <SelectTrigger className="bg-black/40 border-white/20 text-white">
            <SelectValue placeholder="Select a team" />
          </SelectTrigger>
          <SelectContent>
            {teams.map(team => (
              <SelectItem key={team.id} value={team.id} className="text-white">
                {team.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search players..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-black/40 border-white/20 text-white placeholder-gray-400"
            />
          </div>
        </div>
        <div className="md:w-48">
          <Select value={positionFilter} onValueChange={setPositionFilter}>
            <SelectTrigger className="bg-black/40 border-white/20 text-white">
              <SelectValue placeholder="All positions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All positions</SelectItem>
              <SelectItem value="QB">Quarterback</SelectItem>
              <SelectItem value="RB">Running Back</SelectItem>
              <SelectItem value="WR">Wide Receiver</SelectItem>
              <SelectItem value="TE">Tight End</SelectItem>
              <SelectItem value="OL">Offensive Line</SelectItem>
              <SelectItem value="DL">Defensive Line</SelectItem>
              <SelectItem value="LB">Linebacker</SelectItem>
              <SelectItem value="CB">Cornerback</SelectItem>
              <SelectItem value="S">Safety</SelectItem>
              <SelectItem value="K">Kicker</SelectItem>
              <SelectItem value="P">Punter</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Players List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredPlayers.map(player => (
          <div
            key={player.id}
            className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-white/10 hover:bg-black/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full border border-white/20">
                <Shirt className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-medium text-white">{player.name}</div>
                <div className="text-sm text-gray-400">
                  #{player.jersey} • {player.position} • {player.height} • {player.weight} lbs
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getPositionColor(player.position)}>
                {player.position}
              </Badge>
              <div className="text-sm text-gray-400">
                {player.experience} yrs
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPlayers.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-400">No players found matching your criteria.</p>
        </div>
      )}
    </Card>
  );
}

// Enhanced resolution logic for different bet types
import type { Prop, LiveEvent, BetCategory } from '@/types';

export interface ResolutionResult {
  winningSideId: string | null;
  reason: string;
  confidence: number; // 0-1, how confident we are in this resolution
}

export class EnhancedPropResolver {
  
  /**
   * Resolve a prop based on live game events
   */
  static resolveProp(prop: Prop, events: LiveEvent[]): ResolutionResult {
    switch (prop.betCategory) {
      case 'team_score':
        return this.resolveTeamScore(prop, events);
      
      case 'player_yards':
      case 'player_rushing_yards':
      case 'player_receiving_yards':
        return this.resolvePlayerYards(prop, events);
      
      case 'next_play_type':
        return this.resolveNextPlayType(prop, events);
      
      case 'next_play_yards':
        return this.resolveNextPlayYards(prop, events);
      
      case 'first_down':
        return this.resolveFirstDown(prop, events);
      
      case 'player_touchdowns':
        return this.resolvePlayerTouchdowns(prop, events);
      
      case 'player_receptions':
        return this.resolvePlayerReceptions(prop, events);
      
      case 'turnover':
        return this.resolveTurnover(prop, events);
      
      default:
        return {
          winningSideId: null,
          reason: 'Unknown bet category',
          confidence: 0
        };
    }
  }

  /**
   * Resolve team score bets
   */
  private static resolveTeamScore(prop: Prop, events: LiveEvent[]): ResolutionResult {
    // Get the latest score for the specified team
    const teamEvents = events.filter(event => 
      event.play && 
      (event.play.type === 'touchdown' || event.play.type === 'field_goal' || event.play.type === 'safety')
    );

    if (teamEvents.length === 0) {
      return {
        winningSideId: null,
        reason: 'No scoring events found',
        confidence: 0
      };
    }

    // Calculate total points for the team
    let totalPoints = 0;
    for (const event of teamEvents) {
      if (event.play) {
        switch (event.play.type) {
          case 'touchdown':
            totalPoints += 6;
            break;
          case 'field_goal':
            totalPoints += 3;
            break;
          case 'safety':
            totalPoints += 2;
            break;
        }
      }
    }

    if (prop.marketType === 'HIGHER_LOWER') {
      const threshold = prop.threshold || 0;
      if (totalPoints > threshold) {
        return {
          winningSideId: 'OVER',
          reason: `Team scored ${totalPoints} points (over ${threshold})`,
          confidence: 1.0
        };
      } else if (totalPoints < threshold) {
        return {
          winningSideId: 'UNDER',
          reason: `Team scored ${totalPoints} points (under ${threshold})`,
          confidence: 1.0
        };
      } else {
        return {
          winningSideId: null,
          reason: `Team scored exactly ${totalPoints} points (push)`,
          confidence: 1.0
        };
      }
    } else if (prop.marketType === 'EXACT_SCORE') {
      const exactValue = prop.threshold || 0;
      if (totalPoints === exactValue) {
        return {
          winningSideId: 'EXACT',
          reason: `Team scored exactly ${totalPoints} points`,
          confidence: 1.0
        };
      } else {
        return {
          winningSideId: null,
          reason: `Team scored ${totalPoints} points (not ${exactValue})`,
          confidence: 1.0
        };
      }
    }

    return {
      winningSideId: null,
      reason: 'Unable to resolve team score bet',
      confidence: 0
    };
  }

  /**
   * Resolve player yards bets
   */
  private static resolvePlayerYards(prop: Prop, events: LiveEvent[]): ResolutionResult {
    if (!prop.playerId) {
      return {
        winningSideId: null,
        reason: 'No player specified',
        confidence: 0
      };
    }

    // Get all events for this player
    const playerEvents = events.filter(event => 
      event.play && 
      event.play.targetedPlayer === prop.playerName
    );

    if (playerEvents.length === 0) {
      return {
        winningSideId: null,
        reason: `No events found for player ${prop.playerName}`,
        confidence: 0
      };
    }

    // Calculate total yards for the player
    let totalYards = 0;
    for (const event of playerEvents) {
      if (event.play && event.play.yardsGained) {
        totalYards += event.play.yardsGained;
      }
    }

    const threshold = prop.threshold || 0;
    if (totalYards > threshold) {
      return {
        winningSideId: 'OVER',
        reason: `${prop.playerName} gained ${totalYards} yards (over ${threshold})`,
        confidence: 1.0
      };
    } else if (totalYards < threshold) {
      return {
        winningSideId: 'UNDER',
        reason: `${prop.playerName} gained ${totalYards} yards (under ${threshold})`,
        confidence: 1.0
      };
    } else {
      return {
        winningSideId: null,
        reason: `${prop.playerName} gained exactly ${totalYards} yards (push)`,
        confidence: 1.0
      };
    }
  }

  /**
   * Resolve next play type bets
   */
  private static resolveNextPlayType(prop: Prop, events: LiveEvent[]): ResolutionResult {
    // Get the most recent play
    const latestEvent = events[events.length - 1];
    
    if (!latestEvent || !latestEvent.play) {
      return {
        winningSideId: null,
        reason: 'No recent play found',
        confidence: 0
      };
    }

    // Check if this play is for the correct team
    const playTeam = latestEvent.play.possession;
    const betTeam = prop.team;
    
    if (betTeam && playTeam !== betTeam) {
      return {
        winningSideId: null,
        reason: `Play was for ${playTeam} team, bet was for ${betTeam} team`,
        confidence: 0.8
      };
    }

    const playType = latestEvent.play.type;
    
    if (playType === 'pass') {
      return {
        winningSideId: 'PASS',
        reason: `Next play was a ${playType}`,
        confidence: 1.0
      };
    } else if (playType === 'run') {
      return {
        winningSideId: 'RUN',
        reason: `Next play was a ${playType}`,
        confidence: 1.0
      };
    } else {
      return {
        winningSideId: null,
        reason: `Next play was ${playType} (not pass or run)`,
        confidence: 0.8
      };
    }
  }

  /**
   * Resolve next play yards bets
   */
  private static resolveNextPlayYards(prop: Prop, events: LiveEvent[]): ResolutionResult {
    const latestEvent = events[events.length - 1];
    
    if (!latestEvent || !latestEvent.play) {
      return {
        winningSideId: null,
        reason: 'No recent play found',
        confidence: 0
      };
    }

    // Check if this play is for the correct team
    const playTeam = latestEvent.play.possession;
    const betTeam = prop.team;
    
    if (betTeam && playTeam !== betTeam) {
      return {
        winningSideId: null,
        reason: `Play was for ${playTeam} team, bet was for ${betTeam} team`,
        confidence: 0.8
      };
    }

    const yardsGained = latestEvent.play.yardsGained || 0;
    const threshold = prop.threshold || 0;

    if (yardsGained > threshold) {
      return {
        winningSideId: 'OVER',
        reason: `Next play gained ${yardsGained} yards (over ${threshold})`,
        confidence: 1.0
      };
    } else if (yardsGained < threshold) {
      return {
        winningSideId: 'UNDER',
        reason: `Next play gained ${yardsGained} yards (under ${threshold})`,
        confidence: 1.0
      };
    } else {
      return {
        winningSideId: null,
        reason: `Next play gained exactly ${yardsGained} yards (push)`,
        confidence: 1.0
      };
    }
  }

  /**
   * Resolve first down bets
   */
  private static resolveFirstDown(prop: Prop, events: LiveEvent[]): ResolutionResult {
    const latestEvent = events[events.length - 1];
    
    if (!latestEvent || !latestEvent.play) {
      return {
        winningSideId: null,
        reason: 'No recent play found',
        confidence: 0
      };
    }

    // Check if this play is for the correct team
    const playTeam = latestEvent.play.possession;
    const betTeam = prop.team;
    
    if (betTeam && playTeam !== betTeam) {
      return {
        winningSideId: null,
        reason: `Play was for ${playTeam} team, bet was for ${betTeam} team`,
        confidence: 0.8
      };
    }

    // Check if the play resulted in a first down
    // This would need to be determined from the game state
    const isFirstDown = latestEvent.play.yardsGained && latestEvent.play.yardsGained >= 10;

    if (isFirstDown) {
      return {
        winningSideId: 'YES',
        reason: 'Next play resulted in a first down',
        confidence: 1.0
      };
    } else {
      return {
        winningSideId: 'NO',
        reason: 'Next play did not result in a first down',
        confidence: 1.0
      };
    }
  }

  /**
   * Resolve player touchdowns bets
   */
  private static resolvePlayerTouchdowns(prop: Prop, events: LiveEvent[]): ResolutionResult {
    if (!prop.playerId) {
      return {
        winningSideId: null,
        reason: 'No player specified',
        confidence: 0
      };
    }

    // Count touchdowns for this player
    const touchdownEvents = events.filter(event => 
      event.play && 
      event.play.type === 'touchdown' &&
      event.play.targetedPlayer === prop.playerName
    );

    const touchdownCount = touchdownEvents.length;
    const threshold = prop.threshold || 0;

    if (prop.marketType === 'HIGHER_LOWER') {
      if (touchdownCount > threshold) {
        return {
          winningSideId: 'OVER',
          reason: `${prop.playerName} scored ${touchdownCount} touchdowns (over ${threshold})`,
          confidence: 1.0
        };
      } else if (touchdownCount < threshold) {
        return {
          winningSideId: 'UNDER',
          reason: `${prop.playerName} scored ${touchdownCount} touchdowns (under ${threshold})`,
          confidence: 1.0
        };
      } else {
        return {
          winningSideId: null,
          reason: `${prop.playerName} scored exactly ${touchdownCount} touchdowns (push)`,
          confidence: 1.0
        };
      }
    } else if (prop.marketType === 'EXACT_SCORE') {
      if (touchdownCount === threshold) {
        return {
          winningSideId: 'EXACT',
          reason: `${prop.playerName} scored exactly ${touchdownCount} touchdowns`,
          confidence: 1.0
        };
      } else {
        return {
          winningSideId: null,
          reason: `${prop.playerName} scored ${touchdownCount} touchdowns (not ${threshold})`,
          confidence: 1.0
        };
      }
    }

    return {
      winningSideId: null,
      reason: 'Unable to resolve player touchdowns bet',
      confidence: 0
    };
  }

  /**
   * Resolve player receptions bets
   */
  private static resolvePlayerReceptions(prop: Prop, events: LiveEvent[]): ResolutionResult {
    if (!prop.playerId) {
      return {
        winningSideId: null,
        reason: 'No player specified',
        confidence: 0
      };
    }

    // Count receptions for this player
    const receptionEvents = events.filter(event => 
      event.play && 
      event.play.type === 'pass' &&
      event.play.targetedPlayer === prop.playerName
    );

    const receptionCount = receptionEvents.length;
    const threshold = prop.threshold || 0;

    if (receptionCount > threshold) {
      return {
        winningSideId: 'OVER',
        reason: `${prop.playerName} had ${receptionCount} receptions (over ${threshold})`,
        confidence: 1.0
      };
    } else if (receptionCount < threshold) {
      return {
        winningSideId: 'UNDER',
        reason: `${prop.playerName} had ${receptionCount} receptions (under ${threshold})`,
        confidence: 1.0
      };
    } else {
      return {
        winningSideId: null,
        reason: `${prop.playerName} had exactly ${receptionCount} receptions (push)`,
        confidence: 1.0
      };
    }
  }

  /**
   * Resolve turnover bets
   */
  private static resolveTurnover(prop: Prop, events: LiveEvent[]): ResolutionResult {
    const latestEvent = events[events.length - 1];
    
    if (!latestEvent || !latestEvent.play) {
      return {
        winningSideId: null,
        reason: 'No recent play found',
        confidence: 0
      };
    }

    // Check if this play is for the correct team
    const playTeam = latestEvent.play.possession;
    const betTeam = prop.team;
    
    if (betTeam && playTeam !== betTeam) {
      return {
        winningSideId: null,
        reason: `Play was for ${playTeam} team, bet was for ${betTeam} team`,
        confidence: 0.8
      };
    }

    // Check if the play resulted in a turnover
    const isTurnover = latestEvent.play.type === 'interception' || 
                      latestEvent.play.type === 'fumble' ||
                      latestEvent.play.type === 'turnover';

    if (isTurnover) {
      return {
        winningSideId: 'YES',
        reason: `Next play resulted in a ${latestEvent.play.type}`,
        confidence: 1.0
      };
    } else {
      return {
        winningSideId: 'NO',
        reason: 'Next play did not result in a turnover',
        confidence: 1.0
      };
    }
  }
}

export default EnhancedPropResolver;

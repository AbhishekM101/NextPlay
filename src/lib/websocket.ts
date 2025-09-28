import type { LiveEvent } from '@/types';
import { gameDb, propDb, transactionDb } from './database';

class WebSocketService {
  private ws: WebSocket | null = null;
  private listeners: ((event: LiveEvent) => void)[] = [];
  private gameListeners: Map<string, ((event: LiveEvent) => void)[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval: NodeJS.Timeout | null = null;
  private isConnected = false;
  private heartbeatInterval: NodeJS.Timeout | null = null;

  connect() {
    // Simulate WebSocket connection for demo
    this.simulateEvents();
    this.isConnected = true;
    this.startHeartbeat();
  }

  subscribe(callback: (event: LiveEvent) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  subscribeToGame(gameId: string, callback: (event: LiveEvent) => void) {
    if (!this.gameListeners.has(gameId)) {
      this.gameListeners.set(gameId, []);
    }
    this.gameListeners.get(gameId)!.push(callback);
    
    return () => {
      const listeners = this.gameListeners.get(gameId);
      if (listeners) {
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    };
  }

  private simulateEvents() {
    // Simulate live game events every 10-30 seconds
    const gameIds = ['game_1', 'game_2'];
    
    const sendEvent = () => {
      const gameId = gameIds[Math.floor(Math.random() * gameIds.length)];
      const playTypes = ['run', 'pass', 'punt', 'kick', 'penalty', 'timeout'];
      const playType = playTypes[Math.floor(Math.random() * playTypes.length)] as any;
      
      const event: LiveEvent = {
        gameId,
        ts: Date.now(),
        play: {
          quarter: Math.floor(Math.random() * 4) + 1,
          clock: `${Math.floor(Math.random() * 15)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
          down: Math.floor(Math.random() * 4) + 1,
          distance: Math.floor(Math.random() * 20) + 1,
          yardLine: Math.floor(Math.random() * 100),
          possession: Math.random() > 0.5 ? 'home' : 'away',
          type: playType,
          yardsGained: playType === 'run' || playType === 'pass' ? Math.floor(Math.random() * 25) - 2 : undefined,
          targetedPlayer: playType === 'pass' ? `Player ${Math.floor(Math.random() * 20) + 1}` : undefined,
        },
      };

      // Update game state in database
      this.updateGameState(event);
      
      // Notify all listeners
      this.listeners.forEach(listener => listener(event));
      
      // Notify game-specific listeners
      const gameListeners = this.gameListeners.get(gameId);
      if (gameListeners) {
        gameListeners.forEach(listener => listener(event));
      }
      
      // Schedule next event
      setTimeout(sendEvent, (Math.random() * 20 + 10) * 1000);
    };

    // Start sending events after 2 seconds
    setTimeout(sendEvent, 2000);
  }

  private updateGameState(event: LiveEvent) {
    try {
      // Update game state in database
      gameDb.update(event.gameId, {
        quarter: event.play.quarter,
        clock: event.play.clock,
        down: event.play.down,
        distance: event.play.distance,
        yardLine: event.play.yardLine,
        possession: event.play.possession,
      });

      // Check for prop resolutions
      this.checkPropResolutions(event);
    } catch (error) {
      console.error('Error updating game state:', error);
    }
  }

  private checkPropResolutions(event: LiveEvent) {
    try {
      const gameProps = propDb.getByGameId(event.gameId);
      const openProps = gameProps.filter(prop => prop.status === 'open');
      
      openProps.forEach(prop => {
        // Check if prop should be locked (time-based)
        if (Date.now() >= prop.lockAt) {
          propDb.update(prop.id, { status: 'locked' });
          return;
        }

        // Check if prop should be resolved based on play
        if (this.shouldResolveProp(prop, event)) {
          const winningSideId = this.determineWinningSide(prop, event);
          if (winningSideId) {
            propDb.update(prop.id, { 
              status: 'settled', 
              winningSideId,
              resolvedByEventIds: [event.gameId + '_' + event.ts]
            });
            
            // Process payouts
            this.processPayouts(prop, winningSideId);
          }
        }
      });
    } catch (error) {
      console.error('Error checking prop resolutions:', error);
    }
  }

  private shouldResolveProp(prop: any, event: LiveEvent): boolean {
    // Simple resolution logic - can be enhanced
    if (prop.marketType === 'BINARY') {
      if (prop.descriptor.toLowerCase().includes('pass') && event.play.type === 'pass') {
        return true;
      }
      if (prop.descriptor.toLowerCase().includes('run') && event.play.type === 'run') {
        return true;
      }
    }
    
    if (prop.marketType === 'HIGHER_LOWER' && event.play.yardsGained !== undefined) {
      return true;
    }
    
    return false;
  }

  private determineWinningSide(prop: any, event: LiveEvent): string | null {
    if (prop.marketType === 'BINARY') {
      if (prop.descriptor.toLowerCase().includes('pass') && event.play.type === 'pass') {
        return prop.sides.find((s: any) => s.label.toLowerCase().includes('pass'))?.id || null;
      }
      if (prop.descriptor.toLowerCase().includes('run') && event.play.type === 'run') {
        return prop.sides.find((s: any) => s.label.toLowerCase().includes('run'))?.id || null;
      }
    }
    
    if (prop.marketType === 'HIGHER_LOWER' && event.play.yardsGained !== undefined) {
      const threshold = prop.threshold || 0;
      if (event.play.yardsGained >= threshold) {
        return prop.sides.find((s: any) => s.id === 'OVER')?.id || null;
      } else {
        return prop.sides.find((s: any) => s.id === 'UNDER')?.id || null;
      }
    }
    
    return null;
  }

  private processPayouts(prop: any, winningSideId: string) {
    try {
      const winningSide = prop.sides.find((s: any) => s.id === winningSideId);
      if (!winningSide) return;

      const totalPool = prop.sides.reduce((sum: number, side: any) => sum + side.totalStake, 0);
      const winningStake = winningSide.totalStake;
      
      if (winningStake === 0) return;

      // Calculate payout ratio
      const payoutRatio = totalPool / winningStake;
      
      // Process payouts for each winner
      winningSide.participants.forEach((participant: any) => {
        const payout = Math.floor(participant.stake * payoutRatio);
        const profit = payout - participant.stake;
        
        // Create transaction record
        transactionDb.create({
          userId: participant.userId,
          type: 'win',
          amount: profit,
          propId: prop.id,
          description: `Won prop: ${prop.descriptor}`
        });
      });
    } catch (error) {
      console.error('Error processing payouts:', error);
    }
  }

  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected) {
        // Send heartbeat to maintain connection
        console.log('WebSocket heartbeat');
      }
    }, 30000); // 30 seconds
  }

  disconnect() {
    this.isConnected = false;
    
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    
    if (this.reconnectInterval) {
      clearInterval(this.reconnectInterval);
      this.reconnectInterval = null;
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  // Method to manually trigger prop resolution for testing
  triggerPropResolution(propId: string, winningSideId: string) {
    try {
      const prop = propDb.getById(propId);
      if (prop && prop.status === 'locked') {
        propDb.update(propId, { 
          status: 'settled', 
          winningSideId 
        });
        this.processPayouts(prop, winningSideId);
      }
    } catch (error) {
      console.error('Error triggering prop resolution:', error);
    }
  }
}

export const wsService = new WebSocketService();
import type { LiveEvent } from '@/types';

class WebSocketService {
  private ws: WebSocket | null = null;
  private listeners: ((event: LiveEvent) => void)[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect() {
    // Simulate WebSocket connection for demo
    this.simulateEvents();
  }

  subscribe(callback: (event: LiveEvent) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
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

      this.listeners.forEach(listener => listener(event));
      
      // Schedule next event
      setTimeout(sendEvent, (Math.random() * 20 + 10) * 1000);
    };

    // Start sending events after 2 seconds
    setTimeout(sendEvent, 2000);
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

export const wsService = new WebSocketService();
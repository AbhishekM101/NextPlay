import type { User, Game, Prop, Moment, LiveEvent } from '@/types';

// Browser-compatible database using localStorage
class BrowserDatabase {
  private getStorageKey(table: string): string {
    return `nextplay_${table}`;
  }

  private getData<T>(table: string): T[] {
    const key = this.getStorageKey(table);
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private setData<T>(table: string, data: T[]): void {
    const key = this.getStorageKey(table);
    localStorage.setItem(key, JSON.stringify(data));
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Initialize with sample data
  init() {
    // Check if already initialized
    if (localStorage.getItem(this.getStorageKey('users'))) {
      return;
    }

    // Create sample users
    const sampleUsers: User[] = [
      {
        id: 'user_1',
        name: 'Demo User',
        playCoins: 1500,
        favoriteTeams: ['Lakers', 'Warriors'],
        stats: {
          createdProps: 5,
          joinedProps: 12,
          wins: 8,
          losses: 4,
          roi: 0.25,
          hitRate: 0.67,
        },
      },
      {
        id: 'user_2',
        name: 'Sports Fan',
        playCoins: 2300,
        favoriteTeams: ['Celtics', 'Heat'],
        stats: {
          createdProps: 8,
          joinedProps: 20,
          wins: 14,
          losses: 6,
          roi: 0.35,
          hitRate: 0.70,
        },
      },
    ];

    // Create sample games
    const sampleGames: Game[] = [
      {
        id: 'game_1',
        sport: 'NBA',
        league: 'NBA',
        homeTeam: 'Lakers',
        awayTeam: 'Warriors',
        status: 'live',
        startTime: new Date().toISOString(),
        score: { home: 45, away: 38 },
        quarter: 2,
        clock: '8:32',
        possession: 'home',
        down: 1,
        distance: 10,
        yardLine: 25,
      },
      {
        id: 'game_2',
        sport: 'NBA',
        league: 'NBA',
        homeTeam: 'Celtics',
        awayTeam: 'Heat',
        status: 'upcoming',
        startTime: new Date(Date.now() + 3600000).toISOString(),
        quarter: 0,
        clock: '0:00',
        possession: 'home',
        down: 1,
        distance: 10,
        yardLine: 25,
      },
    ];

    this.setData('users', sampleUsers);
    this.setData('games', sampleGames);
    this.setData('props', []);
    this.setData('prop_participants', []);
    this.setData('moments', []);
    this.setData('transactions', []);
    this.setData('live_events', []);
  }
}

const browserDb = new BrowserDatabase();
browserDb.init();

// User operations
export const userDb = {
  create: (user: Omit<User, 'id'>) => {
    const id = browserDb.generateId();
    const newUser = { ...user, id };
    const users = browserDb.getData<User>('users');
    users.push(newUser);
    browserDb.setData('users', users);
    return newUser;
  },

  getById: (id: string): User | null => {
    const users = browserDb.getData<User>('users');
    return users.find(user => user.id === id) || null;
  },

  getByUsername: (username: string): User | null => {
    const users = browserDb.getData<User>('users');
    return users.find(user => user.name.toLowerCase().replace(/\s+/g, '_') === username) || null;
  },

  update: (id: string, updates: Partial<User>) => {
    const users = browserDb.getData<User>('users');
    const index = users.findIndex(user => user.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      browserDb.setData('users', users);
    }
  },

  getAll: (): User[] => {
    const users = browserDb.getData<User>('users');
    return users.sort((a, b) => b.playCoins - a.playCoins);
  }
};

// Game operations
export const gameDb = {
  create: (game: Omit<Game, 'id'>) => {
    const id = browserDb.generateId();
    const newGame = { ...game, id };
    const games = browserDb.getData<Game>('games');
    games.push(newGame);
    browserDb.setData('games', games);
    return newGame;
  },

  getById: (id: string): Game | null => {
    const games = browserDb.getData<Game>('games');
    return games.find(game => game.id === id) || null;
  },

  getAll: (): Game[] => {
    const games = browserDb.getData<Game>('games');
    return games.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  },

  update: (id: string, updates: Partial<Game>) => {
    const games = browserDb.getData<Game>('games');
    const index = games.findIndex(game => game.id === id);
    if (index !== -1) {
      games[index] = { ...games[index], ...updates };
      browserDb.setData('games', games);
    }
  }
};

// Prop operations
export const propDb = {
  create: (prop: Omit<Prop, 'id' | 'createdAt'>) => {
    const id = browserDb.generateId();
    const newProp = { ...prop, id, createdAt: Date.now() };
    const props = browserDb.getData<Prop>('props');
    props.push(newProp);
    browserDb.setData('props', props);
    return newProp;
  },

  getById: (id: string): Prop | null => {
    const props = browserDb.getData<Prop>('props');
    return props.find(prop => prop.id === id) || null;
  },

  getByGameId: (gameId: string): Prop[] => {
    const props = browserDb.getData<Prop>('props');
    return props
      .filter(prop => prop.gameId === gameId)
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  update: (id: string, updates: Partial<Prop>) => {
    const props = browserDb.getData<Prop>('props');
    const index = props.findIndex(prop => prop.id === id);
    if (index !== -1) {
      props[index] = { ...props[index], ...updates };
      browserDb.setData('props', props);
    }
  }
};

// Transaction operations
export const transactionDb = {
  create: (transaction: {
    userId: string;
    type: 'stake' | 'win' | 'loss' | 'bonus' | 'refund';
    amount: number;
    propId?: string;
    description?: string;
  }) => {
    const id = browserDb.generateId();
    const newTransaction = {
      id,
      ...transaction,
      createdAt: Date.now()
    };
    const transactions = browserDb.getData<any>('transactions');
    transactions.push(newTransaction);
    browserDb.setData('transactions', transactions);
    return id;
  },

  getByUserId: (userId: string) => {
    const transactions = browserDb.getData<any>('transactions');
    return transactions
      .filter(tx => tx.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }
};

// Moment operations
export const momentDb = {
  create: (moment: Omit<Moment, 'id' | 'timestamp'>) => {
    const id = browserDb.generateId();
    const newMoment = { ...moment, id, timestamp: Date.now() };
    const moments = browserDb.getData<Moment>('moments');
    moments.push(newMoment);
    browserDb.setData('moments', moments);
    return newMoment;
  },

  getByGameId: (gameId: string): Moment[] => {
    const moments = browserDb.getData<Moment>('moments');
    return moments
      .filter(moment => moment.gameId === gameId)
      .sort((a, b) => b.timestamp - a.timestamp);
  }
};

// Initialize database on import
browserDb.init();

export default browserDb;

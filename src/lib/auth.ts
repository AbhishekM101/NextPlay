import { userDb } from './database';
import type { User } from '@/types';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  playCoins: number;
  favoriteTeams: string[];
  stats: {
    createdProps: number;
    joinedProps: number;
    wins: number;
    losses: number;
    roi: number;
    hitRate: number;
  };
}

export interface LoginCredentials {
  username: string;
  password?: string; // For demo purposes, we'll use simple auth
}

export interface RegisterData {
  username: string;
  displayName: string;
  favoriteTeams?: string[];
}

class AuthService {
  private currentUser: AuthUser | null = null;
  private listeners: ((user: AuthUser | null) => void)[] = [];

  // Initialize with stored user if available
  init() {
    try {
      const storedUserId = localStorage.getItem('nextplay_user_id');
      if (storedUserId) {
        const user = userDb.getById(storedUserId);
        if (user) {
          this.currentUser = {
            id: user.id,
            username: user.name.toLowerCase().replace(/\s+/g, '_'),
            displayName: user.name,
            playCoins: user.playCoins,
            favoriteTeams: user.favoriteTeams || [],
            stats: user.stats,
          };
          this.notifyListeners();
          return;
        }
      }
      
      // If no stored user, notify listeners with null
      this.notifyListeners();
    } catch (error) {
      console.error('Auth init error:', error);
      // If there's an error, still notify listeners with null
      this.notifyListeners();
    }
  }

  // Subscribe to auth state changes
  subscribe(callback: (user: AuthUser | null) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  // Get current user
  getCurrentUser(): AuthUser | null {
    return this.currentUser;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  // Login
  async login(credentials: LoginCredentials): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
    try {
      // For demo purposes, we'll create a user if they don't exist
      let user = userDb.getByUsername(credentials.username);
      
      if (!user) {
        // Create new user
        user = userDb.create({
          name: credentials.username,
          playCoins: 1000,
          favoriteTeams: [],
          stats: {
            createdProps: 0,
            joinedProps: 0,
            wins: 0,
            losses: 0,
            roi: 0,
            hitRate: 0,
          },
        });
      }

      this.currentUser = {
        id: user.id,
        username: credentials.username,
        displayName: user.name,
        playCoins: user.playCoins,
        favoriteTeams: user.favoriteTeams || [],
        stats: user.stats,
      };

      // Store user ID in localStorage
      localStorage.setItem('nextplay_user_id', user.id);
      
      this.notifyListeners();
      return { success: true, user: this.currentUser };
    } catch (error) {
      return { success: false, error: 'Login failed' };
    }
  }

  // Register
  async register(data: RegisterData): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
    try {
      // Check if username already exists
      const existingUser = userDb.getByUsername(data.username);
      if (existingUser) {
        return { success: false, error: 'Username already exists' };
      }

      // Create new user
      const user = userDb.create({
        name: data.displayName,
        playCoins: 1000,
        favoriteTeams: data.favoriteTeams || [],
        stats: {
          createdProps: 0,
          joinedProps: 0,
          wins: 0,
          losses: 0,
          roi: 0,
          hitRate: 0,
        },
      });

      this.currentUser = {
        id: user.id,
        username: data.username,
        displayName: data.displayName,
        playCoins: user.playCoins,
        favoriteTeams: user.favoriteTeams || [],
        stats: user.stats,
      };

      // Store user ID in localStorage
      localStorage.setItem('nextplay_user_id', user.id);
      
      this.notifyListeners();
      return { success: true, user: this.currentUser };
    } catch (error) {
      return { success: false, error: 'Registration failed' };
    }
  }

  // Logout
  logout() {
    this.currentUser = null;
    localStorage.removeItem('nextplay_user_id');
    this.notifyListeners();
  }

  // Update user profile
  async updateProfile(updates: Partial<AuthUser>): Promise<{ success: boolean; error?: string }> {
    if (!this.currentUser) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      userDb.update(this.currentUser.id, {
        name: updates.displayName,
        playCoins: updates.playCoins,
        favoriteTeams: updates.favoriteTeams,
        stats: updates.stats,
      });

      this.currentUser = { ...this.currentUser, ...updates };
      this.notifyListeners();
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Update failed' };
    }
  }

  // Update play coins
  async updateCoins(amount: number): Promise<{ success: boolean; error?: string }> {
    if (!this.currentUser) {
      return { success: false, error: 'Not authenticated' };
    }

    const newBalance = this.currentUser.playCoins + amount;
    if (newBalance < 0) {
      return { success: false, error: 'Insufficient funds' };
    }

    return this.updateProfile({ playCoins: newBalance });
  }

  // Notify listeners of auth state changes
  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.currentUser));
  }
}

export const authService = new AuthService();

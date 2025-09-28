import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Game, Prop, Moment, Sport } from '@/types';
import { authService, type AuthUser } from './auth';

interface UserState {
  user: AuthUser | null;
  selectedSport: Sport | null;
  setUser: (user: AuthUser) => void;
  setSelectedSport: (sport: Sport) => void;
  updateCoins: (amount: number) => void;
  logout: () => void;
}

interface GameState {
  games: Game[];
  activeGameId: string | null;
  setGames: (games: Game[]) => void;
  setActiveGame: (gameId: string) => void;
  updateGame: (gameId: string, updates: Partial<Game>) => void;
}

interface PropState {
  props: Record<string, Prop>;
  createProp: (prop: Omit<Prop, 'id' | 'createdAt'>) => void;
  joinProp: (propId: string, sideId: string, userId: string, stake: number) => void;
  lockProp: (propId: string) => void;
  settleProp: (propId: string, winningSideId: string) => void;
  getGameProps: (gameId: string) => Prop[];
}

interface MomentState {
  moments: Moment[];
  addMoment: (moment: Moment) => void;
  getGameMoments: (gameId: string) => Moment[];
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      selectedSport: null,
      setUser: (user) => set({ user }),
      setSelectedSport: (sport) => set({ selectedSport: sport }),
      updateCoins: (amount) =>
        set((state) => ({
          user: state.user
            ? { ...state.user, playCoins: state.user.playCoins + amount }
            : null,
        })),
      logout: () => {
        authService.logout();
        set({ user: null, selectedSport: null });
      },
    }),
    { name: 'nextplay-user' }
  )
);

export const useGameStore = create<GameState>((set, get) => ({
  games: [],
  activeGameId: null,
  setGames: (games) => set({ games }),
  setActiveGame: (gameId) => set({ activeGameId: gameId }),
  updateGame: (gameId, updates) =>
    set((state) => ({
      games: state.games.map((game) =>
        game.id === gameId ? { ...game, ...updates } : game
      ),
    })),
}));

export const usePropStore = create<PropState>((set, get) => ({
  props: {},
  createProp: (propData) => {
    const id = `prop_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const prop: Prop = {
      ...propData,
      id,
      createdAt: Date.now(),
    };
    set((state) => ({
      props: { ...state.props, [id]: prop },
    }));
  },
  joinProp: (propId, sideId, userId, stake) => {
    set((state) => {
      const prop = state.props[propId];
      if (!prop || prop.status !== 'open') return state;

      const updatedSides = prop.sides.map((side) =>
        side.id === sideId
          ? {
              ...side,
              totalStake: side.totalStake + stake,
              participants: [...side.participants, { userId, stake }],
            }
          : side
      );

      return {
        props: {
          ...state.props,
          [propId]: { ...prop, sides: updatedSides },
        },
      };
    });
  },
  lockProp: (propId) => {
    set((state) => ({
      props: {
        ...state.props,
        [propId]: { ...state.props[propId], status: 'locked' },
      },
    }));
  },
  settleProp: (propId, winningSideId) => {
    set((state) => ({
      props: {
        ...state.props,
        [propId]: {
          ...state.props[propId],
          status: 'settled',
          winningSideId,
        },
      },
    }));
  },
  getGameProps: (gameId) => {
    const { props } = get();
    return Object.values(props).filter((prop) => prop.gameId === gameId);
  },
}));

export const useMomentStore = create<MomentState>((set, get) => ({
  moments: [],
  addMoment: (moment) =>
    set((state) => ({
      moments: [moment, ...state.moments].slice(0, 100), // Keep last 100 moments
    })),
  getGameMoments: (gameId) => {
    const { moments } = get();
    const { props } = usePropStore.getState();
    return moments.filter((moment) => {
      if ('gameId' in moment) return moment.gameId === gameId;
      if ('propId' in moment) {
        const prop = props[moment.propId];
        return prop && prop.gameId === gameId;
      }
      return false;
    });
  },
}));
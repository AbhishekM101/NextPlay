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

export type Game = {
  id: string;
  league: 'NFL' | 'NBA' | 'MLB' | 'NHL' | 'NCAAF' | 'Other';
  home: string;
  away: string;
  status: 'live' | 'upcoming' | 'final';
  startTime: string;
  score?: { home: number; away: number };
  quarter?: number;
  clock?: string;
  possession?: 'home' | 'away';
  down?: number;
  distance?: number;
  yardLine?: number;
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

export type MarketType = 'BINARY' | 'HIGHER_LOWER';

export type PropSide = {
  id: string;
  label: string;
  totalStake: number;
  participants: { userId: string; stake: number }[];
};

export type Prop = {
  id: string;
  gameId: string;
  creatorId: string;
  marketType: MarketType;
  descriptor: string;
  threshold?: number;
  sides: PropSide[];
  lockAt: number;
  status: 'open' | 'locked' | 'settled' | 'void';
  resolutionScope: { plays: number };
  resolvedByEventIds?: string[];
  winningSideId?: string;
  createdAt: number;
};

export type Moment =
  | { kind: 'HIGHLIGHT'; gameId: string; text: string; ts: number }
  | { kind: 'PROP_CREATED'; propId: string; ts: number }
  | { kind: 'PROP_LOCKED'; propId: string; ts: number }
  | { kind: 'PROP_SETTLED'; propId: string; ts: number; winningSideId: string }
  | { kind: 'CHAT'; gameId: string; userId: string; message: string; ts: number }
  | { kind: 'POLL'; gameId: string; question: string; options: string[]; ts: number };
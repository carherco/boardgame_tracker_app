// app/src/app/models/interfaces.ts

export interface GameLocation {
  id: number;
  name: string;
  address: string;
}

export interface Player {
  id: number;
  membershipId: string;
  name: string;
  fullName: string;
  phone: string;
  isAdmin: boolean;
  isApproved: boolean;
  favoriteGames?: string;
}


export interface Game {
  id: number;
  name: string;
  bggId?: number;
  bggUrl?: string;
  imageUrl?: string;
  minPlayers?: number;
  maxPlayers?: number;
  bestPlayers?: string;
  recommendedPlayers?: string;
  playingTime?: number;
  complexity?: number;
  itemType?: string;
  owners?: Player[];
  /** Sedes con al menos un ejemplar (sin repetir) */
  locations?: GameLocation[];
  copies?: GameCopy[];
}

export type AcquisitionType = 'purchase' | 'donation';

/** Ejemplar de un juego en una sede (tabla game_locations) */
export interface GameCopy {
  id: number;
  location: Pick<GameLocation, 'id' | 'name'>;
  acquiredAt: string; // AAAA-MM-DD
  acquisitionType: AcquisitionType;
}

export interface EventShift {
  id: number;
  name: string;
  shiftDate: string;
  startTime: string;
  endTime?: string;
}

export interface EventSignup {
  id: number;
  player: Player;
  checkedIn: boolean;
  checkedInAt?: string;
  signedUpAt: string;
  shifts?: EventShift[];
}

export interface Event {
  id: number;
  title: string;
  date: string;
  time: string;
  shareToken: string;
  status: 'open' | 'closed';
  signups: EventSignup[];
  shifts?: EventShift[];
  sessions: PlaySession[];
  location?: GameLocation;
}


export interface PlaySession {
  id: number;
  game: Game;
  shift?: EventShift;
  players: Player[];
  notes?: string;
}

export interface PlayerRankingEntry {
  id: number;
  name: string;
  membershipId: string;
  value: number;
}

export interface EventAttendanceStats {
  id: number;
  title: string;
  date: string;
  shareToken: string;
  location: string | null;
  signups: number;
  attendees: number;
  sessions: number;
  differentGames: number;
}

export interface PlayersStats {
  summary: {
    playersWithAttendance: number;
    totalEvents: number;
    averageAttendees: number;
    totalDifferentGamesPlayed: number;
    averageDifferentGamesPerEvent: number;
    totalSessions: number;
    averageSessionsPerEvent: number;
  };
  rankings: {
    events: PlayerRankingEntry[];
    sessions: PlayerRankingEntry[];
    differentGames: PlayerRankingEntry[];
    playingTime: PlayerRankingEntry[];
  };
  events: EventAttendanceStats[];
}

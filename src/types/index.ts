export type PlayerPosition = 'GK' | 'DF' | 'MD' | 'AT';

export interface PlayerRatings {
  GK: number;
  DF: number;
  MD: number;
  AT: number;
}

export interface Player {
  id: string;
  name: string;
  naturalPosition: PlayerPosition;
  ratings: PlayerRatings;
  isCaptain: boolean;
}

export interface Team {
  id: string;
  country: string;
  manager: string;
  squad: Player[];
  rating: number;
  federationRepresentative: string;
  flagUrl?: string;
}

export interface GoalScorer {
  playerId: string;
  playerName: string;
  minute: number;
  type: 'normal' | 'penalty' | 'own-goal';
}

export interface MatchEvent {
  id: string;
  minute: number;
  type:
    | 'goal'
    | 'yellow-card'
    | 'red-card'
    | 'substitution'
    | 'commentary'
    | 'kickoff'
    | 'possession'
    | 'attack'
    | 'chance'
    | 'saved'
    | 'miss'
    | 'halftime'
    | 'fulltime'
    | 'dribble'
    | 'pass'
    | 'tackle'
    | 'interception'
    | 'corner'
    | 'freekick'
    | 'throwin'
    | 'injury'
    | 'penalty'
    | 'crowdReaction';
  teamId: string;
  playerId?: string;
  playerName?: string;
  description: string;
}

export type MatchType = 'played' | 'simulated';
export type TournamentStage = 'quarter' | 'semi' | 'final';
export type MatchStatus = 'scheduled' | 'live' | 'completed';

export interface Match {
  id: string;
  teamA: Team;
  teamB: Team;
  score: [number, number];
  goalScorers: GoalScorer[];
  commentary: MatchEvent[];
  matchType: MatchType;
  stage: TournamentStage;
  status: MatchStatus;
  winner?: string;
}

export interface Tournament {
  id: string;
  name: string;
  teams: Team[];
  matches: Match[];
  status: 'pending' | 'active' | 'completed';
  currentStage: TournamentStage;
}

export interface FederationRegistration {
  country: string;
  managerName: string;
  email: string;
  phone: string;
}

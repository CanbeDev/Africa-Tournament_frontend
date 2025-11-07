import { AppError, DEFAULT_ERROR_MESSAGE, createNetworkError, formatApiError } from "@/utils/errorHandler";

// API service functions for backend communication

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const isAppError = (value: unknown): value is AppError => value instanceof AppError;

// Generic fetch wrapper with error handling
export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  try {
    if (import.meta.env.MODE !== 'production') {
      console.groupCollapsed('[apiRequest]', endpoint);
      console.log('Method:', options.method || 'GET');
      console.log('Body:', options.body);
      console.groupEnd();
    }

    const mergedHeaders = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const requestConfig: RequestInit = {
      method: options.method,
      headers: mergedHeaders,
      body: options.body,
      credentials: options.credentials,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, requestConfig);

    const text = await response.text();
    let data: unknown = undefined;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      const defaultMessage = response.status >= 500
        ? 'The server ran into a problem. Please try again later.'
        : response.status === 404
          ? 'The requested resource could not be found.'
          : DEFAULT_ERROR_MESSAGE;

      const normalizedError = formatApiError({
        error: data,
        status: response.status,
        defaultMessage,
      });

      console.error(`[apiRequest] ${endpoint} failed`, normalizedError);
      throw normalizedError;
    }

    return data as T;
  } catch (error) {
    if (isAppError(error)) {
      throw error;
    }

    const normalizedError = error instanceof TypeError
      ? createNetworkError(error)
      : formatApiError({ error, defaultMessage: DEFAULT_ERROR_MESSAGE });

    console.error(`[apiRequest] ${endpoint} threw`, normalizedError);
    throw normalizedError;
  }
}

// Tournament API functions
export const tournamentApi = {
  // Get tournament status
  getStatus: () => apiRequest<{
    status: string;
    teamsCount: number;
    matchesPlayed: number;
    totalGoals: number;
    yellowCards: number;
    redCards: number;
    currentPhase: string;
  }>('/tournament/status'),

  // Get tournament statistics
  getStats: () => apiRequest<{
    totalGoals: number;
    yellowCards: number;
    redCards: number;
    matchesPlayed: number;
    averageGoalsPerMatch: number;
    mostGoals: {
      team: string;
      goals: number;
    };
  }>('/tournament/stats'),

  // Restart tournament
  restart: () => apiRequest<{
    success: boolean;
    message: string;
    timestamp: string;
  }>('/tournament/restart', {
    method: 'POST',
  }),
};

// Teams API functions
export const teamsApi = {
  // Get all teams
  getAll: () => apiRequest<{
    success: boolean;
    data: Array<{
      id: number;
      name: string;
      flag: string;
      rating: number;
      group: string;
      points: number;
    }>;
    count: number;
  }>('/teams'),

  // Get team by ID
  getById: (id: number) => apiRequest<{
    success: boolean;
    data: {
      id: number;
      name: string;
      flag: string;
      rating: number;
      group: string;
      points: number;
    };
  }>(`/teams/${id}`),

  // Get teams by group
  getByGroup: (group: string) => apiRequest<{
    success: boolean;
    data: Array<{
      id: number;
      name: string;
      flag: string;
      rating: number;
      group: string;
      points: number;
    }>;
    count: number;
    group: string;
  }>(`/teams/group/${group}`),
};

// Matches API functions
export const matchesApi = {
  // Get all matches
  getAll: (filters?: { status?: string; group?: string }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.group) params.append('group', filters.group);
    
    const queryString = params.toString();
    const endpoint = queryString ? `/matches?${queryString}` : '/matches';
    
    return apiRequest<{
      success: boolean;
      data: Array<{
        id: number;
        homeTeam: string;
        awayTeam: string;
        homeScore: number | null;
        awayScore: number | null;
        status: string;
        date: string;
        group: string;
      }>;
      count: number;
    }>(endpoint);
  },

  // Get match by ID
  getById: (id: number) => apiRequest<{
    success: boolean;
    data: {
      id: number;
      homeTeam: string;
      awayTeam: string;
      homeScore: number | null;
      awayScore: number | null;
      status: string;
      date: string;
      group: string;
    };
  }>(`/matches/${id}`),

  // Simulate a match
  simulate: (homeTeam: string, awayTeam: string) => apiRequest<{
    success: boolean;
    data: {
      homeTeam: string;
      awayTeam: string;
      homeScore: number;
      awayScore: number;
      status: string;
      date: string;
      winner: string;
    };
    message: string;
  }>('/matches/simulate', {
    method: 'POST',
    body: JSON.stringify({ homeTeam, awayTeam }),
  }),
};

// Dashboard-specific endpoints
export const dashboardApi = {
  getTournamentStats: () =>
    apiRequest<{
      totalMatches: number;
      totalGoals: number;
      activeFederations: number;
      topScorer: { name: string; goals: number } | null;
    }>(`/tournament/stats`),

  getRecentMatches: () =>
    apiRequest<Array<{
      id: number | string;
      homeTeam: string;
      awayTeam: string;
      homeScore: number | null;
      awayScore: number | null;
      status: string;
      date?: string;
    }>>(`/matches/recent`),

  getTeamsActivity: () =>
    apiRequest<Array<{
      id: number | string;
      name: string;
      flagUrl?: string;
    }>>(`/teams/activity`),
};

// Health check
export const healthApi = {
  check: () => apiRequest<{
    status: string;
    message: string;
    timestamp: string;
  }>('/health'),
};

// Admin API functions
export const adminApi = {
  // Create new user
  createUser: (userData: {
    email: string;
    password: string;
    role: string;
    name?: string;
    country?: string;
    federation?: string;
  }, token: string) => apiRequest<{
    success: boolean;
    message: string;
    user: {
      id: string;
      email: string;
      role: string;
      name: string;
      country: string | null;
      federation: string | null;
      createdAt: string;
    };
  }>('/admin/create-user', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(userData),
  }),

  // Get all teams
  getTeams: (token: string) => apiRequest<{
    success: boolean;
    data: Array<{
      id: string;
      federation: string;
      country: string;
      manager: string;
      rating: number;
      players: Array<{
        name: string;
        naturalPosition: string;
        isCaptain: boolean;
        ratings: {
          GK: number;
          DF: number;
          MD: number;
          AT: number;
        };
      }>;
      createdAt: string;
    }>;
    count: number;
  }>('/admin/teams', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),

  // Get team by ID
  getTeam: (teamId: string, token: string) => apiRequest<{
    success: boolean;
    data: {
      id: string;
      federation: string;
      country: string;
      manager: string;
      rating: number;
      players: unknown[];
      createdAt: string;
    };
  }>(`/admin/teams/${teamId}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),

  // Delete team
  deleteTeam: (teamId: string, token: string) => apiRequest<{
    success: boolean;
    message: string;
  }>(`/admin/teams/${teamId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),

  // Bulk delete teams
  deleteMultipleTeams: (teamIds: string[], token: string) => apiRequest<{
    success: boolean;
    message: string;
    deletedCount: number;
  }>('/admin/teams/delete-multiple', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ teamIds }),
  }),

  // Reset match results
  resetMatches: (token: string) => apiRequest<{
    success: boolean;
    message: string;
    matchesReset: number;
  }>('/admin/tournament/reset-matches', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),

  // Get admin statistics
  getStats: (token: string) => apiRequest<{
    success: boolean;
    tournament: {
      currentStage: string;
      startDate: string | null;
      champion: string | null;
      totalMatches: number;
      completedMatches: number;
      pendingMatches: number;
      liveMatches: number;
    };
    teams: {
      total: number;
      participating: number;
    };
    users: {
      total: number;
      admins: number;
      federationReps: number;
      viewers: number;
    };
  }>('/admin/stats', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),

  // Get all matches
  getMatches: (token: string) => apiRequest<{
    success: boolean;
    data: Array<{
      id: string;
      homeTeam: string;
      awayTeam: string;
      homeScore: number;
      awayScore: number;
      status: string;
      stage: string;
      roundStage: string;
      winner: string | null;
      date: string;
    }>;
    count: number;
  }>('/admin/matches', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),
};

// Authentication API functions
export const authApi = {
  // Register a new user (Federation Rep)
  register: (userData: {
    email: string;
    password: string;
    role: 'federation_rep';
    name: string;
    country: string;
    federation: string;
  }) => apiRequest<{
    success: boolean;
    message: string;
    user: {
      id: string;
      email: string;
      role: string;
      name: string;
      country: string;
      federation: string;
      createdAt: string;
    };
    token: string;
  }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),

  // Login existing user
  login: (credentials: {
    email: string;
    password: string;
  }) => apiRequest<{
    success: boolean;
    message: string;
    user: {
      id: string;
      email: string;
      role: string;
      name: string;
      country: string;
      federation: string;
      createdAt: string;
    };
    token: string;
  }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),

  // Get current user info
  getMe: (token: string) => apiRequest<{
    success: boolean;
    user: {
      id: string;
      email: string;
      role: string;
      name: string;
      country: string;
      federation: string;
    };
  }>('/auth/me', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),
};

// Team registration API functions
export const teamRegistrationApi = {
  // Register a new team (requires authentication token)
  // Note: Backend expects 'position' field, and generates ratings automatically
  register: (teamData: {
    federation: string;
    country: string;
    manager: string;
    players: Array<{
      name: string;
      position: 'GK' | 'DF' | 'MD' | 'AT';
      isCaptain: boolean;
    }>;
  }, token: string) => apiRequest<{
    id: string;
    federation: string;
    country: string;
    manager: string;
    rating: number;
    players: Array<{
      name: string;
      naturalPosition: 'GK' | 'DF' | 'MD' | 'AT';
      isCaptain: boolean;
      ratings: {
        GK: number;
        DF: number;
        MD: number;
        AT: number;
      };
    }>;
    createdAt: string;
  }>('/teams/register', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(teamData),
  }),

  // Get all registered teams
  getAllRegistered: () => apiRequest<{
    success: boolean;
    data: Array<{
      id: string;
      federation: string;
      country: string;
      manager: string;
      rating: number;
      players: Array<{
        name: string;
        naturalPosition: 'GK' | 'DF' | 'MD' | 'AT';
        isCaptain: boolean;
        ratings: {
          GK: number;
          DF: number;
          MD: number;
          AT: number;
        };
      }>;
      createdAt: string;
    }>;
    count: number;
  }>('/teams/registered'),

  // Get registered team by ID
  getById: (id: string) => apiRequest<{
    success: boolean;
    data: {
      id: string;
      federation: string;
      country: string;
      manager: string;
      rating: number;
      players: Array<{
        name: string;
        naturalPosition: 'GK' | 'DF' | 'MD' | 'AT';
        isCaptain: boolean;
        ratings: {
          GK: number;
          DF: number;
          MD: number;
          AT: number;
        };
      }>;
      createdAt: string;
    };
  }>(`/teams/${id}`),

  // Update team squad
  updateSquad: (teamId: string, players: Array<{
    name: string;
    position: 'GK' | 'DF' | 'MD' | 'AT';
    isCaptain: boolean;
  }>, token: string) => apiRequest<{
    success: boolean;
    message: string;
    team: {
      id: string;
      rating: number;
      players: unknown[];
      updatedAt: string;
    };
  }>(`/teams/${teamId}/squad`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ players }),
  }),

  // Delete team (soft delete)
  deleteTeam: (teamId: string, token: string) => apiRequest<{
    success: boolean;
    message: string;
  }>(`/teams/${teamId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),

  // Reactivate team
  reactivateTeam: (teamId: string, token: string) => apiRequest<{
    success: boolean;
    message: string;
  }>(`/teams/${teamId}/reactivate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),

  // Get authenticated user's team with full details (Federation Rep only)
  getMyTeam: (token: string) => apiRequest<{
    success: boolean;
    data: {
      team: {
        id: string;
        federation: string;
        country: string;
        manager: string;
        rating: number;
        players: Array<{
          name: string;
          naturalPosition: 'GK' | 'DF' | 'MD' | 'AT';
          isCaptain: boolean;
          ratings: {
            GK: number;
            DF: number;
            MD: number;
            AT: number;
          };
        }>;
        createdAt: string;
      };
      matches: {
        upcoming: unknown[];
        completed: unknown[];
        all: unknown[];
      };
      statistics: {
        matchesPlayed: number;
        matchesWon: number;
        matchesLost: number;
        matchesDrawn: number;
        goalsScored: number;
        goalsConceded: number;
        currentPosition: string | null;
      };
      tournamentStage: string;
    };
  }>('/teams/my-team', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),
};

// Federation Dashboard API functions
export const federationApi = {
  // Get team matches by team ID
  getTeamMatches: (teamId: string) => apiRequest<{
    success: boolean;
    data: Array<{
      id: string;
      homeTeam: string;
      awayTeam: string;
      homeScore: number | null;
      awayScore: number | null;
      status: string;
      date: string;
      stage: string;
      winner: string | null;
      roundStage: string | null;
      teamPerspective: {
        isHome: boolean;
        teamScore: number;
        opponentScore: number;
        opponent: string;
        result: 'won' | 'lost' | 'drawn' | null;
        teamGoals: unknown[];
      };
    }>;
    count: number;
    team: {
      id: string;
      country: string;
    };
  }>(`/matches/team/${teamId}`),
};

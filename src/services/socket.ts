import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

class SocketService {
  private socket: Socket | null = null;
  private matchListeners: Map<string, Function[]> = new Map();

  /**
   * Connect to Socket.io server
   */
  connect(userData?: { userId?: string; username?: string; role?: string }) {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return this.socket;
    }

    console.log('Connecting to WebSocket:', SOCKET_URL);
    
    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected:', this.socket?.id);
      
      // Identify user if data provided
      if (userData && this.socket) {
        this.socket.emit('identify', userData);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🔌 WebSocket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error);
    });

    this.socket.on('error', (error) => {
      console.error('❌ WebSocket error:', error);
    });

    return this.socket;
  }

  /**
   * Disconnect from Socket.io server
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.matchListeners.clear();
      console.log('WebSocket disconnected');
    }
  }

  /**
   * Join a match room to receive real-time updates
   */
  joinMatch(matchId: string) {
    if (!this.socket) {
      throw new Error('Socket not connected. Call connect() first.');
    }
    
    console.log('Joining match room:', matchId);
    this.socket.emit('match:join', matchId);
  }

  /**
   * Leave a match room
   */
  leaveMatch(matchId: string) {
    if (!this.socket) return;
    
    console.log('Leaving match room:', matchId);
    this.socket.emit('match:leave', matchId);
    
    // Clean up listeners for this match
    this.matchListeners.delete(matchId);
  }

  /**
   * Listen for match start event
   */
  onMatchStart(callback: (data: MatchStartData) => void) {
    if (!this.socket) return;
    this.socket.on('match:start', callback);
  }

  /**
   * Listen for commentary events
   */
  onCommentary(callback: (data: CommentaryData) => void) {
    if (!this.socket) return;
    this.socket.on('match:commentary', callback);
  }

  /**
   * Listen for goal events
   */
  onGoal(callback: (data: GoalData) => void) {
    if (!this.socket) return;
    this.socket.on('match:goal', callback);
  }

  /**
   * Listen for score updates
   */
  onScoreUpdate(callback: (data: ScoreData) => void) {
    if (!this.socket) return;
    this.socket.on('match:score', callback);
  }

  /**
   * Listen for match end event
   */
  onMatchEnd(callback: (data: MatchEndData) => void) {
    if (!this.socket) return;
    this.socket.on('match:end', callback);
  }

  /**
   * Listen for match joined confirmation
   */
  onMatchJoined(callback: (data: { matchId: string; watcherCount: number }) => void) {
    if (!this.socket) return;
    this.socket.on('match:joined', callback);
  }

  /**
   * Listen for watcher count updates
   */
  onWatcherUpdate(callback: (data: { matchId: string; count: number }) => void) {
    if (!this.socket) return;
    this.socket.on('match:watchers', callback);
  }

  /**
   * Listen for errors
   */
  onError(callback: (data: { matchId: string; error: string }) => void) {
    if (!this.socket) return;
    this.socket.on('match:error', callback);
  }

  /**
   * Remove all event listeners
   */
  removeAllListeners() {
    if (!this.socket) return;
    this.socket.removeAllListeners();
  }

  /**
   * Remove specific event listener
   */
  off(event: string, callback?: Function) {
    if (!this.socket) return;
    if (callback) {
      this.socket.off(event, callback as any);
    } else {
      this.socket.off(event);
    }
  }

  /**
   * Generic method to listen to events
   */
  on(event: string, callback: Function) {
    if (!this.socket) return;
    this.socket.on(event, callback as any);
  }

  /**
   * Generic method to emit events
   */
  emit(event: string, data?: any) {
    if (!this.socket) return;
    this.socket.emit(event, data);
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Get socket instance
   */
  getSocket(): Socket | null {
    return this.socket;
  }
}

// Export types
export interface MatchStartData {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  stage: string;
  timestamp: string;
}

export interface CommentaryData {
  matchId: string;
  minute: number;
  type: string;
  description: string;
  team?: string;
  playerName?: string;
  timestamp: string;
}

export interface GoalData {
  matchId: string;
  minute: number;
  playerName: string;
  team: string;
  type: string;
  homeScore: number;
  awayScore: number;
  timestamp: string;
}

export interface ScoreData {
  matchId: string;
  homeScore: number;
  awayScore: number;
  timestamp: string;
}

export interface MatchEndData {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  winner: string | null;
  status: string;
  timestamp: string;
}

// Create singleton instance and export as named export
export const socketService = new SocketService();


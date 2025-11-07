import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Trophy, Medal, Users, Play as PlayIcon, Loader2, Radio, Clock, CheckCircle, AlertCircle, Shield, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/common/Navbar";
import { toast } from "sonner";
import { socketService } from "@/services/socket";
import { teamRegistrationApi } from "@/services/api";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Match {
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
  matchType: string;
}

interface BracketData {
  tournamentStage: string;
  champion: string | null;
  runnerUp: string | null;
  bracket: {
    quarterFinals: Match[];
    semiFinals: Match[];
    final: Match | null;
  };
  liveMatches: Match[];
}

interface UserTeamData {
  team: {
    id: string;
    country: string;
    federation: string;
    manager: string;
    rating: number;
  };
  matches: {
    upcoming: Match[];
    completed: Match[];
  };
}

const Bracket = () => {
  const [bracketData, setBracketData] = useState<BracketData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [userTeam, setUserTeam] = useState<UserTeamData | null>(null);
  const [isLoadingTeam, setIsLoadingTeam] = useState(false);

  useEffect(() => {
    loadBracketData();
    loadUserTeam();
    
    // Auto-refresh every 30 seconds as fallback
    const refreshInterval = setInterval(() => {
      loadBracketData(true);
    }, 30000);

    // Connect to WebSocket for real-time updates
    socketService.connect();
    
    socketService.on('bracket:update', (data) => {
      console.log('Bracket update received:', data);
      loadBracketData(true);
      toast.info('Bracket updated!');
    });

    socketService.on('match:end', (data) => {
      console.log('Match ended:', data);
      loadBracketData(true);
      toast.success(`Match completed: ${data.homeTeam} vs ${data.awayTeam}`);
    });

    return () => {
      clearInterval(refreshInterval);
      socketService.off('bracket:update');
      socketService.off('match:end');
    };
  }, []);

  const loadBracketData = async (silent = false) => {
    try {
      if (!silent) setIsLoading(true);
      
      const response = await fetch(`${API_BASE}/tournament/public/bracket`);
      const data = await response.json();

      if (data.success) {
        setBracketData(data);
        setLastUpdate(new Date());
        setError(null);
      } else {
        setError(data.error || 'Failed to load bracket');
      }
    } catch (error) {
      console.error('Error loading bracket:', error);
      if (!silent) {
        setError('Failed to load tournament bracket');
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  const loadUserTeam = async () => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (!token || !userData) {
      return; // User not logged in, skip team loading
    }

    try {
      const user = JSON.parse(userData);
      if (user.role !== 'federation_rep') {
        return; // Only federation reps have teams
      }

      setIsLoadingTeam(true);
      const response = await teamRegistrationApi.getMyTeam(token);
      setUserTeam({
        team: response.data.team,
        matches: {
          upcoming: response.data.matches.upcoming as Match[],
          completed: response.data.matches.completed as Match[]
        }
      });
    } catch (error) {
      console.log('User team not found or error loading:', error);
      // Silently fail - user might not have a team yet
    } finally {
      setIsLoadingTeam(false);
    }
  };

  const getStageLabel = (stage: string) => {
    const labels: Record<string, string> = {
      'registration': 'Registration Open',
      'quarter': 'Quarter Finals',
      'semi': 'Semi Finals',
      'final': 'Final',
      'completed': 'Tournament Completed'
    };
    return labels[stage] || stage;
  };

  const getStatusBadge = (match: Match | null) => {
    if (!match) return null;
    
    if (match.status === 'live') {
      return (
        <Badge className="bg-red-500/20 text-red-500 border-red-500/30 animate-pulse">
          <Radio className="w-3 h-3 mr-1" />
          LIVE
        </Badge>
      );
    } else if (match.status === 'completed') {
      return (
        <Badge className="bg-secondary/20 text-secondary border-secondary/30">
          <CheckCircle className="w-3 h-3 mr-1" />
          Completed
        </Badge>
      );
    } else {
      return (
        <Badge variant="outline">
          <Clock className="w-3 h-3 mr-1" />
          Scheduled
        </Badge>
      );
    }
  };

  const renderMatch = (match: Match | null, index: number) => {
    if (!match) {
      return (
        <Card key={index} className="bg-gradient-card border-border/30">
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <span className="text-muted-foreground">TBD</span>
                <span className="text-xl font-bold text-muted-foreground">-</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <span className="text-muted-foreground">TBD</span>
                <span className="text-xl font-bold text-muted-foreground">-</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-border/50 text-center">
              <span className="text-sm text-muted-foreground">Awaiting Previous Results</span>
            </div>
          </CardContent>
        </Card>
      );
    }

    const isLive = match.status === 'live';
    const isCompleted = match.status === 'completed';
    const homeWon = isCompleted && match.homeScore > match.awayScore;
    const awayWon = isCompleted && match.awayScore > match.homeScore;

    return (
      <Link to={`/match/${match.id}`} key={match.id}>
        <Card className={`bg-gradient-card border-border/30 hover-lift transition-smooth ${
          isLive ? 'border-red-500/50 shadow-red-500/20 shadow-card' : ''
        }`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              {getStatusBadge(match)}
              {match.matchType === 'played' && (
                <Badge variant="outline" className="text-xs">
                  <PlayIcon className="w-3 h-3 mr-1" />
                  Live Played
                </Badge>
              )}
            </div>
            
            <div className="space-y-2">
              <div className={`flex items-center justify-between p-3 rounded-lg transition-smooth ${
                homeWon ? 'bg-secondary/20 border border-secondary/40' : 
                isLive ? 'bg-primary/10 border border-primary/30' :
                'bg-muted/50'
              }`}>
                <span className={`font-semibold ${homeWon ? 'text-secondary' : ''}`}>
                  {match.homeTeam}
                </span>
                <span className={`text-xl font-bold ${homeWon ? 'text-secondary' : ''}`}>
                  {match.homeScore}
                </span>
              </div>
              <div className={`flex items-center justify-between p-3 rounded-lg transition-smooth ${
                awayWon ? 'bg-secondary/20 border border-secondary/40' : 
                isLive ? 'bg-primary/10 border border-primary/30' :
                'bg-muted/50'
              }`}>
                <span className={`font-semibold ${awayWon ? 'text-secondary' : ''}`}>
                  {match.awayTeam}
                </span>
                <span className={`text-xl font-bold ${awayWon ? 'text-secondary' : ''}`}>
                  {match.awayScore}
                </span>
              </div>
            </div>
            
            {match.winner && (
              <div className="mt-3 pt-3 border-t border-border/50 text-center">
                <span className="text-sm text-secondary font-semibold">
                  Winner: {match.winner}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </Link>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading tournament bracket...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !bracketData) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <Card className="max-w-md">
            <CardContent className="p-8 text-center">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Error Loading Bracket</h3>
              <p className="text-muted-foreground mb-6">{error || 'Failed to load tournament bracket'}</p>
              <Button onClick={() => loadBracketData()}>Try Again</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-4">
              <Trophy className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Tournament Bracket</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Road to <span className="gradient-text">Championship</span>
            </h1>
            <p className="text-muted-foreground text-lg mb-2">
              Follow the knockout stages to crown Africa's champion
            </p>
            
            {/* Tournament Stage Badge */}
            <div className="mb-6">
              <Badge className="bg-accent/20 text-accent border-accent/30 px-4 py-2">
                {getStageLabel(bracketData.tournamentStage)}
              </Badge>
            </div>

            {/* Live Matches Alert */}
            {bracketData.liveMatches.length > 0 && (
              <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 max-w-md mx-auto">
                <div className="flex items-center justify-center gap-2 text-red-500 font-semibold mb-2">
                  <Radio className="w-5 h-5 animate-pulse" />
                  {bracketData.liveMatches.length} LIVE {bracketData.liveMatches.length === 1 ? 'MATCH' : 'MATCHES'}
                </div>
                <p className="text-sm text-muted-foreground">
                  Click on matches to view live details
                </p>
              </div>
            )}
            
            {/* User Team Info or Join Button */}
            {userTeam ? (
              <div className="max-w-2xl mx-auto mb-6">
                <Card className="bg-gradient-card border-primary/30 shadow-primary">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Shield className="w-8 h-8 text-primary" />
                        <div>
                          <h3 className="text-2xl font-bold gradient-text">{userTeam.team.country}</h3>
                          <p className="text-sm text-muted-foreground">{userTeam.team.federation}</p>
                        </div>
                      </div>
                      <Badge className="bg-primary/20 text-primary border-primary/30 px-4 py-2">
                        Rating: {userTeam.team.rating.toFixed(1)}
                      </Badge>
                    </div>
                    
                    {userTeam.matches.upcoming.length > 0 ? (
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Calendar className="w-4 h-4 text-accent" />
                          <span className="text-sm font-semibold text-accent">Upcoming Fixture{userTeam.matches.upcoming.length > 1 ? 's' : ''}</span>
                        </div>
                        <div className="space-y-2">
                          {userTeam.matches.upcoming.slice(0, 2).map((match) => {
                            const isHome = match.homeTeam === userTeam.team.country;
                            const opponent = isHome ? match.awayTeam : match.homeTeam;
                            return (
                              <div key={match.id} className="p-3 rounded-lg bg-background/50 border border-border/50">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-xs">
                                      {match.stage}
                                    </Badge>
                                    <span className="font-semibold">{userTeam.team.country}</span>
                                    <span className="text-muted-foreground">vs</span>
                                    <span className="font-semibold">{opponent}</span>
                                  </div>
                                  <Badge className="bg-accent/20 text-accent border-accent/30">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {isHome ? 'Home' : 'Away'}
                                  </Badge>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <Link to="/federation/dashboard" className="block mt-3">
                          <Button variant="outline" className="w-full">
                            View Dashboard
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="text-center py-3">
                        <p className="text-sm text-muted-foreground mb-3">
                          No upcoming matches yet. Check back once the tournament starts!
                        </p>
                        <Link to="/federation/dashboard">
                          <Button variant="outline" className="w-full">
                            View Dashboard
                          </Button>
                        </Link>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : !isLoadingTeam && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link to="/federation/register">
                  <Button className="gradient-primary shadow-primary hover:scale-105 transition-bounce gap-2">
                    <Users className="w-5 h-5" />
                    Join Tournament
                  </Button>
                </Link>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-center">
              <Link to="/top-scorers">
                <Button variant="outline" className="border-accent/50 hover:bg-accent/10 hover:border-accent gap-2">
                  <Trophy className="w-5 h-5" />
                  Top Scorers
                </Button>
              </Link>
            </div>

            {/* Last Update Time */}
            <p className="text-xs text-muted-foreground mt-4">
              Last updated: {lastUpdate.toLocaleTimeString()} • Auto-refreshing every 30s
            </p>
          </div>

          {/* Bracket Layout */}
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Quarter Finals */}
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold mb-2">Quarter Finals</h2>
                  <Badge className="bg-secondary/10 border-secondary/30 text-secondary">
                    4 Matches
                  </Badge>
                </div>

                <div className="space-y-4">
                  {bracketData.bracket.quarterFinals.length > 0 ? (
                    bracketData.bracket.quarterFinals.map((match, index) => renderMatch(match, index))
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <p>Bracket not initialized yet</p>
                      <p className="text-sm mt-2">Waiting for admin to start tournament</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Semi Finals */}
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold mb-2">Semi Finals</h2>
                  <Badge className="bg-primary/10 border-primary/30 text-primary">
                    2 Matches
                  </Badge>
                </div>

                <div className="space-y-4 mt-20">
                  {bracketData.bracket.semiFinals.length > 0 ? (
                    bracketData.bracket.semiFinals.map((match, index) => renderMatch(match, index))
                  ) : (
                    [0, 1].map(index => renderMatch(null, index))
                  )}
                </div>
              </div>

              {/* Final */}
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold mb-2">Grand Final</h2>
                  <Badge className="bg-accent/10 border-accent/30 text-accent">
                    <Trophy className="w-3 h-3 mr-1" />
                    Championship
                  </Badge>
                </div>

                <div className="mt-32">
                  {bracketData.bracket.final ? (
                    renderMatch(bracketData.bracket.final, 0)
                  ) : (
                    <Card className="bg-gradient-card border-accent/30 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent" />
                      <CardContent className="p-8 relative z-10">
                        <div className="text-center space-y-4">
                          <Trophy className="w-16 h-16 text-accent mx-auto animate-pulse-glow" />
                          <div className="text-2xl font-bold text-muted-foreground">TBD</div>
                          <div className="text-6xl font-bold text-muted-foreground">VS</div>
                          <div className="text-2xl font-bold text-muted-foreground">TBD</div>
                          <div className="pt-4 border-t border-border/50">
                            <span className="text-sm text-muted-foreground">Awaiting Semi-Final Results</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Champion Display */}
                  <div className="mt-8 text-center">
                    <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-accent/10 border border-accent/30">
                      <Medal className="w-5 h-5 text-accent" />
                      <span className="font-semibold text-accent">2025 Champion</span>
                    </div>
                    <div className="mt-4">
                      {bracketData.champion ? (
                        <div>
                          <div className="text-4xl font-bold text-accent mb-2 animate-pulse">
                            🏆 {bracketData.champion}
                          </div>
                          {bracketData.runnerUp && (
                            <p className="text-sm text-muted-foreground">
                              Runner-up: {bracketData.runnerUp}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="text-3xl font-bold text-muted-foreground">?</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-16 flex flex-wrap justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-500/20 border border-red-500/40 animate-pulse" />
              <span className="text-muted-foreground">Live Match</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-secondary/20 border border-secondary/40" />
              <span className="text-muted-foreground">Winner</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-primary/20 border border-primary/40" />
              <span className="text-muted-foreground">Current Stage</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-muted/50" />
              <span className="text-muted-foreground">Upcoming</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bracket;

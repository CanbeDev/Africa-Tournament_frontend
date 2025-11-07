import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { 
  Shield, Users, Trophy, TrendingUp, Calendar, 
  Target, Award, Edit, ChevronRight, Loader2,
  CheckCircle, XCircle, Clock, Activity, AlertTriangle,
  Zap, Heart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import Navbar from "@/components/common/Navbar";
import { toast } from "sonner";
import { teamRegistrationApi } from "@/services/api";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Player {
  name: string;
  naturalPosition: 'GK' | 'DF' | 'MD' | 'AT';
  isCaptain: boolean;
  ratings: {
    GK: number;
    DF: number;
    MD: number;
    AT: number;
  };
}

interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
  date: string;
  stage: string;
  roundStage: string | null;
  winner: string | null;
  goalScorers?: Array<{
    playerName: string;
    minute: number;
  }>;
}

interface PlayerStats {
  playerName: string;
  position: string;
  matchesPlayed: number;
  totalMinutes: number;
  goals: number;
  assists: number;
  shots: number;
  shotsOnTarget: number;
  xG: number;
  passes: number;
  passAccuracy: number;
  tackles: number;
  interceptions: number;
  fouls: number;
  yellowCards: number;
  redCards: number;
  injuries: number;
  currentlyInjured: boolean;
  averageRating: number;
}

interface TeamData {
  team: {
    id: string;
    federation: string;
    country: string;
    manager: string;
    rating: number;
    players: Player[];
    createdAt: string;
  };
  matches: {
    upcoming: Match[];
    completed: Match[];
    all: Match[];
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
}

const FederationDashboard = () => {
  const navigate = useNavigate();
  const [teamData, setTeamData] = useState<TeamData | null>(null);
  const [playerStats, setPlayerStats] = useState<PlayerStats[]>([]);
  const [loadingPlayerStats, setLoadingPlayerStats] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTeamData();
  }, []);
  
  useEffect(() => {
    if (teamData?.team?.id) {
      loadPlayerStats();
    }
  }, [teamData?.team?.id]);

  const loadTeamData = async () => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    console.log('Dashboard - Loading team data');
    console.log('Dashboard - Token exists:', !!token);
    console.log('Dashboard - User data:', userData);
    
    if (!token) {
      toast.error("Please login to view your dashboard");
      navigate('/federation/register');
      return;
    }

    try {
      setIsLoading(true);
      const response = await teamRegistrationApi.getMyTeam(token);
      console.log('Dashboard - Team loaded successfully:', response.data.team?.country);
      setTeamData(response.data);
    } catch (error) {
      console.error('Error loading team data:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to load team data';
      
      if (errorMessage.includes('No team found')) {
        toast.error("You haven't registered a team yet. Complete the squad builder first.");
        setTimeout(() => navigate('/federation/squad-builder'), 2000);
      } else if (errorMessage.includes('token') || errorMessage.includes('Authentication')) {
        toast.error('Session expired. Please login again.');
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        navigate('/federation/register');
      } else {
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadPlayerStats = async () => {
    if (!teamData?.team?.id) return;
    
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
      setLoadingPlayerStats(true);
      const response = await fetch(`${API_BASE}/teams/${teamData.team.id}/player-stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch player statistics');
      }
      
      const data = await response.json();
      if (data.success) {
        setPlayerStats(data.data.playerStats || []);
      }
    } catch (error) {
      console.error('Error loading player stats:', error);
      // Don't show error toast, just log it
    } finally {
      setLoadingPlayerStats(false);
    }
  };

  const getPositionColor = (position: string) => {
    const colors: Record<string, string> = {
      GK: "bg-accent/20 text-accent border-accent/30",
      DF: "bg-secondary/20 text-secondary border-secondary/30",
      MD: "bg-primary/20 text-primary border-primary/30",
      AT: "bg-destructive/20 text-destructive border-destructive/30",
    };
    return colors[position] || "bg-muted/20 text-muted-foreground";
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

  const getMatchResultBadge = (match: Match, teamCountry: string) => {
    if (match.status !== 'completed') {
      return <Badge variant="outline" className="bg-muted/20"><Clock className="w-3 h-3 mr-1" /> Scheduled</Badge>;
    }

    const isHome = match.homeTeam === teamCountry;
    const teamScore = isHome ? match.homeScore : match.awayScore;
    const opponentScore = isHome ? match.awayScore : match.homeScore;

    if (teamScore === null || opponentScore === null) {
      return <Badge variant="outline">-</Badge>;
    }

    if (teamScore > opponentScore) {
      return <Badge className="bg-secondary/20 text-secondary border-secondary/30"><CheckCircle className="w-3 h-3 mr-1" /> Won</Badge>;
    } else if (teamScore < opponentScore) {
      return <Badge className="bg-destructive/20 text-destructive border-destructive/30"><XCircle className="w-3 h-3 mr-1" /> Lost</Badge>;
    } else {
      return <Badge variant="outline">Draw</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getWinRate = () => {
    if (!teamData || teamData.statistics.matchesPlayed === 0) return 0;
    return Math.round((teamData.statistics.matchesWon / teamData.statistics.matchesPlayed) * 100);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !teamData) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <Card className="max-w-md">
            <CardContent className="p-8 text-center">
              <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Error Loading Dashboard</h3>
              <p className="text-muted-foreground mb-6">{error || 'Failed to load team data'}</p>
              <Button onClick={loadTeamData}>Try Again</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const { team, matches, statistics, tournamentStage } = teamData;
  const canEditSquad = tournamentStage === 'registration';

  // Position breakdown
  const positionCounts = team.players.reduce((acc, player) => {
    acc[player.naturalPosition] = (acc[player.naturalPosition] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-4">
              <Shield className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Federation Dashboard</span>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-2">
                  Welcome, <span className="gradient-text">{team.country}</span>
                </h1>
                <p className="text-muted-foreground text-lg">
                  {team.federation} • Manager: {team.manager}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge className="bg-primary/20 text-primary border-primary/30 px-4 py-2 text-sm">
                  <Activity className="w-4 h-4 mr-2" />
                  {getStageLabel(tournamentStage)}
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Statistics Overview */}
              <Card className="bg-gradient-card border-primary/30 shadow-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-primary" />
                    Team Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">{statistics.matchesPlayed}</div>
                      <div className="text-sm text-muted-foreground">Matches Played</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-secondary">{statistics.matchesWon}</div>
                      <div className="text-sm text-muted-foreground">Wins</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-accent">{statistics.goalsScored}</div>
                      <div className="text-sm text-muted-foreground">Goals Scored</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold">{getWinRate()}%</div>
                      <div className="text-sm text-muted-foreground">Win Rate</div>
                    </div>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Losses:</span>
                      <span className="font-semibold">{statistics.matchesLost}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Draws:</span>
                      <span className="font-semibold">{statistics.matchesDrawn}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Goals Conceded:</span>
                      <span className="font-semibold">{statistics.goalsConceded}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Goal Difference:</span>
                      <span className={`font-semibold ${statistics.goalsScored - statistics.goalsConceded >= 0 ? 'text-secondary' : 'text-destructive'}`}>
                        {statistics.goalsScored - statistics.goalsConceded > 0 ? '+' : ''}{statistics.goalsScored - statistics.goalsConceded}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Upcoming Matches */}
              {matches.upcoming.length > 0 && (
                <Card className="bg-gradient-card border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-accent" />
                      Upcoming Matches
                    </CardTitle>
                    <CardDescription>Your scheduled matches</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {matches.upcoming.map((match) => {
                      const isHome = match.homeTeam === team.country;
                      const opponent = isHome ? match.awayTeam : match.homeTeam;
                      
                      return (
                        <div key={match.id} className="p-4 rounded-lg bg-background/50 hover:bg-background/80 transition-smooth border border-border/50">
                          <div className="flex items-center justify-between mb-2">
                            <Badge className={getPositionColor('MD')}>
                              {match.roundStage || match.stage}
                            </Badge>
                            <span className="text-sm text-muted-foreground">{formatDate(match.date)}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="text-center">
                                <div className="font-semibold">{isHome ? team.country : opponent}</div>
                                <div className="text-sm text-muted-foreground">{isHome ? 'Home' : 'Away'}</div>
                              </div>
                              <span className="text-2xl font-bold text-muted-foreground">VS</span>
                              <div className="text-center">
                                <div className="font-semibold">{isHome ? opponent : team.country}</div>
                                <div className="text-sm text-muted-foreground">{isHome ? 'Away' : 'Home'}</div>
                              </div>
                            </div>
                            <Badge variant="outline" className="bg-accent/20 text-accent border-accent/30">
                              <Clock className="w-3 h-3 mr-1" />
                              Scheduled
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}

              {/* Completed Matches */}
              <Card className="bg-gradient-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-secondary" />
                    Match History
                  </CardTitle>
                  <CardDescription>
                    {matches.completed.length > 0 ? 'Your completed matches' : 'No matches completed yet'}
                  </CardDescription>
                </CardHeader>
                {matches.completed.length > 0 && (
                  <CardContent className="space-y-3">
                    {matches.completed.slice(0, 5).map((match) => {
                      const isHome = match.homeTeam === team.country;
                      const opponent = isHome ? match.awayTeam : match.homeTeam;
                      const teamScore = isHome ? match.homeScore : match.awayScore;
                      const opponentScore = isHome ? match.awayScore : match.homeScore;
                      
                      return (
                        <div key={match.id} className="p-4 rounded-lg bg-background/50 hover:bg-background/80 transition-smooth border border-border/50">
                          <div className="flex items-center justify-between mb-3">
                            <Badge className={getPositionColor('DF')}>
                              {match.roundStage || match.stage}
                            </Badge>
                            <div className="flex items-center gap-2">
                              {getMatchResultBadge(match, team.country)}
                              <span className="text-sm text-muted-foreground">{formatDate(match.date)}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 flex-1">
                              <div className="text-center flex-1">
                                <div className="font-semibold mb-1">{match.homeTeam}</div>
                                <div className={`text-3xl font-bold ${isHome ? 'text-primary' : 'text-muted-foreground'}`}>
                                  {match.homeScore ?? '-'}
                                </div>
                              </div>
                              <div className="text-muted-foreground font-bold">-</div>
                              <div className="text-center flex-1">
                                <div className="font-semibold mb-1">{match.awayTeam}</div>
                                <div className={`text-3xl font-bold ${!isHome ? 'text-primary' : 'text-muted-foreground'}`}>
                                  {match.awayScore ?? '-'}
                                </div>
                              </div>
                            </div>
                            <Link to={`/simulate?matchId=${match.id}`}>
                              <Button variant="ghost" size="sm">
                                <ChevronRight className="w-4 h-4" />
                              </Button>
                            </Link>
                          </div>
                          
                          {match.goalScorers && match.goalScorers.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-border/50">
                              <div className="text-xs text-muted-foreground mb-1">Goal Scorers:</div>
                              <div className="flex flex-wrap gap-2">
                                {match.goalScorers.slice(0, 3).map((scorer, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {scorer.playerName} {scorer.minute}'
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    
                    {matches.completed.length > 5 && (
                      <div className="text-center pt-2">
                        <Button variant="outline" size="sm">
                          View All {matches.completed.length} Matches
                        </Button>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
              
              {/* Player Statistics */}
              <Card className="bg-gradient-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" />
                    Player Statistics
                  </CardTitle>
                  <CardDescription>
                    Individual performance across all matches
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingPlayerStats ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : playerStats.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      <p>No player statistics available yet.</p>
                      <p className="text-sm mt-2">Statistics will appear after your team plays matches.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/50">
                            <th className="text-left py-3 px-2 font-semibold">Player</th>
                            <th className="text-center py-3 px-2 font-semibold">Pos</th>
                            <th className="text-center py-3 px-2 font-semibold">MP</th>
                            <th className="text-center py-3 px-2 font-semibold">Min</th>
                            <th className="text-center py-3 px-2 font-semibold">G</th>
                            <th className="text-center py-3 px-2 font-semibold">A</th>
                            <th className="text-center py-3 px-2 font-semibold">xG</th>
                            <th className="text-center py-3 px-2 font-semibold text-yellow-500">YC</th>
                            <th className="text-center py-3 px-2 font-semibold text-red-500">RC</th>
                            <th className="text-center py-3 px-2 font-semibold">Rating</th>
                            <th className="text-center py-3 px-2 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {playerStats.map((player, idx) => (
                            <tr key={idx} className="border-b border-border/30 hover:bg-muted/20">
                              <td className="py-3 px-2">
                                <div className="font-medium">{player.playerName}</div>
                              </td>
                              <td className="text-center py-3 px-2">
                                <Badge variant="outline" className={getPositionColor(player.position)}>
                                  {player.position}
                                </Badge>
                              </td>
                              <td className="text-center py-3 px-2">{player.matchesPlayed}</td>
                              <td className="text-center py-3 px-2 text-muted-foreground">{player.totalMinutes}</td>
                              <td className="text-center py-3 px-2 font-semibold">
                                {player.goals > 0 && <span className="text-accent">{player.goals}</span>}
                                {player.goals === 0 && <span className="text-muted-foreground">-</span>}
                              </td>
                              <td className="text-center py-3 px-2">
                                {player.assists > 0 && <span className="text-primary">{player.assists}</span>}
                                {player.assists === 0 && <span className="text-muted-foreground">-</span>}
                              </td>
                              <td className="text-center py-3 px-2 text-muted-foreground">{player.xG}</td>
                              <td className="text-center py-3 px-2">
                                {player.yellowCards > 0 && (
                                  <Badge variant="outline" className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
                                    {player.yellowCards}
                                  </Badge>
                                )}
                                {player.yellowCards === 0 && <span className="text-muted-foreground">-</span>}
                              </td>
                              <td className="text-center py-3 px-2">
                                {player.redCards > 0 && (
                                  <Badge variant="outline" className="bg-red-500/20 text-red-500 border-red-500/30">
                                    {player.redCards}
                                  </Badge>
                                )}
                                {player.redCards === 0 && <span className="text-muted-foreground">-</span>}
                              </td>
                              <td className="text-center py-3 px-2">
                                <Badge variant="outline" className={
                                  player.averageRating >= 8 ? 'bg-secondary/20 text-secondary border-secondary/30' :
                                  player.averageRating >= 7 ? 'bg-primary/20 text-primary border-primary/30' :
                                  'bg-muted/20 text-muted-foreground'
                                }>
                                  {player.averageRating.toFixed(1)}
                                </Badge>
                              </td>
                              <td className="text-center py-3 px-2">
                                {player.currentlyInjured ? (
                                  <Badge variant="destructive" className="gap-1">
                                    <AlertTriangle className="w-3 h-3" />
                                    Injured
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="bg-secondary/20 text-secondary border-secondary/30 gap-1">
                                    <Heart className="w-3 h-3" />
                                    Fit
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      
                      <div className="mt-4 pt-4 border-t border-border/50">
                        <div className="grid grid-cols-3 gap-4 text-xs text-muted-foreground">
                          <div>
                            <span className="font-semibold">MP:</span> Matches Played
                            <br />
                            <span className="font-semibold">Min:</span> Minutes Played
                            <br />
                            <span className="font-semibold">G:</span> Goals
                          </div>
                          <div>
                            <span className="font-semibold">A:</span> Assists
                            <br />
                            <span className="font-semibold">xG:</span> Expected Goals
                            <br />
                            <span className="font-semibold">YC:</span> Yellow Cards
                          </div>
                          <div>
                            <span className="font-semibold">RC:</span> Red Cards
                            <br />
                            <span className="font-semibold">Rating:</span> Average Match Rating
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Team Info Card */}
              <Card className="bg-gradient-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    Team Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Team Rating</div>
                    <div className="flex items-center gap-3">
                      <div className="text-3xl font-bold text-primary">{team.rating.toFixed(1)}</div>
                      <Progress value={team.rating} className="flex-1" />
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Squad Size</div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="font-semibold">{team.players.length} Players</span>
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Captain</div>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-accent" />
                      <span className="font-semibold">
                        {team.players.find(p => p.isCaptain)?.name || 'Not assigned'}
                      </span>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  {canEditSquad && (
                    <Link to={`/federation/edit-squad/${team.id}`}>
                      <Button className="w-full gradient-secondary" size="lg">
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Squad
                      </Button>
                    </Link>
                  )}
                  
                  {!canEditSquad && (
                    <div className="p-3 rounded-lg bg-muted/20 border border-border/50 text-center">
                      <p className="text-sm text-muted-foreground">
                        Squad editing is locked during tournament
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Position Breakdown */}
              <Card className="bg-gradient-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-secondary" />
                    Position Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(['GK', 'DF', 'MD', 'AT'] as const).map((position) => (
                    <div key={position}>
                      <div className="flex justify-between mb-2">
                        <Badge className={getPositionColor(position)}>{position}</Badge>
                        <span className="text-sm font-semibold">{positionCounts[position] || 0} players</span>
                      </div>
                      <Progress 
                        value={(positionCounts[position] || 0) / team.players.length * 100} 
                        className="h-2" 
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="bg-gradient-card border-border/50">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Link to="/bracket">
                    <Button variant="outline" className="w-full justify-start" size="lg">
                      <Trophy className="w-4 h-4 mr-2" />
                      View Bracket
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button variant="outline" className="w-full justify-start" size="lg">
                      <Activity className="w-4 h-4 mr-2" />
                      Tournament Home
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FederationDashboard;


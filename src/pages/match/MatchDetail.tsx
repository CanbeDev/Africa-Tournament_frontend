import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  Trophy, Clock, Target, Activity, Users, TrendingUp,
  ArrowLeft, Play, Share2, Calendar, Award, Zap, 
  Loader2, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import Navbar from "@/components/common/Navbar";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface GoalScorer {
  playerName: string;
  minute: number;
  type: 'normal' | 'penalty' | 'own-goal';
  team: string;
}

interface CommentaryEvent {
  minute: number;
  type: string;
  team: string | null;
  playerName: string | null;
  description: string;
}

interface MatchStatistics {
  possession: { home: number; away: number };
  shots: { home: number; away: number };
  shotsOnTarget: { home: number; away: number };
  corners: { home: number; away: number };
  fouls: { home: number; away: number };
  yellowCards: { home: number; away: number };
  redCards: { home: number; away: number };
  passAccuracy: { home: number; away: number };
}

interface MatchDetail {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  status: string;
  date: string;
  stage: string;
  roundStage: string;
  winner: string | null;
  matchType: 'played' | 'simulated';
  goalScorers: GoalScorer[];
  commentary: CommentaryEvent[];
  statistics: MatchStatistics;
  squads: {
    home: {
      federation: string;
      manager: string;
      rating: number;
      players: any[];
    } | null;
    away: {
      federation: string;
      manager: string;
      rating: number;
      players: any[];
    } | null;
  };
  createdAt: string;
  updatedAt: string;
}

const MatchDetailPage = () => {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMatchDetails();
  }, [matchId]);

  const loadMatchDetails = async () => {
    if (!matchId) {
      setError('No match ID provided');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE}/matches/${matchId}/details`);
      const data = await response.json();

      if (data.success) {
        setMatch(data.data);
      } else {
        setError(data.error || 'Failed to load match details');
      }
    } catch (error) {
      console.error('Error loading match details:', error);
      setError('Failed to load match details');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStageLabel = (stage: string) => {
    const labels: Record<string, string> = {
      'quarter': 'Quarter Final',
      'semi': 'Semi Final',
      'final': 'Final'
    };
    return labels[stage] || stage;
  };

  const shareMatch = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('Match link copied to clipboard!');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading match details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !match) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <Card className="max-w-md">
            <CardContent className="p-8 text-center">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Match Not Found</h3>
              <p className="text-muted-foreground mb-6">{error || 'The match you are looking for does not exist'}</p>
              <Button onClick={() => navigate('/bracket')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                View Bracket
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const homeGoals = match.goalScorers.filter(g => g.team === match.homeTeam);
  const awayGoals = match.goalScorers.filter(g => g.team === match.awayTeam);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Back Button */}
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          {/* Match Header */}
          <Card className="bg-gradient-card border-primary/30 shadow-primary mb-6">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <Badge className="bg-primary/20 text-primary border-primary/30">
                    {getStageLabel(match.roundStage || match.stage)}
                  </Badge>
                  <Badge variant="outline">
                    {match.matchType === 'played' ? (
                      <><Play className="w-3 h-3 mr-1" /> Live Played</>
                    ) : (
                      <><Zap className="w-3 h-3 mr-1" /> Simulated</>
                    )}
                  </Badge>
                  {match.status === 'completed' && (
                    <Badge className="bg-secondary/20 text-secondary border-secondary/30">
                      <Trophy className="w-3 h-3 mr-1" /> Completed
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  {formatDate(match.date)}
                </div>
              </div>

              {/* Score Display */}
              <div className="grid grid-cols-3 gap-8 items-center mb-6">
                <div className="text-center">
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">{match.homeTeam}</h2>
                  {match.squads.home && (
                    <div className="text-sm text-muted-foreground">
                      <p>Manager: {match.squads.home.manager}</p>
                      <p>Rating: {match.squads.home.rating.toFixed(1)}</p>
                    </div>
                  )}
                </div>

                <div className="text-center">
                  <div className="text-5xl md:text-6xl font-bold gradient-text mb-2">
                    {match.homeScore} - {match.awayScore}
                  </div>
                  {match.winner && (
                    <Badge className="bg-accent/20 text-accent border-accent/30">
                      <Award className="w-3 h-3 mr-1" />
                      Winner: {match.winner}
                    </Badge>
                  )}
                </div>

                <div className="text-center">
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">{match.awayTeam}</h2>
                  {match.squads.away && (
                    <div className="text-sm text-muted-foreground">
                      <p>Manager: {match.squads.away.manager}</p>
                      <p>Rating: {match.squads.away.rating.toFixed(1)}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Share Button */}
              <div className="flex justify-center">
                <Button variant="outline" onClick={shareMatch} size="sm">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Match
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Goal Scorers */}
              {match.goalScorers.length > 0 && (
                <Card className="bg-gradient-card border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-accent" />
                      Goal Scorers
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">{match.homeTeam}</h4>
                      {homeGoals.length > 0 ? (
                        <div className="space-y-2">
                          {homeGoals.map((goal, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 rounded bg-background/50">
                              <span className="font-medium">{goal.playerName}</span>
                              <div className="flex items-center gap-2">
                                {goal.type === 'penalty' && (
                                  <Badge variant="outline" className="text-xs">Penalty</Badge>
                                )}
                                {goal.type === 'own-goal' && (
                                  <Badge variant="destructive" className="text-xs">Own Goal</Badge>
                                )}
                                <span className="text-sm text-muted-foreground">{goal.minute}'</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No goals</p>
                      )}
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-semibold mb-2">{match.awayTeam}</h4>
                      {awayGoals.length > 0 ? (
                        <div className="space-y-2">
                          {awayGoals.map((goal, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 rounded bg-background/50">
                              <span className="font-medium">{goal.playerName}</span>
                              <div className="flex items-center gap-2">
                                {goal.type === 'penalty' && (
                                  <Badge variant="outline" className="text-xs">Penalty</Badge>
                                )}
                                {goal.type === 'own-goal' && (
                                  <Badge variant="destructive" className="text-xs">Own Goal</Badge>
                                )}
                                <span className="text-sm text-muted-foreground">{goal.minute}'</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No goals</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Match Timeline / Commentary */}
              {match.commentary.length > 0 && match.matchType === 'played' && (
                <Card className="bg-gradient-card border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-primary" />
                      Match Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {match.commentary.map((event, idx) => (
                        <div key={idx} className="flex gap-3 p-3 rounded bg-background/50 hover:bg-background/80 transition-smooth">
                          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-primary">{event.minute}'</span>
                              <Badge variant="outline" className="text-xs">{event.type}</Badge>
                              {event.team && (
                                <span className="text-sm font-medium">{event.team}</span>
                              )}
                            </div>
                            <p className="text-sm">{event.description}</p>
                            {event.playerName && (
                              <p className="text-xs text-muted-foreground mt-1">{event.playerName}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar - Statistics */}
            <div className="space-y-6">
              <Card className="bg-gradient-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-secondary" />
                    Match Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Possession */}
                  <div>
                    <div className="flex justify-between mb-2 text-sm">
                      <span className="font-semibold">{match.homeTeam}</span>
                      <span className="text-muted-foreground">Possession</span>
                      <span className="font-semibold">{match.awayTeam}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">{match.statistics.possession.home}%</span>
                      <Progress value={match.statistics.possession.home} className="flex-1 h-2" />
                      <span className="text-xs font-bold">{match.statistics.possession.away}%</span>
                    </div>
                  </div>

                  <Separator />

                  {/* Shots */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="font-bold">{match.statistics.shots.home}</span>
                      <span className="text-muted-foreground">Shots</span>
                      <span className="font-bold">{match.statistics.shots.away}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="font-bold">{match.statistics.shotsOnTarget.home}</span>
                      <span className="text-muted-foreground">Shots on Target</span>
                      <span className="font-bold">{match.statistics.shotsOnTarget.away}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="font-bold">{match.statistics.corners.home}</span>
                      <span className="text-muted-foreground">Corners</span>
                      <span className="font-bold">{match.statistics.corners.away}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="font-bold">{match.statistics.fouls.home}</span>
                      <span className="text-muted-foreground">Fouls</span>
                      <span className="font-bold">{match.statistics.fouls.away}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-yellow-500">{match.statistics.yellowCards.home}</span>
                      <span className="text-muted-foreground">Yellow Cards</span>
                      <span className="font-bold text-yellow-500">{match.statistics.yellowCards.away}</span>
                    </div>

                    {(match.statistics.redCards.home > 0 || match.statistics.redCards.away > 0) && (
                      <div className="flex justify-between text-sm">
                        <span className="font-bold text-red-500">{match.statistics.redCards.home}</span>
                        <span className="text-muted-foreground">Red Cards</span>
                        <span className="font-bold text-red-500">{match.statistics.redCards.away}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-sm">
                      <span className="font-bold">{match.statistics.passAccuracy.home}%</span>
                      <span className="text-muted-foreground">Pass Accuracy</span>
                      <span className="font-bold">{match.statistics.passAccuracy.away}%</span>
                    </div>
                  </div>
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
                      View Full Bracket
                    </Button>
                  </Link>
                  {match.matchType === 'played' && (
                    <Link to={`/simulate?matchId=${match.id}`}>
                      <Button variant="outline" className="w-full justify-start" size="lg">
                        <Play className="w-4 h-4 mr-2" />
                        Watch Replay
                      </Button>
                    </Link>
                  )}
                  <Link to="/">
                    <Button variant="outline" className="w-full justify-start" size="lg">
                      <Users className="w-4 h-4 mr-2" />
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

export default MatchDetailPage;


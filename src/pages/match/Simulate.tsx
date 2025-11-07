import { useState, useEffect, useRef } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Play, Wifi, WifiOff, ChevronLeft, List, Loader2, Users, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/common/Navbar";
import { toast } from "sonner";
import { socketService, CommentaryData, GoalData, MatchEndData } from "@/services/socket";

interface CommentaryEvent {
  id: string;
  minute: number;
  type: string;
  description: string;
  team?: string;
  playerName?: string;
  timestamp: string;
}

const Simulate = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const matchId = searchParams.get('matchId');
  
  const [isConnected, setIsConnected] = useState(false);
  const [isMatchLive, setIsMatchLive] = useState(false);
  const [watcherCount, setWatcherCount] = useState(0);
  const [isStarting, setIsStarting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [homeTeam, setHomeTeam] = useState('Team A');
  const [awayTeam, setAwayTeam] = useState('Team B');
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [minute, setMinute] = useState(0);
  const [stage, setStage] = useState('Quarter Final');
  const [winner, setWinner] = useState<string | null>(null);
  
  const [commentary, setCommentary] = useState<CommentaryEvent[]>([]);
  const commentaryEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new commentary arrives
  useEffect(() => {
    commentaryEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [commentary]);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!matchId) {
      toast.error('No match ID provided');
      setIsLoading(false);
      return;
    }

    // Connect to WebSocket
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    socketService.connect({
      userId: user.id,
      username: user.username || 'Guest',
      role: user.role
    });

    // Set up event listeners
    socketService.onMatchStart((data) => {
      console.log('Match started:', data);
      setHomeTeam(data.homeTeam);
      setAwayTeam(data.awayTeam);
      setStage(data.stage);
      setIsMatchLive(true);
      setHomeScore(0);
      setAwayScore(0);
      setMinute(0);
      toast.success(`Match started: ${data.homeTeam} vs ${data.awayTeam}`);
    });

    socketService.onCommentary((data: CommentaryData) => {
      console.log('Commentary:', data);
      setMinute(data.minute);
      setCommentary(prev => [...prev, {
        id: `${data.timestamp}_${data.minute}`,
        minute: data.minute,
        type: data.type,
        description: data.description,
        team: data.team,
        playerName: data.playerName,
        timestamp: data.timestamp
      }]);
    });

    socketService.onGoal((data: GoalData) => {
      console.log('GOAL!', data);
      setHomeScore(data.homeScore);
      setAwayScore(data.awayScore);
      toast.success(`⚽ GOAL! ${data.playerName} (${data.team}) - ${data.minute}'`, {
        duration: 5000
      });
    });

    socketService.onScoreUpdate((data) => {
      console.log('Score update:', data);
      setHomeScore(data.homeScore);
      setAwayScore(data.awayScore);
    });

    socketService.onMatchEnd((data: MatchEndData) => {
      console.log('Match ended:', data);
      setIsMatchLive(false);
      setWinner(data.winner);
      toast.success(`🏁 Full Time: ${data.homeTeam} ${data.homeScore}-${data.awayScore} ${data.awayTeam}`, {
        duration: 8000
      });
    });

    socketService.onMatchJoined((data) => {
      console.log('Joined match room:', data);
      setIsConnected(true);
      setWatcherCount(data.watcherCount);
      toast.success(`Connected! ${data.watcherCount} viewer(s) watching`);
    });

    socketService.onWatcherUpdate((data) => {
      console.log('Watcher count updated:', data);
      setWatcherCount(data.count);
    });

    socketService.onError((data) => {
      console.error('Match error:', data);
      toast.error(`Error: ${data.error}`);
    });

    // Join match room
    socketService.joinMatch(matchId);

    // Fetch match details
    fetchMatchDetails();

    // Cleanup on unmount
    return () => {
      if (matchId) {
        socketService.leaveMatch(matchId);
      }
      socketService.removeAllListeners();
    };
  }, [matchId]);

  // Fetch match details from API
  const fetchMatchDetails = async () => {
    if (!matchId) return;

    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`${import.meta.env.VITE_API_URL}/matches/${matchId}/status`);

      if (!response.ok) {
        throw new Error('Failed to fetch match details');
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to load match details');
      }

      setHomeTeam(data.match.homeTeam);
      setAwayTeam(data.match.awayTeam);
      setHomeScore(data.match.homeScore || 0);
      setAwayScore(data.match.awayScore || 0);
      setStage(data.match.stage);
      setIsMatchLive(data.isLive);
      setWatcherCount(data.watchers);
      setWinner(data.match.winner);

      if (data.match.status === 'completed') {
        fetchMatchCommentary();
      }
    } catch (err) {
      console.error('Failed to fetch match details:', err);
      const message = err instanceof Error ? err.message : 'Failed to load match details';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch match commentary for completed matches
  const fetchMatchCommentary = async () => {
    if (!matchId) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/matches/${matchId}`);
      const data = await response.json();
      
      if (data.success && data.data.commentary) {
        setCommentary(data.data.commentary.map((c: any) => ({
          id: `${c.minute}_${c.type}`,
          minute: c.minute,
          type: c.type,
          description: c.description,
          team: c.team,
          playerName: c.playerName,
          timestamp: new Date().toISOString()
        })));
        setMinute(90);
      }
    } catch (error) {
      console.error('Failed to fetch commentary:', error);
    }
  };

  // Start match simulation
  const handleStartMatch = async () => {
    if (!matchId) {
      toast.error('No match ID provided');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('You must be logged in as admin to start matches');
      return;
    }

    try {
      setIsStarting(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/matches/start/${matchId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        toast.success('Match simulation started! Watch the live commentary below.');
      } else {
        toast.error(data.error || 'Failed to start match');
      }
    } catch (error) {
      console.error('Failed to start match:', error);
      toast.error('Failed to start match simulation');
    } finally {
      setIsStarting(false);
    }
  };

  if (!matchId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">No match selected</p>
          <Button onClick={() => navigate('/bracket')}>
            Go to Bracket
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <Card className="max-w-md">
            <CardContent className="p-8 text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
              <div>
                <h3 className="text-xl font-bold mb-2">Unable to load match</h3>
                <p className="text-muted-foreground">{error}</p>
              </div>
              <Button onClick={() => fetchMatchDetails()} className="w-full">
                Try Again
              </Button>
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
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Match Header */}
          <div className="mb-8">
            {/* Navigation Controls */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(-1)}
                  className="gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </Button>
                <Link to="/bracket">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <List className="w-4 h-4" />
                    View Bracket
                  </Button>
                </Link>
              </div>

              {/* Connection Status */}
              <div className="flex items-center gap-4">
                <Badge variant={isConnected ? "default" : "destructive"} className="gap-2">
                  {isConnected ? (
                    <>
                      <Wifi className="w-3 h-3" />
                      Connected
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3 h-3" />
                      Disconnected
                    </>
                  )}
                </Badge>
                <Badge variant="outline" className="gap-2">
                  <Users className="w-3 h-3" />
                  {watcherCount} watching
                </Badge>
              </div>
            </div>
            
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 ${
              isMatchLive 
                ? 'bg-destructive/20 border border-destructive/50' 
                : 'bg-muted border border-border'
            }`}>
              {isMatchLive && <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />}
              <span className={`text-sm font-bold ${isMatchLive ? 'text-destructive' : 'text-muted-foreground'}`}>
                {isMatchLive ? 'LIVE' : winner ? 'COMPLETED' : 'NOT STARTED'}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {stage} <span className="gradient-text">Match</span>
            </h1>

            {/* Start Match Button (Admin Only) */}
            {!isMatchLive && !winner && (
              <div className="mt-4">
                <Button
                  onClick={handleStartMatch}
                  disabled={isStarting || !isConnected}
                  size="lg"
                  className="gradient-primary shadow-primary"
                >
                  {isStarting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Starting Match...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 mr-2" />
                      Start Match Simulation
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Match View */}
            <div className="lg:col-span-2 space-y-6">
              {/* Scoreboard */}
              <Card className="bg-gradient-card border-primary/30 shadow-primary">
                <CardContent className="p-8">
                  <div className="grid grid-cols-3 gap-6 items-center">
                    {/* Home Team */}
                    <div className="text-center">
                      <div className="text-5xl mb-3">🏴</div>
                      <div className="text-2xl font-bold mb-2">{homeTeam}</div>
                      <div className="text-6xl font-bold gradient-text">{homeScore}</div>
                    </div>

                    {/* Match Info */}
                    <div className="text-center space-y-4">
                      <div className="text-sm text-muted-foreground">Match Time</div>
                      <div className="text-5xl font-bold">{minute}'</div>
                      <Progress value={(minute / 90) * 100} className="h-2" />
                      
                      {winner && (
                        <Badge className="text-lg px-6 py-2">
                          Winner: {winner}
                        </Badge>
                      )}
                    </div>

                    {/* Away Team */}
                    <div className="text-center">
                      <div className="text-5xl mb-3">🏴</div>
                      <div className="text-2xl font-bold mb-2">{awayTeam}</div>
                      <div className="text-6xl font-bold gradient-text">{awayScore}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Commentary Feed */}
              <Card className="bg-gradient-card border-border/50">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${isMatchLive ? 'bg-destructive animate-pulse' : 'bg-muted'}`} />
                    Live Commentary
                  </h3>
                  
                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                    {commentary.slice().reverse().map((event) => (
                      <div 
                        key={event.id}
                        className={`p-4 rounded-lg transition-all animate-fade-in ${
                          event.type === 'goal' 
                            ? 'bg-primary/20 border-l-4 border-primary shadow-lg' 
                            : event.type === 'halftime' || event.type === 'fulltime'
                            ? 'bg-accent/20 border-l-4 border-accent'
                            : 'bg-background/50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <Badge 
                            variant={event.type === 'goal' ? 'default' : 'outline'} 
                            className="text-xs shrink-0"
                          >
                            {event.minute}'
                          </Badge>
                          <p className={`flex-1 ${
                            event.type === 'goal' 
                              ? 'font-bold text-primary text-lg' 
                              : event.type === 'halftime' || event.type === 'fulltime'
                              ? 'font-semibold text-accent'
                              : 'text-foreground'
                          }`}>
                            {event.description}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={commentaryEndRef} />
                    
                    {commentary.length === 0 && (
                      <div className="text-center text-muted-foreground py-12">
                        {!isConnected ? (
                          <>
                            <WifiOff className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>Connecting to live stream...</p>
                          </>
                        ) : isMatchLive ? (
                          <>
                            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin" />
                            <p>Waiting for match events...</p>
                          </>
                        ) : (
                          <>
                            <Play className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>Match not started yet</p>
                            <p className="text-sm mt-2">Click "Start Match Simulation" to begin</p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Match Info Sidebar */}
            <div className="space-y-6">
              {/* Match Details */}
              <Card className="bg-gradient-card border-border/50">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold mb-4">Match Details</h3>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-muted-foreground">Match ID</div>
                      <div className="text-sm font-mono break-all">{matchId}</div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-muted-foreground">Stage</div>
                      <div className="font-semibold">{stage}</div>
                    </div>

                    <div>
                      <div className="text-sm text-muted-foreground">Status</div>
                      <Badge variant={isMatchLive ? "destructive" : winner ? "secondary" : "outline"}>
                        {isMatchLive ? 'Live' : winner ? 'Completed' : 'Scheduled'}
                      </Badge>
                    </div>

                    <div>
                      <div className="text-sm text-muted-foreground">Viewers</div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span className="font-semibold">{watcherCount}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Match Stats */}
              <Card className="bg-gradient-card border-border/50">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold mb-4">Match Statistics</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Score</span>
                        <span className="font-bold">{homeScore} - {awayScore}</span>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Events</span>
                        <span className="font-bold">{commentary.length}</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Time Played</span>
                        <span className="font-bold">{minute} / 90 min</span>
                      </div>
                      <Progress value={(minute / 90) * 100} className="h-1" />
                    </div>

                    {winner && (
                      <div className="pt-4 border-t">
                        <div className="text-sm text-muted-foreground mb-1">Winner</div>
                        <div className="text-lg font-bold text-primary">🏆 {winner}</div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simulate;

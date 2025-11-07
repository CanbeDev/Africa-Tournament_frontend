import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Shield, Users, Star, Sparkles, ArrowLeft, Save, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import Navbar from "@/components/common/Navbar";
import { generateSquad, calculateTeamRating } from "@/utils/playerGenerator";
import { Player, PlayerPosition } from "@/types";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const EditSquad = () => {
  const navigate = useNavigate();
  const { teamId } = useParams<{ teamId: string }>();
  const [squad, setSquad] = useState<Player[]>([]);
  const [captainId, setCaptainId] = useState<string>("");
  const [teamRating, setTeamRating] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [teamData, setTeamData] = useState<any>(null);
  const [canEdit, setCanEdit] = useState(true);
  const [tournamentStage, setTournamentStage] = useState('registration');

  const token = localStorage.getItem('authToken') || localStorage.getItem('token');

  useEffect(() => {
    loadTeamData();
    checkTournamentStage();
  }, [teamId]);

  const loadTeamData = async () => {
    if (!teamId) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/admin/teams/${teamId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        setTeamData(data.data);
        
        // Convert backend players to frontend Player format
        const loadedSquad: Player[] = data.data.players.map((p: any, index: number) => ({
          id: `player_${index}`,
          name: p.name,
          naturalPosition: p.naturalPosition as PlayerPosition,
          isCaptain: p.isCaptain,
          ratings: p.ratings
        }));

        setSquad(loadedSquad);
        
        const captain = loadedSquad.find(p => p.isCaptain);
        if (captain) setCaptainId(captain.id);
        
        const rating = calculateTeamRating(loadedSquad);
        setTeamRating(rating);
      } else {
        toast.error('Failed to load team data');
        navigate('/');
      }
    } catch (error) {
      console.error('Failed to load team:', error);
      toast.error('Failed to load team data');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const checkTournamentStage = async () => {
    try {
      const response = await fetch(`${API_BASE}/tournament/bracket`);
      const data = await response.json();
      
      if (data.tournamentState) {
        setTournamentStage(data.tournamentState.currentStage);
        setCanEdit(data.tournamentState.currentStage === 'registration');
      }
    } catch (error) {
      console.error('Failed to check tournament stage:', error);
    }
  };

  const handleSetCaptain = (playerId: string) => {
    const updatedSquad = squad.map(player => ({
      ...player,
      isCaptain: player.id === playerId,
    }));
    setSquad(updatedSquad);
    setCaptainId(playerId);
    toast.success("Captain updated!");
  };

  const handleRegenerateSquad = () => {
    const newSquad = generateSquad();
    setSquad(newSquad);
    
    const captain = newSquad.find(p => p.isCaptain);
    if (captain) setCaptainId(captain.id);
    
    const rating = calculateTeamRating(newSquad);
    setTeamRating(rating);
    
    toast.success("Squad regenerated!");
  };

  const handleUpdateSquad = async () => {
    if (squad.length !== 23) {
      toast.error("Squad must have exactly 23 players");
      return;
    }
    if (!captainId) {
      toast.error("Please select a captain");
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Transform squad data to API format
      const players = squad.map(player => ({
        name: player.name,
        position: player.naturalPosition,
        isCaptain: player.isCaptain
      }));

      const response = await fetch(`${API_BASE}/teams/${teamId}/squad`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ players })
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Squad updated successfully!');
        navigate('/');
      } else {
        toast.error(data.error || 'Failed to update squad');
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update squad');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPositionColor = (position: PlayerPosition) => {
    const colors = {
      GK: "bg-accent/20 text-accent border-accent/30",
      DF: "bg-secondary/20 text-secondary border-secondary/30",
      MD: "bg-primary/20 text-primary border-primary/30",
      AT: "bg-destructive/20 text-destructive border-destructive/30",
    };
    return colors[position];
  };

  const getRatingColor = (rating: number, isNatural: boolean) => {
    if (isNatural) {
      if (rating >= 80) return "text-secondary";
      if (rating >= 70) return "text-primary";
      return "text-accent";
    }
    return "text-muted-foreground";
  };

  const positionCounts = squad.reduce((acc, player) => {
    acc[player.naturalPosition] = (acc[player.naturalPosition] || 0) + 1;
    return acc;
  }, {} as Record<PlayerPosition, number>);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!canEdit) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16">
          <div className="container mx-auto px-4 max-w-4xl">
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Cannot edit squad after tournament has started. Current stage: {tournamentStage}
              </AlertDescription>
            </Alert>
            <Button onClick={() => navigate('/')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/')}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/30 mb-4">
              <Shield className="w-4 h-4 text-secondary" />
              <span className="text-sm font-semibold text-secondary">Edit Squad</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Edit Your <span className="gradient-text">Squad</span>
            </h1>
            {teamData && (
              <p className="text-muted-foreground text-lg">
                {teamData.country} • Manager: {teamData.manager}
              </p>
            )}
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Squad Area */}
            <div className="lg:col-span-2 space-y-6">
              {/* Team Stats */}
              {squad.length > 0 && (
                <Card className="bg-gradient-card border-primary/30 shadow-primary">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-4 gap-4">
                      <div className="text-center">
                        <Users className="w-6 h-6 text-primary mx-auto mb-2" />
                        <div className="text-3xl font-bold text-primary">{squad.length}</div>
                        <div className="text-xs text-muted-foreground">Players</div>
                      </div>
                      <div className="text-center">
                        <Shield className="w-6 h-6 text-accent mx-auto mb-2" />
                        <div className="text-3xl font-bold text-accent">{teamRating}</div>
                        <div className="text-xs text-muted-foreground">Team Rating</div>
                      </div>
                      <div className="text-center">
                        <Star className="w-6 h-6 text-secondary mx-auto mb-2" />
                        <div className="text-3xl font-bold text-secondary">{captainId ? 1 : 0}</div>
                        <div className="text-xs text-muted-foreground">Captain</div>
                      </div>
                      <div className="text-center">
                        <Sparkles className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                        <div className="text-3xl font-bold">{squad.length === 23 ? '✓' : '✗'}</div>
                        <div className="text-xs text-muted-foreground">Complete</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Squad List */}
              <Card className="bg-gradient-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Your Squad</span>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Sparkles className="w-4 h-4 mr-2" />
                          Regenerate
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Regenerate Squad?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will replace your current squad with new randomly generated players. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={handleRegenerateSquad}>
                            Regenerate Squad
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    {squad.map((player) => (
                      <div 
                        key={player.id}
                        className={`p-4 rounded-lg bg-background/50 hover:bg-background/80 transition-smooth ${
                          player.isCaptain ? 'border-2 border-accent shadow-card' : 'border border-border/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            {player.isCaptain && (
                              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                                <Star className="w-4 h-4 text-accent fill-accent" />
                              </div>
                            )}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold">{player.name}</span>
                                <Badge className={getPositionColor(player.naturalPosition)}>
                                  {player.naturalPosition}
                                </Badge>
                                {player.isCaptain && (
                                  <Badge className="bg-accent/20 text-accent border-accent/30">
                                    Captain
                                  </Badge>
                                )}
                              </div>
                              <div className="flex gap-4 text-sm">
                                <span className={getRatingColor(player.ratings.GK, player.naturalPosition === 'GK')}>
                                  GK: {player.ratings.GK}
                                </span>
                                <span className={getRatingColor(player.ratings.DF, player.naturalPosition === 'DF')}>
                                  DF: {player.ratings.DF}
                                </span>
                                <span className={getRatingColor(player.ratings.MD, player.naturalPosition === 'MD')}>
                                  MD: {player.ratings.MD}
                                </span>
                                <span className={getRatingColor(player.ratings.AT, player.naturalPosition === 'AT')}>
                                  AT: {player.ratings.AT}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {!player.isCaptain && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleSetCaptain(player.id)}
                              className="border-accent/30 hover:bg-accent/10"
                            >
                              <Star className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Position Requirements */}
              <Card className="bg-gradient-card border-border/50">
                <CardHeader>
                  <CardTitle>Position Requirements</CardTitle>
                  <CardDescription>Squad composition breakdown</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(['GK', 'DF', 'MD', 'AT'] as PlayerPosition[]).map((position) => {
                    const required = position === 'GK' ? 3 : position === 'DF' ? 8 : position === 'MD' ? 7 : 5;
                    const current = positionCounts[position] || 0;
                    const percentage = (current / required) * 100;

                    return (
                      <div key={position}>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-semibold">{position}</span>
                          <span className="text-sm text-muted-foreground">{current} / {required}</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Save Changes */}
              {squad.length === 23 && captainId && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      size="lg" 
                      className="w-full gradient-secondary shadow-secondary hover:scale-105 transition-bounce"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-5 h-5 mr-2" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Save Squad Changes?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will update your team's squad. Your team rating will be recalculated based on the new players.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleUpdateSquad}>
                        Save Changes
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditSquad;


import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Users, Star, Sparkles, TrendingUp, Trophy, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Navbar from "@/components/common/Navbar";
import { generateSquad, calculateTeamRating } from "@/utils/playerGenerator";
import { Player, PlayerPosition } from "@/types";
import { toast } from "sonner";
import { teamRegistrationApi } from "@/services/api";

const SquadBuilder = () => {
  const navigate = useNavigate();
  const [registrationData, setRegistrationData] = useState<any>(null);
  const [squad, setSquad] = useState<Player[]>([]);
  const [captainId, setCaptainId] = useState<string>("");
  const [teamRating, setTeamRating] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('federationRegistration');
    if (!data) {
      toast.error("Please complete registration first");
      navigate('/federation/register');
      return;
    }
    setRegistrationData(JSON.parse(data));
  }, [navigate]);

  const handleGenerateSquad = (captainPosition?: PlayerPosition) => {
    const newSquad = generateSquad(captainPosition);
    setSquad(newSquad);
    
    const captain = newSquad.find(p => p.isCaptain);
    if (captain) setCaptainId(captain.id);
    
    const rating = calculateTeamRating(newSquad);
    setTeamRating(rating);
    
    toast.success("Squad generated successfully!");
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

  const handleSubmitSquad = async () => {
    if (squad.length !== 23) {
      toast.error("Squad must have exactly 23 players");
      return;
    }
    if (!captainId) {
      toast.error("Please select a captain");
      return;
    }

    // Debug: Check registration data
    console.log('Registration Data:', registrationData);
    
    if (!registrationData || !registrationData.federation || !registrationData.country || !registrationData.managerName) {
      toast.error("Registration data is missing. Please register again.");
      console.error('Missing registration data:', {
        hasData: !!registrationData,
        federation: registrationData?.federation,
        country: registrationData?.country,
        manager: registrationData?.managerName
      });
      navigate('/federation/register');
      return;
    }

    // Get authentication token
    const token = localStorage.getItem('authToken');
    if (!token) {
      toast.error("Authentication required. Please login again.");
      navigate('/federation/register');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Transform squad data to API format (backend expects 'position', not 'naturalPosition')
      const players = squad.map(player => ({
        name: player.name,
        position: player.naturalPosition,  // Backend expects 'position' field
        isCaptain: player.isCaptain
        // Backend generates ratings automatically, don't send them
      }));

      const teamData = {
        federation: registrationData.federation,
        country: registrationData.country,
        manager: registrationData.managerName,
        players: players,
      };

      // Log the data being sent for debugging
      console.log('Submitting team data:', {
        federation: teamData.federation,
        country: teamData.country,
        manager: teamData.manager,
        playerCount: teamData.players.length,
        captainCount: teamData.players.filter(p => p.isCaptain).length
      });

      // Submit to backend API with authentication token
      const response = await teamRegistrationApi.register(teamData, token);
      
      // Store locally as backup
      localStorage.setItem('teamData', JSON.stringify({
        ...response,
        registrationData: registrationData,
      }));
      
      toast.success(`Team registered successfully! Redirecting to dashboard...`);
      
      // Redirect to federation dashboard
      setTimeout(() => {
        navigate('/federation/dashboard');
      }, 1000);
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // Handle authentication errors
      if (errorMessage.includes('token') || errorMessage.includes('Authentication') || errorMessage.includes('Authorization')) {
        toast.error('Session expired. Please login again.');
        localStorage.removeItem('authToken');
        navigate('/federation/register');
      } else {
        toast.error(`Registration failed: ${errorMessage}`);
      }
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/30 mb-4">
              <Shield className="w-4 h-4 text-secondary" />
              <span className="text-sm font-semibold text-secondary">Squad Builder</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Build Your <span className="gradient-text">Championship Squad</span>
            </h1>
            {registrationData && (
              <p className="text-muted-foreground text-lg">
                {registrationData.country} • Manager: {registrationData.managerName}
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
                        <Trophy className="w-6 h-6 text-accent mx-auto mb-2" />
                        <div className="text-3xl font-bold text-accent">{teamRating}</div>
                        <div className="text-xs text-muted-foreground">Team Rating</div>
                      </div>
                      <div className="text-center">
                        <Star className="w-6 h-6 text-secondary mx-auto mb-2" />
                        <div className="text-3xl font-bold text-secondary">{captainId ? 1 : 0}</div>
                        <div className="text-xs text-muted-foreground">Captain</div>
                      </div>
                      <div className="text-center">
                        <CheckCircle className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                        <div className="text-3xl font-bold">{squad.length === 23 ? '✓' : '✗'}</div>
                        <div className="text-xs text-muted-foreground">Complete</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Squad List */}
              {squad.length === 0 ? (
                <Card className="bg-gradient-card border-border/50">
                  <CardContent className="p-12 text-center">
                    <Sparkles className="w-16 h-16 text-primary mx-auto mb-6" />
                    <h3 className="text-2xl font-bold mb-3">Generate Your Squad</h3>
                    <p className="text-muted-foreground mb-6">
                      Click the button to auto-generate 23 elite players with ratings
                    </p>
                    <Button 
                      size="lg" 
                      onClick={() => handleGenerateSquad()}
                      className="gradient-primary shadow-primary hover:scale-105 transition-bounce"
                    >
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate Squad
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card className="bg-gradient-card border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Your Squad</span>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleGenerateSquad()}
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Regenerate
                      </Button>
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
              )}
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

              {/* Rating Guide */}
              <Card className="bg-gradient-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Rating System
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <div className="font-semibold mb-1 text-secondary">Natural Position (50-100)</div>
                    <p className="text-muted-foreground">Players excel in their primary role</p>
                  </div>
                  <div>
                    <div className="font-semibold mb-1">Other Positions (0-50)</div>
                    <p className="text-muted-foreground">Lower ratings for non-natural positions</p>
                  </div>
                  <div className="pt-3 border-t border-border/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-accent" />
                      <span className="font-semibold">Captain Bonus</span>
                    </div>
                    <p className="text-muted-foreground">Choose your strategic leader wisely</p>
                  </div>
                </CardContent>
              </Card>

              {/* Submit */}
              {squad.length === 23 && captainId && (
                <Button 
                  size="lg" 
                  className="w-full gradient-secondary shadow-secondary hover:scale-105 transition-bounce"
                  onClick={handleSubmitSquad}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Submit Squad
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SquadBuilder;

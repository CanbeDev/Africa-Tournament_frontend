import { useState, useEffect } from "react";
import { Trophy, Target, Award, TrendingUp, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/common/Navbar";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface TopScorer {
  name: string;
  team: string;
  goals: number;
  assists: number;
}

const TopScorersPage = () => {
  const [scorers, setScorers] = useState<TopScorer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTopScorers();
  }, []);

  const loadTopScorers = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE}/tournament/top-scorers`);
      const data = await response.json();

      if (data.success) {
        setScorers(data.data);
      } else {
        setError(data.error || 'Failed to load top scorers');
      }
    } catch (error) {
      console.error('Error loading top scorers:', error);
      setError('Failed to load top scorers');
    } finally {
      setIsLoading(false);
    }
  };

  const getRankColor = (index: number) => {
    if (index === 0) return "text-yellow-500"; // Gold
    if (index === 1) return "text-gray-400"; // Silver
    if (index === 2) return "text-amber-600"; // Bronze
    return "text-muted-foreground";
  };

  const getRankBadge = (index: number) => {
    if (index === 0) return <Trophy className="w-5 h-5 text-yellow-500 fill-yellow-500" />;
    if (index === 1) return <Award className="w-5 h-5 text-gray-400 fill-gray-400" />;
    if (index === 2) return <Award className="w-5 h-5 text-amber-600 fill-amber-600" />;
    return null;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading top scorers...</p>
          </div>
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
            <CardContent className="p-8 text-center">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Error Loading Data</h3>
              <p className="text-muted-foreground mb-6">{error}</p>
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
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/30 mb-4">
              <Target className="w-4 h-4 text-accent" />
              <span className="text-sm font-semibold text-accent">Tournament Stats</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Top <span className="gradient-text">Goal Scorers</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Leading scorers of the African Nations League
            </p>
          </div>

          {/* Podium for Top 3 */}
          {scorers.length >= 3 && (
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {/* 2nd Place */}
              <div className="order-2 md:order-1">
                <Card className="bg-gradient-card border-gray-400/30 hover:border-gray-400/50 transition-smooth">
                  <CardContent className="p-6 text-center">
                    <div className="mb-3">
                      <Award className="w-12 h-12 text-gray-400 fill-gray-400 mx-auto mb-2" />
                      <Badge variant="outline" className="text-xs">2nd Place</Badge>
                    </div>
                    <h3 className="text-xl font-bold mb-1">{scorers[1].name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{scorers[1].team}</p>
                    <div className="text-4xl font-bold text-gray-400 mb-2">{scorers[1].goals}</div>
                    <p className="text-xs text-muted-foreground">Goals</p>
                    {scorers[1].assists > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">{scorers[1].assists} Assists</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* 1st Place */}
              <div className="order-1 md:order-2">
                <Card className="bg-gradient-card border-yellow-500/50 shadow-yellow-500/20 shadow-card scale-105">
                  <CardContent className="p-6 text-center">
                    <div className="mb-3">
                      <Trophy className="w-16 h-16 text-yellow-500 fill-yellow-500 mx-auto mb-2 animate-pulse" />
                      <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
                        Champion Scorer
                      </Badge>
                    </div>
                    <h3 className="text-2xl font-bold mb-1">{scorers[0].name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{scorers[0].team}</p>
                    <div className="text-5xl font-bold text-yellow-500 mb-2">{scorers[0].goals}</div>
                    <p className="text-xs text-muted-foreground">Goals</p>
                    {scorers[0].assists > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">{scorers[0].assists} Assists</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* 3rd Place */}
              <div className="order-3">
                <Card className="bg-gradient-card border-amber-600/30 hover:border-amber-600/50 transition-smooth">
                  <CardContent className="p-6 text-center">
                    <div className="mb-3">
                      <Award className="w-12 h-12 text-amber-600 fill-amber-600 mx-auto mb-2" />
                      <Badge variant="outline" className="text-xs">3rd Place</Badge>
                    </div>
                    <h3 className="text-xl font-bold mb-1">{scorers[2].name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{scorers[2].team}</p>
                    <div className="text-4xl font-bold text-amber-600 mb-2">{scorers[2].goals}</div>
                    <p className="text-xs text-muted-foreground">Goals</p>
                    {scorers[2].assists > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">{scorers[2].assists} Assists</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Full Rankings List */}
          <Card className="bg-gradient-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Complete Rankings
              </CardTitle>
              <CardDescription>
                All goal scorers ranked by total goals
              </CardDescription>
            </CardHeader>
            <CardContent>
              {scorers.length === 0 ? (
                <div className="text-center py-12">
                  <Target className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">No goal scorers yet</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Scores will appear after matches are played
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {scorers.map((scorer, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-4 rounded-lg transition-smooth ${
                        index < 3
                          ? 'bg-gradient-to-r from-primary/5 to-transparent border-l-4'
                          : 'bg-background/50 hover:bg-background/80'
                      } ${
                        index === 0 ? 'border-yellow-500' :
                        index === 1 ? 'border-gray-400' :
                        index === 2 ? 'border-amber-600' :
                        'border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`text-3xl font-bold ${getRankColor(index)} min-w-[3rem] text-center flex items-center justify-center`}>
                          {getRankBadge(index) || `#${index + 1}`}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg">{scorer.name}</h4>
                          <p className="text-sm text-muted-foreground">{scorer.team}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold text-primary">{scorer.goals}</div>
                        <p className="text-xs text-muted-foreground">Goals</p>
                        {scorer.assists > 0 && (
                          <p className="text-xs text-muted-foreground mt-1">{scorer.assists} Assists</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stats Summary */}
          {scorers.length > 0 && (
            <div className="grid md:grid-cols-3 gap-4 mt-8">
              <Card className="bg-gradient-card border-border/50">
                <CardContent className="p-6 text-center">
                  <Target className="w-8 h-8 text-primary mx-auto mb-2" />
                  <div className="text-3xl font-bold text-primary mb-1">
                    {scorers.reduce((sum, s) => sum + s.goals, 0)}
                  </div>
                  <p className="text-sm text-muted-foreground">Total Goals</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-border/50">
                <CardContent className="p-6 text-center">
                  <Trophy className="w-8 h-8 text-secondary mx-auto mb-2" />
                  <div className="text-3xl font-bold text-secondary mb-1">
                    {scorers.length}
                  </div>
                  <p className="text-sm text-muted-foreground">Goal Scorers</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-border/50">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-8 h-8 text-accent mx-auto mb-2" />
                  <div className="text-3xl font-bold text-accent mb-1">
                    {scorers.length > 0 ? (scorers.reduce((sum, s) => sum + s.goals, 0) / scorers.length).toFixed(1) : 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Avg Goals/Player</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopScorersPage;


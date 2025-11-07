import { useNavigate } from "react-router-dom";
import Navbar from "@/components/common/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Users, Calendar, Award, Target, Zap } from "lucide-react";

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-5xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Trophy className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Pan-African Kicks 2025</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              About the Tournament
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
              A revolutionary digital football tournament bringing together African nations in an exciting knockout competition
            </p>
          </div>

          {/* Tournament Format */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-primary" />
                <CardTitle>Tournament Format</CardTitle>
              </div>
              <CardDescription>
                Single-elimination knockout tournament with 8 participating nations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <h3 className="font-semibold mb-2">Quarter Finals</h3>
                  <p className="text-sm text-muted-foreground">
                    8 teams compete in 4 matches. Winners advance to semi-finals.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <h3 className="font-semibold mb-2">Semi Finals</h3>
                  <p className="text-sm text-muted-foreground">
                    4 teams compete in 2 matches. Winners proceed to the final.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <h3 className="font-semibold mb-2">Third Place</h3>
                  <p className="text-sm text-muted-foreground">
                    Semi-final losers compete for bronze medal position.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <h3 className="font-semibold mb-2">Final</h3>
                  <p className="text-sm text-muted-foreground">
                    Championship match determines the Pan-African Kicks champion.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Match Rules */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-5 h-5 text-primary" />
                <CardTitle>Match Rules</CardTitle>
              </div>
              <CardDescription>
                How matches are decided and winners determined
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Regular Time</h4>
                    <p className="text-sm text-muted-foreground">
                      Matches are played for 90 minutes. If there's a winner, they advance immediately.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Draws in Quarter/Semi Finals</h4>
                    <p className="text-sm text-muted-foreground">
                      If a match ends in a draw, a replay is scheduled. The admin can replay the match to determine a winner.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Final Match</h4>
                    <p className="text-sm text-muted-foreground">
                      The final must have a winner. If the match ends in a draw, it goes directly to penalty shootout.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Registration */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-primary" />
                <CardTitle>Federation Registration</CardTitle>
              </div>
              <CardDescription>
                How to register your national team
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Federation representatives can register their national teams by creating an account and building a 23-player squad. 
                Each team is rated based on player positions and skills, which influences match simulations.
              </p>
              <div className="grid md:grid-cols-3 gap-4 mt-4">
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <Calendar className="w-8 h-8 text-primary mx-auto mb-2" />
                  <h4 className="font-semibold mb-1">Step 1</h4>
                  <p className="text-xs text-muted-foreground">Create federation account</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <Users className="w-8 h-8 text-primary mx-auto mb-2" />
                  <h4 className="font-semibold mb-1">Step 2</h4>
                  <p className="text-xs text-muted-foreground">Build 23-player squad</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <Award className="w-8 h-8 text-primary mx-auto mb-2" />
                  <h4 className="font-semibold mb-1">Step 3</h4>
                  <p className="text-xs text-muted-foreground">Compete in tournament</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold mb-4">Ready to Compete?</h2>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" onClick={() => navigate('/federation/register')} className="gap-2">
                <Users className="w-4 h-4" />
                Register Your Federation
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/bracket')} className="gap-2">
                <Trophy className="w-4 h-4" />
                View Tournament Bracket
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;


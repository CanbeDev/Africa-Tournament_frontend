import { Link, useNavigate } from "react-router-dom";
import { Trophy, Users, Zap, Target, Shield, Swords, Crown, Medal, Flame, TrendingUp, Clock, Eye, Star, Sparkles, Activity, Play, MapPin, Loader2, Edit, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import Navbar from "@/components/common/Navbar";
import { useState, useEffect, useRef } from "react";
import { useTournamentData } from "@/hooks/useApi";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Landing = () => {
  const navigate = useNavigate();
  const { status, stats, teams, matches, loading, error, refetchAll } = useTournamentData();
  const [liveScore, setLiveScore] = useState({ teamA: 1, teamB: 1, minute: 67 });
  const [viewerCount, setViewerCount] = useState(20458);
  const [currentCommentary, setCurrentCommentary] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [visibleSections, setVisibleSections] = useState<Set<number>>(new Set());
  const [myTeam, setMyTeam] = useState<{
    id: string;
    country: string;
    manager: string;
    rating: number;
    players: unknown[];
    isActive: boolean;
  } | null>(null);
  const [showMyTeam, setShowMyTeam] = useState(false);

  const token = localStorage.getItem('authToken') || localStorage.getItem('token');
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');

  // Load user's team if federation rep
  useEffect(() => {
    const loadMyTeam = async () => {
      if (!token || userData.role !== 'federation_rep' || !userData.country) return;

      try {
        const response = await fetch(`${API_BASE}/admin/teams`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (data.success) {
          const userTeam = data.data.find((t: { country: string }) => t.country === userData.country);
          if (userTeam) {
            setMyTeam(userTeam);
            setShowMyTeam(true);
          }
        }
      } catch (error) {
        console.error('Failed to load team:', error);
      }
    };

    loadMyTeam();
  }, [token, userData.role, userData.country]);

  const handleDeleteMyTeam = async () => {
    if (!myTeam) return;

    try {
      const response = await fetch(`${API_BASE}/teams/${myTeam.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        setShowMyTeam(false);
        setMyTeam(null);
      } else {
        toast.error(data.error || 'Failed to delete team');
      }
    } catch (error) {
      toast.error('Failed to delete team');
    }
  };

  const liveCommentary = [
    "Salah cuts inside from the right...",
    "Beautiful through ball from Mané!",
    "Osimhen rises for the header...",
    "Incredible save by the goalkeeper!",
    "Counter-attack developing...",
    "Free kick in a dangerous position!"
  ];

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionIndex = parseInt(entry.target.getAttribute('data-section') || '0');
            setVisibleSections(prev => new Set(prev).add(sectionIndex));
          }
        });
      },
      { threshold: 0.1 }
    );

    const sections = document.querySelectorAll('[data-section]');
    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveScore(prev => ({ ...prev, minute: prev.minute < 90 ? prev.minute + 1 : prev.minute }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const commentaryInterval = setInterval(() => {
      setCurrentCommentary(prev => (prev + 1) % liveCommentary.length);
    }, 4000);
    return () => clearInterval(commentaryInterval);
  }, [liveCommentary.length]);

  useEffect(() => {
    const viewerInterval = setInterval(() => {
      setViewerCount(prev => prev + Math.floor(Math.random() * 10) - 5);
    }, 2000);
    return () => clearInterval(viewerInterval);
  }, []);

  // Get top scorers from teams (mock data for now)
  const topScorers = [
    { name: "Mohamed Salah", team: "Egypt", goals: 8, avatar: "🇪🇬", position: "AT", countryCode: "EG" },
    { name: "Sadio Mané", team: "Senegal", goals: 7, avatar: "🇸🇳", position: "AT", countryCode: "SN" },
    { name: "Victor Osimhen", team: "Nigeria", goals: 6, avatar: "🇳🇬", position: "AT", countryCode: "NG" },
  ];

  // Get live and upcoming matches from API
  const liveMatches = matches.slice(0, 2).map((match, index) => ({
    teamA: `${match.homeTeam} ${teams.find(t => t.name === match.homeTeam)?.flag || '🏴'}`, 
    teamACode: teams.find(t => t.name === match.homeTeam)?.name.substring(0, 2).toUpperCase() || 'XX',
    scoreA: match.homeScore || 0, 
    teamB: `${match.awayTeam} ${teams.find(t => t.name === match.awayTeam)?.flag || '🏴'}`, 
    teamBCode: teams.find(t => t.name === match.awayTeam)?.name.substring(0, 2).toUpperCase() || 'XX',
    scoreB: match.awayScore || 0, 
    minute: match.status === 'completed' ? 90 : liveScore.minute, 
    status: match.status === 'completed' ? 'FT' : match.status === 'upcoming' ? '21:00' : 'LIVE', 
    stage: match.group || 'GROUP STAGE'
  }));

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-slate-300">Loading tournament data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950 flex items-center justify-center">
        <div className="w-full max-w-md px-4">
          <Card className="bg-background/90 border border-destructive/30 shadow-lg">
            <CardContent className="p-8 text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
              <div>
                <h2 className="text-2xl font-semibold mb-2">Unable to load tournament data</h2>
                <p className="text-muted-foreground">{error}</p>
              </div>
              <Button onClick={refetchAll} className="w-full">
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950">
      {/* Animated background mesh */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse animate-delay-1000" />
      </div>

      <Navbar />
      
      {/* Hero Section - Premium FIFA-inspired */}
      <section className="relative pt-20 pb-12 md:pt-32 md:pb-28 overflow-hidden min-h-[90vh] md:min-h-screen flex items-center">
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl relative z-10">
          {/* Floating badges */}
          <div className="flex items-center gap-2 sm:gap-4 mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-destructive/20 border border-destructive/50 backdrop-blur-md animate-pulse">
              <div className="w-2 h-2 rounded-full bg-destructive animate-pulse-dot" />
              <span className="text-xs sm:text-sm font-bold text-destructive">LIVE NOW</span>
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-accent/20 border border-accent/30 backdrop-blur-md">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-accent fill-accent" />
              <span className="text-xs sm:text-sm font-semibold text-accent">Elite Tournament</span>
            </div>
          </div>

          {/* Main headline - Bold and impactful */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black mb-4 sm:mb-6 leading-tight tracking-tight">
            <span className="block">Africa's Most</span>
            <span className="block gradient-text animate-gradient bg-gradient-to-r from-orange-500 via-red-500 to-yellow-400 bg-clip-text text-transparent">
              Intense Fantasy
            </span>
            <span className="block">Tournament</span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-slate-300 mb-8 sm:mb-12 max-w-3xl leading-relaxed font-light">
            Real-time match simulations with AI commentary. Strategic squad building. Continental glory awaits.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mb-8 sm:mb-16">
            <Link to="/federation/register" className="group">
              <Button 
                size="lg" 
                className="w-full sm:w-auto h-14 sm:h-16 text-base sm:text-lg font-semibold gap-2 sm:gap-3 px-6 sm:px-8 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 shadow-2xl shadow-orange-500/50 hover:scale-105 transition-all duration-300 focus:ring-4 focus:ring-orange-500/30 focus:outline-none group-hover:shadow-orange-500/60"
                onClick={() => setIsLoading(true)}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Loading...
                  </div>
                ) : (
                  <>
                    <Crown className="w-5 h-5 sm:w-6 sm:h-6" />
                    Lead Your Nation
                  </>
                )}
              </Button>
            </Link>
            <Link to="/bracket">
              <Button 
                size="lg" 
                variant="outline" 
                className="w-full sm:w-auto h-14 sm:h-16 text-base sm:text-lg font-semibold gap-2 sm:gap-3 px-6 sm:px-8 border-2 border-slate-500/50 backdrop-blur-sm bg-slate-900/50 hover:bg-slate-800/50 hover:border-slate-400 transition-all duration-300"
              >
                <Play className="w-4 h-4 sm:w-5 sm:h-5" />
                Watch Live
              </Button>
            </Link>
          </div>

          {/* My Team Card - Shows for logged-in federation reps */}
          {showMyTeam && myTeam && (
            <Card className="glass-card border-2 border-primary/50 glow-primary overflow-hidden shadow-2xl mb-8">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">My Team: {myTeam.country}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Manager: {myTeam.manager} • Rating: {myTeam.rating.toFixed(1)}
                    </p>
                  </div>
                  <Badge variant="default" className="text-lg px-4 py-2">
                    {myTeam.players.length} Players
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex gap-3">
                <Button
                  onClick={() => navigate(`/federation/edit-squad/${myTeam.id}`)}
                  className="gap-2 gradient-primary"
                >
                  <Edit className="w-4 h-4" />
                  Edit Squad
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="gap-2">
                      <Trash2 className="w-4 h-4" />
                      Delete Team
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Your Team?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will deactivate your team "{myTeam.country}". You can register a new team later if needed.
                        {myTeam.isActive === false && ' This team is already deactivated.'}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteMyTeam}>
                        Delete Team
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button variant="outline" onClick={() => navigate('/bracket')}>
                  View in Bracket
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Live Match Card - Premium design */}
          <Card className="glass-card border-2 border-red-500/50 glow-red overflow-hidden shadow-2xl hover-lift group data-section" data-section="0">
            <CardContent className="p-4 sm:p-6 md:p-8 lg:p-10 relative">
              {/* Live indicator badge */}
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 md:top-6 md:right-6 flex items-center gap-1.5 sm:gap-2">
                <div className="relative">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse-dot" />
                  <div className="absolute inset-0 w-2 h-2 bg-red-500 rounded-full animate-ping opacity-75" />
                </div>
                <span className="text-[10px] sm:text-xs font-bold text-red-500 tracking-wider uppercase">LIVE</span>
                <span className="text-[10px] sm:text-xs text-slate-400">• {liveScore.minute}'</span>
              </div>

              {/* Match info */}
              <div className="mb-4 sm:mb-6">
                <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 rounded-md bg-red-500/20 border border-red-500/30 mb-3 sm:mb-4">
                  <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-red-400" />
                  <span className="text-[10px] sm:text-xs font-semibold text-red-400 uppercase tracking-wide">SEMI-FINAL</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs sm:text-sm text-slate-400 flex items-center gap-1.5 sm:gap-2">
                    <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    {viewerCount.toLocaleString()} watching
                  </span>
                </div>
              </div>

              {/* Teams and Score */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-6 items-center mb-4 sm:mb-6 md:mb-8">
                <div className="text-center space-y-1 sm:space-y-2 md:space-y-3">
                  <div className="text-3xl sm:text-4xl md:text-5xl animate-float group-hover:scale-110 transition-transform duration-300">🇪🇬</div>
                  <div className="font-bold text-sm sm:text-base md:text-lg lg:text-xl text-slate-200">Egypt</div>
                  <div className="text-xs sm:text-sm text-slate-400 font-mono">EG</div>
                  <div className="text-2xl sm:text-3xl md:text-4xl font-black text-white mt-1 sm:mt-2">{liveScore.teamA}</div>
                </div>
                
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 rounded-full bg-slate-800/50 border border-slate-700">
                    <span className="text-base sm:text-lg md:text-2xl font-bold text-slate-300">VS</span>
                  </div>
                </div>
                
                <div className="text-center space-y-1 sm:space-y-2 md:space-y-3">
                  <div className="text-3xl sm:text-4xl md:text-5xl animate-float animate-delay-1 group-hover:scale-110 transition-transform duration-300">🇳🇬</div>
                  <div className="font-bold text-sm sm:text-base md:text-lg lg:text-xl text-slate-200">Nigeria</div>
                  <div className="text-xs sm:text-sm text-slate-400 font-mono">NG</div>
                  <div className="text-2xl sm:text-3xl md:text-4xl font-black text-white mt-1 sm:mt-2">{liveScore.teamB}</div>
                </div>
              </div>

              {/* Live commentary ticker */}
              <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-slate-700/50">
                <div className="flex items-center gap-2 sm:gap-3 text-slate-300">
                  <div className="relative">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 animate-pulse" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium animate-pulse transition-all duration-500">
                    {liveCommentary[currentCommentary]}
                  </span>
                </div>
              </div>

              {/* Watch button */}
              <div className="mt-4 sm:mt-6">
                <Button 
                  onClick={() => navigate('/bracket')}
                  className="w-full h-10 sm:h-12 bg-red-500 hover:bg-red-600 text-white font-semibold gap-2 shadow-lg shadow-red-500/30 hover:scale-[1.02] transition-all duration-300 text-sm sm:text-base"
                >
                  <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  Watch Live Action
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats Grid - Animated counters */}
      <section className="py-12 sm:py-16 md:py-20 lg:py-24 relative">
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl">
          <div className="text-center mb-8 sm:mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-3 sm:mb-4">
              Tournament <span className="gradient-text">Statistics</span>
            </h2>
            <p className="text-slate-400 text-sm sm:text-base md:text-lg">Real-time updates from Africa's elite competition</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6" data-section="1">
            {[
              { icon: Trophy, value: status?.teamsCount?.toString() || "8", label: "Elite Nations", change: "Active now", color: "primary", delay: 0 },
              { icon: Users, value: (teams.length * 23).toString(), label: "World-Class Players", change: "Squad ready", color: "secondary", delay: 100 },
              { icon: Target, value: stats?.totalGoals?.toString() || "45", label: "Goals Scored", change: `${stats?.averageGoalsPerMatch?.toFixed(1) || "3.2"} per match`, color: "accent", delay: 200 },
              { icon: Activity, value: matches.filter(m => m.status === 'upcoming').length.toString(), label: "Upcoming Matches", change: "Scheduled", color: "destructive", delay: 300 },
            ].map((stat, index) => (
              <Card 
                key={index} 
                className={`glass-card border-${stat.color}/30 hover-lift transform rotate-${index % 2 === 0 ? '1' : '-1'} group overflow-hidden`}
                style={{ animationDelay: `${stat.delay}ms` }}
              >
                <CardContent className="p-6 sm:p-8 relative">
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br from-${stat.color}/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                  
                  <div className="relative z-10">
                    <div className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-2xl bg-${stat.color}/20 backdrop-blur-sm flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <stat.icon className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-${stat.color}`} />
                    </div>
                    <div className={`text-3xl sm:text-4xl md:text-5xl font-black mb-1 sm:mb-2 bg-gradient-to-r from-${stat.color} to-${stat.color}50 bg-clip-text text-transparent`}>
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-slate-300 mb-1">{stat.label}</div>
                    <div className={`text-[10px] sm:text-xs text-${stat.color}/70 flex items-center gap-1`}>
                      <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      {stat.change}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Top Scorer Spotlight - FIFA Ultimate Team style */}
      <section className="py-20 md:py-24 relative">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              Golden Boot <span className="gradient-text">Leader</span>
            </h2>
            <p className="text-slate-400 text-lg">Africa's top marksman in action</p>
          </div>

          <div className="max-w-4xl mx-auto" data-section="2">
            <Card className="glass-card border-accent/50 metallic-border shine-effect overflow-hidden hover-lift group">
              <CardContent className="p-10 relative">
                {/* Background gradient effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-orange-500/10" />
                
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                  {/* Flag */}
                  <div className="text-8xl animate-float filter drop-shadow-2xl">
                    🇪🇬
                  </div>
                  
                  {/* Player info */}
                  <div className="flex-1 text-center md:text-left space-y-4">
                    <div className="flex items-center justify-center md:justify-start gap-2">
                      <Medal className="w-6 h-6 text-accent fill-accent" />
                      <span className="text-sm font-black text-accent uppercase tracking-wider">TOP SCORER</span>
                    </div>
                    
                    <div>
                      <h3 className="text-4xl md:text-5xl font-black mb-2 group-hover:text-accent transition-colors duration-300">
                        Mohamed Salah
                      </h3>
                      <div className="flex items-center justify-center md:justify-start gap-3 text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          Egypt
                        </span>
                        <span className="text-slate-600">•</span>
                        <span className="px-3 py-1 rounded-md bg-slate-800/50 border border-slate-700 text-sm font-semibold">Attacker</span>
                      </div>
                    </div>
                  </div>

                  {/* Goals */}
                  <div className="text-center">
                    <div className="text-7xl font-black text-accent mb-2">8</div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <Target className="w-5 h-5" />
                      <span className="font-semibold">Goals</span>
                    </div>
                  </div>
                </div>

                {/* Decorative elements */}
                <div className="absolute top-4 right-4 w-32 h-32 bg-accent/5 rounded-full blur-3xl" />
                <div className="absolute bottom-4 left-4 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl" />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Live & Upcoming Matches */}
      <section className="py-20 md:py-24 bg-gradient-to-r from-slate-900/50 to-slate-900/30 border-y border-slate-800/50">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-4xl md:text-5xl font-black mb-3 flex items-center gap-3">
                <Flame className="w-8 h-8 text-destructive animate-pulse" />
                Live & Upcoming
              </h2>
              <p className="text-slate-400">Catch all the action as it happens</p>
            </div>
          </div>

          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide" data-section="3">
            {liveMatches.map((match, index) => (
              <Card 
                key={index} 
                className={`min-w-[360px] glass-card ${match.status === "LIVE" ? 'border-red-500/50 glow-red' : 'border-slate-700/50'} hover-lift group flex-shrink-0`}
              >
                <CardContent className="p-8">
                  {/* Match status */}
                  <div className="flex items-center justify-between mb-6">
                    {match.status === "LIVE" ? (
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse-dot" />
                          <div className="absolute inset-0 w-2 h-2 bg-red-500 rounded-full animate-ping opacity-75" />
                        </div>
                        <span className="text-xs font-bold text-red-500 uppercase tracking-wide">LIVE • {match.minute}'</span>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-slate-500 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700 uppercase">
                        {match.status}
                      </span>
                    )}
                    <div className="text-xs px-2 py-1 rounded bg-slate-800/50 text-slate-400 uppercase tracking-wide">
                      {match.stage}
                    </div>
                  </div>
                  
                  {/* Teams */}
                  <div className="space-y-6 mb-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{match.teamA}</span>
                      </div>
                      <span className="text-3xl font-black">{match.status === "LIVE" ? match.scoreA : "-"}</span>
                    </div>
                    <div className="h-px bg-slate-700/50" />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{match.teamB}</span>
                      </div>
                      <span className="text-3xl font-black">{match.status === "LIVE" ? match.scoreB : "-"}</span>
                    </div>
                  </div>

                  {match.status === "LIVE" && (
                    <Button 
                      onClick={() => navigate('/bracket')}
                      className="w-full h-12 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-semibold gap-2 shadow-lg shadow-red-500/30 hover:scale-[1.02] transition-all duration-300"
                    >
                      <Zap className="w-4 h-4" />
                      Watch Now
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-black mb-6">
              Master the <span className="gradient-text">Game</span>
            </h2>
            <p className="text-slate-400 text-xl max-w-2xl mx-auto">
              Three steps to continental domination and eternal glory
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-6xl mx-auto" data-section="4">
            {[
              { icon: Shield, number: "01", title: "Build Your Squad", description: "Select 23 elite players across positions. Generate ratings and choose your captain strategically.", color: "primary", rotate: "-2" },
              { icon: Swords, number: "02", title: "Simulate Battles", description: "Watch real-time match simulations with AI commentary and strategic play-by-play action.", color: "secondary", rotate: "0", mt: "8" },
              { icon: Crown, number: "03", title: "Claim Glory", description: "Progress through knockout stages to the final and be crowned African champion.", color: "accent", rotate: "2" },
            ].map((step, index) => (
              <Card 
                key={index} 
                className={`glass-card border-${step.color}/30 hover-lift transform rotate-${step.rotate} group ${step.mt ? `mt-${step.mt}` : ''}`}
              >
                <CardContent className="p-10 text-center">
                  <div className={`w-24 h-24 rounded-3xl bg-${step.color}/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-transform duration-300`}>
                    <step.icon className={`w-12 h-12 text-${step.color}`} />
                  </div>
                  <div className={`text-8xl font-black text-${step.color}/10 mb-6 leading-none`}>{step.number}</div>
                  <h3 className={`text-2xl md:text-3xl font-black mb-4 group-hover:text-${step.color} transition-colors duration-300`}>
                    {step.title}
                  </h3>
                  <p className="text-slate-400 leading-relaxed text-lg">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 via-red-500/10 to-yellow-500/20" />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-orange-500/10 to-transparent transform skew-x-12" />
        
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="max-w-4xl mx-auto text-center" data-section="5">
            <div className="inline-block mb-8">
              <Crown className="w-20 h-20 text-accent animate-float mx-auto" />
            </div>
            <h2 className="text-5xl sm:text-6xl md:text-7xl font-black mb-8 leading-tight">
              Your Nation
              <span className="block gradient-text animate-gradient bg-gradient-to-r from-orange-500 via-red-500 to-yellow-400 bg-clip-text text-transparent">
                Needs You
              </span>
            </h2>
            <p className="text-xl md:text-2xl text-slate-300 mb-12 leading-relaxed max-w-3xl mx-auto font-light">
              Join federation representatives across Africa. Build championship squads. Make history. Lead your nation to glory.
            </p>
            <Link to="/federation/register">
              <Button 
                size="lg" 
                className="h-16 text-xl px-12 py-6 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 shadow-2xl shadow-orange-500/50 hover:scale-105 transition-all duration-300 focus:ring-4 focus:ring-orange-500/30 focus:outline-none"
              >
                <Users className="w-6 h-6 mr-3" />
                Start Your Legacy
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/50 py-12 md:py-16 bg-slate-950/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 max-w-7xl text-center">
          <p className="text-sm md:text-base text-slate-500 mb-3">
            © 2025 African Nations League Fantasy. All rights reserved.
          </p>
          <Link 
            to="/admin/login" 
            className="text-xs text-slate-600 hover:text-primary transition-smooth inline-flex items-center gap-1"
          >
            <Shield className="w-3 h-3" />
            Administrator Access
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

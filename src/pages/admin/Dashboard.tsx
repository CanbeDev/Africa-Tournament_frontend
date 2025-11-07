import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  AlertCircle, ArrowLeft, Plus, Trash2, Eye, Play, Users, 
  Trophy, Target, Activity, Loader2, UserPlus, RefreshCw, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import Navbar from "@/components/common/Navbar";
import { adminApi } from "@/services/api";
import { getUserFacingMessage } from "@/utils/errorHandler";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Team {
  id: string;
  federation: string;
  country: string;
  manager: string;
  rating: number;
  players: Array<{
    name: string;
    naturalPosition: string;
    isCaptain: boolean;
    ratings: {
      GK: number;
      DF: number;
      MD: number;
      AT: number;
    };
  }>;
  createdAt: string;
}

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
}

interface AdminStats {
  success: boolean;
  message?: string;
  tournament: {
    currentStage: string;
    startDate: string | null;
    champion: string | null;
    totalMatches: number;
    completedMatches: number;
    pendingMatches: number;
    liveMatches: number;
  };
  teams: {
    total: number;
    participating: number;
  };
  users: {
    total: number;
    admins: number;
    federationReps: number;
    viewers: number;
  };
}

function Dashboard() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<string>('');

  // User creation form state
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [userForm, setUserForm] = useState({
    email: '',
    password: '',
    role: 'viewer',
    name: '',
    country: '',
    federation: ''
  });
  const [creatingUser, setCreatingUser] = useState(false);

  const token = localStorage.getItem('authToken') || localStorage.getItem('token');

  // Load data
  useEffect(() => {
    loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAllData = async () => {
    if (!token) {
      setError('You must be logged in to access the admin dashboard.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await Promise.all([
        loadTeams(),
        loadMatches(),
        loadStats()
      ]);
    } catch (err) {
      const message = getUserFacingMessage(err, 'Failed to load admin dashboard data.');
      console.error('Admin dashboard data load failed:', err);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const loadTeams = async () => {
    if (!token) {
      throw new Error('Missing authentication token');
    }

    const response = await adminApi.getTeams(token);
    if (!response.success) {
      throw new Error('Failed to load teams');
    }

    setTeams(response.data);
  };

  const loadMatches = async () => {
    if (!token) {
      throw new Error('Missing authentication token');
    }

    const response = await adminApi.getMatches(token);
    if (!response.success) {
      throw new Error('Failed to load matches');
    }

    setMatches(response.data);
  };

  const loadStats = async () => {
    if (!token) {
      throw new Error('Missing authentication token');
    }

    const response = await adminApi.getStats(token);
    if (!response.success) {
      throw new Error('Failed to load tournament statistics');
    }

    setStats(response);
  };

  // Create user
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);

    try {
      const response = await fetch(`${API_BASE}/admin/create-user`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userForm)
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`User ${userForm.email} created successfully!`);
        setCreateUserOpen(false);
        setUserForm({ email: '', password: '', role: 'viewer', name: '', country: '', federation: '' });
        loadStats(); // Refresh user counts
      } else {
        toast.error(data.error || 'Failed to create user');
      }
    } catch (error) {
      toast.error('Failed to create user');
    } finally {
      setCreatingUser(false);
    }
  };

  // Delete team
  const handleDeleteTeam = async (teamId: string) => {
    try {
      const response = await fetch(`${API_BASE}/admin/teams/${teamId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        loadTeams();
        loadStats();
      } else {
        toast.error(data.error || 'Failed to delete team');
      }
    } catch (error) {
      toast.error('Failed to delete team');
    }
  };

  // Start tournament
  const handleStartTournament = async () => {
    try {
      const response = await fetch(`${API_BASE}/tournament/start`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Tournament started successfully!');
        loadAllData();
      } else {
        toast.error(data.error || 'Failed to start tournament');
      }
    } catch (error) {
      toast.error('Failed to start tournament');
    }
  };

  // Restart tournament
  const handleRestartTournament = async () => {
    try {
      const response = await fetch(`${API_BASE}/tournament/restart`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Tournament restarted!');
        loadAllData();
      } else {
        toast.error(data.error || 'Failed to restart tournament');
      }
    } catch (error) {
      toast.error('Failed to restart tournament');
    }
  };

  // Reset match results
  const handleResetMatches = async () => {
    try {
      const response = await fetch(`${API_BASE}/admin/tournament/reset-matches`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`${data.matchesReset} matches reset successfully!`);
        loadAllData();
      } else {
        toast.error(data.error || 'Failed to reset matches');
      }
    } catch (error) {
      toast.error('Failed to reset matches');
    }
  };

  // Simulate match (quick result)
  const handleSimulateMatch = async (matchId: string) => {
    try {
      const response = await fetch(`${API_BASE}/matches/simulate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ matchId })
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Match simulated! Winner: ${data.data.winner}`);
        loadAllData();
      } else {
        toast.error(data.error || 'Failed to simulate match');
      }
    } catch (error) {
      toast.error('Failed to simulate match');
    }
  };

  // Play match with commentary
  const handlePlayMatch = async (matchId: string) => {
    try {
      const response = await fetch(`${API_BASE}/matches/play`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ matchId })
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Match played! Winner: ${data.data.winner}`);
        loadAllData();
        
        // Navigate to match detail to show commentary
        navigate(`/match/${matchId}`);
      } else {
        toast.error(data.error || 'Failed to play match');
      }
    } catch (error) {
      toast.error('Failed to play match');
    }
  };

  if (loading) {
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
                <h3 className="text-xl font-bold mb-2">Unable to load dashboard</h3>
                <p className="text-muted-foreground">{error}</p>
              </div>
              <Button onClick={loadAllData} className="w-full">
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
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Admin <span className="gradient-text">Dashboard</span>
              </h1>
              <p className="text-muted-foreground">
                Manage tournament, teams, and users
              </p>
        </div>

            <div className="flex gap-2">
              <Dialog open={createUserOpen} onOpenChange={setCreateUserOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <UserPlus className="w-4 h-4" />
                    Create User
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New User</DialogTitle>
                    <DialogDescription>
                      Add a new user to the system
                    </DialogDescription>
                  </DialogHeader>
                  
                  <form onSubmit={handleCreateUser} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={userForm.email}
                        onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={userForm.password}
                        onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                        required
                        minLength={6}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="role">Role</Label>
                      <Select value={userForm.role} onValueChange={(value) => setUserForm({ ...userForm, role: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="federation_rep">Federation Representative</SelectItem>
                          <SelectItem value="viewer">Viewer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {userForm.role === 'federation_rep' && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="name">Manager Name</Label>
                          <Input
                            id="name"
                            value={userForm.name}
                            onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="country">Country</Label>
                          <Input
                            id="country"
                            value={userForm.country}
                            onChange={(e) => setUserForm({ ...userForm, country: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="federation">Federation</Label>
                          <Input
                            id="federation"
                            value={userForm.federation}
                            onChange={(e) => setUserForm({ ...userForm, federation: e.target.value })}
                            required
                          />
                        </div>
                      </>
                    )}

                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setCreateUserOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={creatingUser}>
                        {creatingUser ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Creating...
                          </>
                        ) : (
                          'Create User'
                        )}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              <Button variant="outline" onClick={loadAllData}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Statistics Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="bg-gradient-card border-primary/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Tournament Stage
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold capitalize">{stats.tournament.currentStage}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.tournament.completedMatches}/{stats.tournament.totalMatches} matches
                      </p>
                    </div>
                    <Trophy className="w-8 h-8 text-primary opacity-20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-secondary/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Registered Teams
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold">{stats.teams.total}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.teams.participating} in tournament
                      </p>
                    </div>
                    <Users className="w-8 h-8 text-secondary opacity-20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-accent/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    System Users
                  </CardTitle>
                  </CardHeader>
                  <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold">{stats.users.total}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.users.admins} admins, {stats.users.federationReps} reps
                      </p>
                    </div>
                    <UserPlus className="w-8 h-8 text-accent opacity-20" />
                  </div>
                  </CardContent>
                </Card>

              <Card className="bg-gradient-card border-border/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Match Status
                  </CardTitle>
                  </CardHeader>
                  <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold">{stats.tournament.pendingMatches}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.tournament.liveMatches} live now
                      </p>
                    </div>
                    <Activity className="w-8 h-8 text-muted-foreground opacity-20" />
                  </div>
                  </CardContent>
                </Card>
        </div>
          )}

          {/* Tournament Actions */}
          <Card className="mb-8 border-primary/30">
            <CardHeader>
              <CardTitle>Tournament Controls</CardTitle>
              <CardDescription>Manage tournament lifecycle and matches</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button 
                onClick={handleStartTournament}
                className="gradient-primary"
                disabled={stats?.teams.total < 8}
              >
                <Trophy className="w-4 h-4 mr-2" />
                Start Tournament
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Restart Tournament
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Restart Tournament?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will delete all bracket matches and reset the tournament to registration stage. Teams will remain registered.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleRestartTournament}>
                      Restart
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline">
                    <Target className="w-4 h-4 mr-2" />
                    Reset Match Results
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset All Match Results?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will reset all match scores to 0-0 and status to upcoming. The bracket structure will be preserved.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleResetMatches}>
                      Reset Results
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              {stats?.teams.total >= 8 && (
                <Badge variant="outline" className="px-4 py-2">
                  ✓ Ready to start (8+ teams)
                </Badge>
              )}
              {stats?.teams.total < 8 && (
                <Badge variant="secondary" className="px-4 py-2">
                  Need {8 - (stats?.teams.total || 0)} more team(s)
                </Badge>
              )}
            </CardContent>
          </Card>

          <Tabs defaultValue="teams" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="teams">Teams ({teams.length})</TabsTrigger>
              <TabsTrigger value="matches">Matches ({matches.length})</TabsTrigger>
              <TabsTrigger value="simulate">Simulate Match</TabsTrigger>
            </TabsList>

            {/* Teams Tab */}
            <TabsContent value="teams">
              <Card>
                <CardHeader>
                  <CardTitle>Registered Teams</CardTitle>
                  <CardDescription>
                    Manage all teams registered in the system
                  </CardDescription>
            </CardHeader>
            <CardContent>
                  <Table>
                      <TableHeader>
                        <TableRow>
                        <TableHead>Country</TableHead>
                        <TableHead>Federation</TableHead>
                        <TableHead>Manager</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Players</TableHead>
                        <TableHead>Registered</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                      {teams.map((team) => (
                        <TableRow key={team.id}>
                          <TableCell className="font-medium">{team.country}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{team.federation}</TableCell>
                          <TableCell>{team.manager}</TableCell>
                              <TableCell>
                            <Badge variant="outline">{team.rating.toFixed(1)}</Badge>
                              </TableCell>
                          <TableCell>{team.players.length}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(team.createdAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => setSelectedTeam(team)}
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-3xl">
                                  <DialogHeader>
                                    <DialogTitle>{team.country} - Full Squad</DialogTitle>
                                    <DialogDescription>
                                      Manager: {team.manager} | Rating: {team.rating.toFixed(1)}
                                    </DialogDescription>
                                  </DialogHeader>
                                  
                                  <ScrollArea className="h-[400px] pr-4">
                                    <div className="space-y-2">
                                      {team.players.map((player, idx) => (
                                        <div 
                                          key={idx}
                                          className={`p-3 rounded border ${
                                            player.isCaptain ? 'border-accent bg-accent/10' : 'border-border'
                                          }`}
                                        >
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                              <span className="text-sm text-muted-foreground">{idx + 1}</span>
                                              <span className="font-medium">{player.name}</span>
                                              {player.isCaptain && (
                                                <Badge variant="default">Captain</Badge>
                                              )}
                                            </div>
                                            <div className="flex gap-3 text-sm">
                                              <Badge variant="outline">{player.naturalPosition}</Badge>
                                              <span className="text-muted-foreground">
                                                GK:{player.ratings.GK} DF:{player.ratings.DF} MD:{player.ratings.MD} AT:{player.ratings.AT}
                                              </span>
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </ScrollArea>
                                </DialogContent>
                              </Dialog>

                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="destructive" size="sm">
                                    <Trash2 className="w-4 h-4" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Team?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete {team.country}? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteTeam(team.id)}>
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                              </TableCell>
                            </TableRow>
                      ))}
                      </TableBody>
                    </Table>

                  {teams.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      No teams registered yet
                  </div>
              )}
            </CardContent>
          </Card>
            </TabsContent>

            {/* Matches Tab */}
            <TabsContent value="matches">
          <Card>
            <CardHeader>
                  <CardTitle>Tournament Matches</CardTitle>
                  <CardDescription>
                    All bracket matches organized by round
                  </CardDescription>
            </CardHeader>
            <CardContent>
                  <div className="space-y-6">
                    {/* Quarter-Finals */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Quarter-Finals</h3>
                      <div className="space-y-2">
                        {matches.filter(m => m.roundStage === 'quarter').map((match) => (
                          <div key={match.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex-1">
                              <div className="flex items-center gap-4">
                                <div className="text-sm font-medium">{match.homeTeam}</div>
                                <Badge variant="outline">{match.homeScore}</Badge>
                                <span className="text-muted-foreground">vs</span>
                                <Badge variant="outline">{match.awayScore}</Badge>
                                <div className="text-sm font-medium">{match.awayTeam}</div>
                              </div>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant={
                                  match.status === 'completed' ? 'default' : 
                                  match.status === 'live' ? 'destructive' : 
                                  'secondary'
                                }>
                                  {match.status}
                                </Badge>
                                {match.winner && (
                                  <span className="text-sm text-muted-foreground">
                                    Winner: <span className="text-foreground font-medium">{match.winner}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                            {match.status !== 'completed' && match.homeTeam !== 'TBD' && (
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleSimulateMatch(match.id)}
                                  disabled={match.status === 'live'}
                                >
                                  <Zap className="w-4 h-4 mr-2" />
                                  Quick Simulate
                                </Button>
                                <Button 
                                  size="sm" 
                                  onClick={() => handlePlayMatch(match.id)}
                                  disabled={match.status === 'live'}
                                  className="gradient-primary"
                                >
                                  <Play className="w-4 h-4 mr-2" />
                                  Play Match
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Semi-Finals */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Semi-Finals</h3>
                      <div className="space-y-2">
                        {matches.filter(m => m.roundStage === 'semi').map((match) => (
                          <div key={match.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex-1">
                              <div className="flex items-center gap-4">
                                <div className="text-sm font-medium">{match.homeTeam}</div>
                                <Badge variant="outline">{match.homeScore}</Badge>
                                <span className="text-muted-foreground">vs</span>
                                <Badge variant="outline">{match.awayScore}</Badge>
                                <div className="text-sm font-medium">{match.awayTeam}</div>
                              </div>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant={
                                  match.status === 'completed' ? 'default' : 
                                  match.status === 'live' ? 'destructive' : 
                                  'secondary'
                                }>
                                  {match.status}
                                </Badge>
                                {match.winner && (
                                  <span className="text-sm text-muted-foreground">
                                    Winner: <span className="text-foreground font-medium">{match.winner}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                            {match.status !== 'completed' && match.homeTeam !== 'TBD' && (
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleSimulateMatch(match.id)}
                                  disabled={match.status === 'live'}
                                >
                                  <Zap className="w-4 h-4 mr-2" />
                                  Quick Simulate
                                </Button>
                                <Button 
                                  size="sm" 
                                  onClick={() => handlePlayMatch(match.id)}
                                  disabled={match.status === 'live'}
                                  className="gradient-primary"
                                >
                                  <Play className="w-4 h-4 mr-2" />
                                  Play Match
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Final */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Final</h3>
                      <div className="space-y-2">
                        {matches.filter(m => m.roundStage === 'final').map((match) => (
                          <div key={match.id} className="flex items-center justify-between p-4 border-2 border-primary rounded-lg bg-primary/5">
                            <div className="flex-1">
                              <div className="flex items-center gap-4">
                                <div className="text-sm font-medium">{match.homeTeam}</div>
                                <Badge variant="outline">{match.homeScore}</Badge>
                                <span className="text-muted-foreground">vs</span>
                                <Badge variant="outline">{match.awayScore}</Badge>
                                <div className="text-sm font-medium">{match.awayTeam}</div>
                              </div>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant={
                                  match.status === 'completed' ? 'default' : 
                                  match.status === 'live' ? 'destructive' : 
                                  'secondary'
                                }>
                                  {match.status}
                                </Badge>
                                {match.winner && (
                                  <span className="text-sm font-medium text-primary">
                                    🏆 Champion: {match.winner}
                                  </span>
                                )}
                              </div>
                            </div>
                            {match.status !== 'completed' && match.homeTeam !== 'TBD' && (
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleSimulateMatch(match.id)}
                                  disabled={match.status === 'live'}
                                >
                                  <Zap className="w-4 h-4 mr-2" />
                                  Quick Simulate
                                </Button>
                                <Button 
                                  size="sm" 
                                  onClick={() => handlePlayMatch(match.id)}
                                  disabled={match.status === 'live'}
                                  className="gradient-primary"
                                >
                                  <Play className="w-4 h-4 mr-2" />
                                  Play Final
                                </Button>
                              </div>
                            )}
                    </div>
                  ))}
                </div>
                    </div>

                    {matches.length === 0 && (
                      <div className="text-center py-12 text-muted-foreground">
                        <Trophy className="w-12 h-12 mx-auto mb-4 opacity-20" />
                        <p>No tournament matches yet</p>
                        <p className="text-sm mt-2">Click "Start Tournament" to create the bracket</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Simulate Match Tab */}
            <TabsContent value="simulate">
              <Card>
                <CardHeader>
                  <CardTitle>Manual Match Simulation</CardTitle>
                  <CardDescription>
                    Select and simulate any match from the bracket
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="match-select">Select Match</Label>
                    <Select value={selectedMatch} onValueChange={setSelectedMatch}>
                      <SelectTrigger id="match-select">
                        <SelectValue placeholder="Choose a match to simulate" />
                      </SelectTrigger>
                      <SelectContent>
                        {matches
                          .filter(m => m.status !== 'completed' && m.homeTeam !== 'TBD')
                          .map((match) => (
                            <SelectItem key={match.id} value={match.id}>
                              {match.stage}: {match.homeTeam} vs {match.awayTeam}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedMatch && (
                    <div className="p-4 border rounded-lg bg-muted/50">
                      {(() => {
                        const match = matches.find(m => m.id === selectedMatch);
                        return match ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-semibold">{match.homeTeam} vs {match.awayTeam}</div>
                                <div className="text-sm text-muted-foreground">{match.stage}</div>
                              </div>
                              <Badge>{match.status}</Badge>
                            </div>
                            
                            <Button 
                              className="w-full gradient-primary"
                              onClick={() => handleSimulateMatch(selectedMatch)}
                              disabled={match.status === 'live' || match.status === 'completed'}
                            >
                              <Play className="w-4 h-4 mr-2" />
                              Simulate This Match
                            </Button>

                            <Button 
                              variant="outline"
                              className="w-full"
                              onClick={() => navigate(`/simulate?matchId=${selectedMatch}`)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Watch Live Simulation
                            </Button>
                          </div>
                        ) : null;
                      })()}
                    </div>
                  )}

                  {matches.filter(m => m.status !== 'completed' && m.homeTeam !== 'TBD').length === 0 && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        No matches available to simulate. Either all matches are completed or teams are not yet determined.
                      </AlertDescription>
                    </Alert>
              )}
            </CardContent>
          </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

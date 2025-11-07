import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/public/Landing";
import Bracket from "./pages/public/Bracket";
import TopScorers from "./pages/public/TopScorers";
import Teams from "./pages/public/Teams";
import About from "./pages/public/About";
import Login from "./pages/auth/Login";
import Register from "./pages/federation/Register";
import SquadBuilder from "./pages/federation/SquadBuilder";
import FederationDashboard from "./pages/federation/Dashboard";
import EditSquad from "./pages/federation/EditSquad";
import Simulate from "./pages/match/Simulate";
import MatchDetail from "./pages/match/MatchDetail";
import Dashboard from "./pages/admin/Dashboard";
import AdminLogin from "./pages/admin/Login";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/bracket" element={<Bracket />} />
          <Route path="/top-scorers" element={<TopScorers />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/federation/register" element={<Register />} />
          <Route path="/federation/squad-builder" element={<SquadBuilder />} />
          <Route path="/federation/dashboard" element={<FederationDashboard />} />
          <Route path="/federation/edit-squad/:teamId" element={<EditSquad />} />
          <Route path="/simulate" element={<Simulate />} />
          <Route path="/match/simulate" element={<Simulate />} />
          <Route path="/match/:matchId" element={<MatchDetail />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/dashboard" element={<Dashboard />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

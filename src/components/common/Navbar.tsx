import { Link, useLocation } from "react-router-dom";
import { Trophy, Users, LayoutDashboard, Shield, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useMobile } from "@/hooks/use-mobile";
import MobileNav from "./MobileNav";

const Navbar = () => {
  const location = useLocation();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const isMobile = useMobile();

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    // Check if user is logged in and get their role
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserRole(payload.role || null);
      } catch (error) {
        console.error('Failed to decode token:', error);
        setUserRole(null);
      }
    } else {
      setUserRole(null);
    }
  }, [location.pathname]);

  const navLinks = (
    <>
      <Link
        to="/"
        className={`text-sm font-medium transition-smooth hover:text-primary ${
          isActive("/") ? "text-primary" : "text-foreground/80"
        }`}
      >
        Home
      </Link>
      <Link
        to="/teams"
        className={`text-sm font-medium transition-smooth hover:text-primary ${
          isActive("/teams") ? "text-primary" : "text-foreground/80"
        }`}
      >
        Teams
      </Link>
      <Link
        to="/bracket"
        className={`text-sm font-medium transition-smooth hover:text-primary ${
          isActive("/bracket") ? "text-primary" : "text-foreground/80"
        }`}
      >
        Bracket
      </Link>
      <Link
        to="/about"
        className={`text-sm font-medium transition-smooth hover:text-primary ${
          isActive("/about") ? "text-primary" : "text-foreground/80"
        }`}
      >
        About
      </Link>
    </>
  );

  const authAction = userRole === 'federation_rep' ? (
    <Link to="/federation/dashboard">
      <Button
        variant="outline"
        size="sm"
        className="gap-2 border-secondary/30 hover:border-secondary hover:bg-secondary/10"
      >
        <Shield className="w-4 h-4" />
        My Dashboard
      </Button>
    </Link>
  ) : userRole === 'admin' ? (
    <Link to="/admin">
      <Button
        variant="outline"
        size="sm"
        className="gap-2 border-primary/30 hover:border-primary hover:bg-primary/10"
      >
        <LayoutDashboard className="w-4 h-4" />
        Admin Dashboard
      </Button>
    </Link>
  ) : (
    <Link to="/login">
      <Button
        variant="outline"
        size="sm"
        className="gap-2 border-secondary/30 hover:border-secondary hover:bg-secondary/10"
      >
        <Users className="w-4 h-4" />
        Login / Register
      </Button>
    </Link>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 backdrop-blur-xl bg-background/80">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            {isMobile && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileNavOpen(true)}
                className="mr-2"
              >
                <Menu className="h-6 w-6" />
              </Button>
            )}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative">
                <Trophy className="w-8 h-8 text-primary transition-smooth group-hover:scale-110" />
                <div className="absolute inset-0 blur-xl bg-primary/20 group-hover:bg-primary/40 transition-smooth" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold gradient-text hidden sm:block">AfriCup Fantasy</span>
                <span className="text-xs text-muted-foreground hidden sm:block">Nations League 2025</span>
              </div>
            </Link>
          </div>

          {isMobile ? (
            <MobileNav
              isOpen={isMobileNavOpen}
              onClose={() => setIsMobileNavOpen(false)}
            >
              <div className="flex flex-col gap-4 px-4">
                {navLinks}
                <div className="pt-4 border-t border-border/40">
                  {authAction}
                </div>
              </div>
            </MobileNav>
          ) : (
            <div className="flex items-center gap-6">
              {navLinks}
              <div className="pl-6 ml-4 border-l border-border/40">
                {authAction}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

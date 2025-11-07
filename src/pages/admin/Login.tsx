import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Shield, Mail, Lock, Loader2, LogIn, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/common/Navbar";
import { toast } from "sonner";
import { authApi } from "@/services/api";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginData.email || !loginData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Login and get token
      const response = await authApi.login(loginData);

      // Check if user is an admin
      if (response.user.role !== 'admin') {
        toast.error("Access denied. Admin credentials required.");
        return;
      }

      // Store token and user data
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('userData', JSON.stringify(response.user));

      toast.success(`Welcome back, ${response.user.name}!`);
      navigate('/admin');
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-md">
          {/* Back Button */}
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-smooth mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-4">
              <Shield className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Administrator Access</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Admin <span className="gradient-text">Login</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Secure access to tournament management
            </p>
          </div>

          {/* Login Card */}
          <Card className="bg-gradient-card border-border/50 shadow-card">
            <CardHeader>
              <CardTitle className="text-2xl">Admin Dashboard Access</CardTitle>
              <CardDescription>
                Login with your administrator credentials
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-6">
                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="admin-email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary" />
                    Admin Email
                  </Label>
                  <Input
                    id="admin-email"
                    type="email"
                    placeholder="admin@africup.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    className="bg-background/50"
                    autoComplete="email"
                  />
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="admin-password" className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    Password
                  </Label>
                  <Input
                    id="admin-password"
                    type="password"
                    placeholder="Enter admin password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    className="bg-background/50"
                    autoComplete="current-password"
                  />
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full gradient-primary shadow-primary hover:scale-105 transition-bounce"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <LogIn className="w-5 h-5 mr-2" />
                      Access Admin Dashboard
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Security Notice */}
          <Card className="bg-card/50 border-destructive/30 mt-6">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-destructive mt-0.5" />
                <div>
                  <h3 className="font-semibold mb-1 text-destructive">Restricted Access</h3>
                  <p className="text-sm text-muted-foreground">
                    This area is restricted to authorized administrators only. 
                    Unauthorized access attempts are logged and monitored.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Federation Login Link */}
          <div className="text-center mt-6">
            <p className="text-sm text-muted-foreground mb-2">
              Are you a federation representative?
            </p>
            <Link to="/federation/register">
              <Button variant="outline" size="sm">
                Federation Login
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;


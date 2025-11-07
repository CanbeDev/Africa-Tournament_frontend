import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Flag, User, Mail, Lock, ArrowRight, Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/common/Navbar";
import { toast } from "sonner";
import { authApi } from "@/services/api";

const africanCountries = [
  "Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cameroon", "Central African Republic", "Chad", "Comoros",
  "Congo", "Democratic Republic of the Congo", "Djibouti", "Egypt",
  "Equatorial Guinea", "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia",
  "Ghana", "Guinea", "Guinea-Bissau", "Ivory Coast", "Kenya", "Lesotho",
  "Liberia", "Libya", "Madagascar", "Malawi", "Mali", "Mauritania",
  "Mauritius", "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria",
  "Rwanda", "São Tomé and Príncipe", "Senegal", "Seychelles", "Sierra Leone",
  "Somalia", "South Africa", "South Sudan", "Sudan", "Tanzania", "Togo",
  "Tunisia", "Uganda", "Zambia", "Zimbabwe"
];

const Register = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    federation: "",
    country: "",
    managerName: "",
    email: "",
    password: "",
  });
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.federation || !formData.country || !formData.managerName || !formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    // Validate password strength
    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    
    if (!/[A-Z]/.test(formData.password)) {
      toast.error("Password must include at least one uppercase letter");
      return;
    }
    
    if (!/[0-9]/.test(formData.password)) {
      toast.error("Password must include at least one number");
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Register user and get token
      const response = await authApi.register({
        email: formData.email,
        password: formData.password,
        role: 'federation_rep',
        name: formData.managerName,
        country: formData.country,
        federation: formData.federation,
      });

      // Store token and user data
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('userData', JSON.stringify(response.user));
      localStorage.setItem('federationRegistration', JSON.stringify({
        federation: formData.federation,
        country: formData.country,
        managerName: formData.managerName,
        email: formData.email,
      }));

      toast.success(`Welcome, ${formData.managerName}! Let's build your squad.`);
      navigate('/federation/squad-builder');
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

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

      // Store token and user data
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('userData', JSON.stringify(response.user));

      // Check if user is admin - redirect to admin dashboard
      if (response.user.role === 'admin') {
        toast.success(`Welcome back, Admin ${response.user.name}!`);
        navigate('/admin');
        return;
      }

      // Federation rep flow
      localStorage.setItem('federationRegistration', JSON.stringify({
        federation: response.user.federation,
        country: response.user.country,
        managerName: response.user.name,
        email: response.user.email,
      }));

      toast.success(`Welcome back, ${response.user.name}!`);
      
      // Check if user has a team already
      try {
        const { teamRegistrationApi } = await import('@/services/api');
        const teamResponse = await teamRegistrationApi.getMyTeam(response.token);
        
        // User has a team, go to dashboard
        if (teamResponse.data?.team) {
          navigate('/federation/dashboard');
        } else {
          // No team yet, go to squad builder
          navigate('/federation/squad-builder');
        }
      } catch (error) {
        // If error (likely no team), go to squad builder
        console.log('No team found, redirecting to squad builder');
        navigate('/federation/squad-builder');
      }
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
        <div className="container mx-auto px-4 max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/30 mb-4">
              <Flag className="w-4 h-4 text-secondary" />
              <span className="text-sm font-semibold text-secondary">Federation Registration</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Join the <span className="gradient-text">Tournament</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Register your nation and build a championship-winning squad
            </p>
          </div>

          {/* Registration/Login Tabs */}
          <Card className="bg-gradient-card border-border/50 shadow-card">
            <Tabs defaultValue="register" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="register">Register</TabsTrigger>
                <TabsTrigger value="login">Login</TabsTrigger>
              </TabsList>

              {/* Register Tab */}
              <TabsContent value="register">
                <CardHeader>
                  <CardTitle className="text-2xl">Create Account</CardTitle>
                  <CardDescription>
                    Register as a federation representative to build your squad
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRegister} className="space-y-6">
                {/* Federation Name */}
                <div className="space-y-2">
                  <Label htmlFor="federation" className="flex items-center gap-2">
                    <Flag className="w-4 h-4 text-primary" />
                    Federation Name
                  </Label>
                  <Input
                    id="federation"
                    type="text"
                    placeholder="e.g., Nigerian Football Federation"
                    value={formData.federation}
                    onChange={(e) => setFormData({ ...formData, federation: e.target.value })}
                    className="bg-background/50"
                  />
                </div>

                {/* Country Selection */}
                <div className="space-y-2">
                  <Label htmlFor="country" className="flex items-center gap-2">
                    <Flag className="w-4 h-4 text-primary" />
                    Select Your Country
                  </Label>
                  <Select value={formData.country} onValueChange={(value) => setFormData({ ...formData, country: value })}>
                    <SelectTrigger className="bg-background/50">
                      <SelectValue placeholder="Choose your nation" />
                    </SelectTrigger>
                    <SelectContent>
                      {africanCountries.map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Manager Name */}
                <div className="space-y-2">
                  <Label htmlFor="managerName" className="flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    Manager Name
                  </Label>
                  <Input
                    id="managerName"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.managerName}
                    onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
                    className="bg-background/50"
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary" />
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="manager@federation.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-background/50"
                  />
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Min 8 characters, 1 uppercase, 1 number"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="bg-background/50"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Password must be at least 8 characters and include uppercase letters and numbers
                  </p>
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
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Continue to Squad Builder
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
              </TabsContent>

              {/* Login Tab */}
              <TabsContent value="login">
                <CardHeader>
                  <CardTitle className="text-2xl">Welcome Back</CardTitle>
                  <CardDescription>
                    Login to manage your team and build your squad
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleLogin} className="space-y-6">
                    {/* Email */}
                    <div className="space-y-2">
                      <Label htmlFor="login-email" className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-primary" />
                        Email Address
                      </Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="manager@federation.com"
                        value={loginData.email}
                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                        className="bg-background/50"
                      />
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                      <Label htmlFor="login-password" className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-primary" />
                        Password
                      </Label>
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="Enter your password"
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        className="bg-background/50"
                      />
                    </div>

                    {/* Submit Button */}
                    <Button 
                      type="submit" 
                      size="lg" 
                      className="w-full gradient-secondary shadow-secondary hover:scale-105 transition-bounce"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Logging in...
                        </>
                      ) : (
                        <>
                          <LogIn className="w-5 h-5 mr-2" />
                          Login to Squad Builder
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </TabsContent>
            </Tabs>
          </Card>

          {/* Info Cards */}
          <div className="grid md:grid-cols-2 gap-4 mt-8">
            <Card className="bg-card/50 border-primary/30">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-2 text-primary">What's Next?</h3>
                <p className="text-sm text-muted-foreground">
                  After registration, you'll build your 23-player squad with positions and ratings
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-secondary/30">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-2 text-secondary">Tournament Format</h3>
                <p className="text-sm text-muted-foreground">
                  8 teams compete in knockout stages: Quarter Finals, Semi Finals, and the Grand Final
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, User, Coins, Trophy, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import { authService } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TEAM_OPTIONS = [
  '49ers', 'Cowboys', 'Patriots', 'Bills', 'Rams', 'Seahawks',
  'Chiefs', 'Buccaneers', 'Packers', 'Vikings', 'Eagles', 'Giants',
  'Steelers', 'Ravens', 'Bengals', 'Browns', 'Colts', 'Titans',
  'Jaguars', 'Texans', 'Broncos', 'Chargers', 'Raiders', 'Dolphins',
  'Jets', 'Falcons', 'Panthers', 'Saints', 'Cardinals', 'Lions',
  'Bears', 'Commanders'
];

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [registerData, setRegisterData] = useState({
    username: "",
    displayName: "",
    password: "",
    favoriteTeams: [] as string[],
  });
  const { toast } = useToast();

  const handleLogin = async () => {
    if (!loginData.username.trim()) {
      toast({
        title: "Error",
        description: "Please enter a username",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.login(loginData);
      if (result.success) {
        toast({
          title: "Welcome back!",
          description: `Hello ${result.user?.displayName}`,
        });
        onOpenChange(false);
        setLoginData({ username: "", password: "" });
      } else {
        toast({
          title: "Login failed",
          description: result.error,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!registerData.username.trim() || !registerData.displayName.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.register(registerData);
      if (result.success) {
        toast({
          title: "Welcome to NextPlay!",
          description: `Hello ${result.user?.displayName}! You start with 1,000 PlayCoins.`,
        });
        onOpenChange(false);
        setRegisterData({ username: "", displayName: "", password: "", favoriteTeams: [] });
      } else {
        toast({
          title: "Registration failed",
          description: result.error,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTeam = (team: string) => {
    setRegisterData(prev => ({
      ...prev,
      favoriteTeams: prev.favoriteTeams.includes(team)
        ? prev.favoriteTeams.filter(t => t !== team)
        : [...prev.favoriteTeams, team].slice(0, 3) // Max 3 teams
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-slate-900/95 backdrop-blur-xl border-slate-700/50 shadow-2xl">
        <DialogHeader className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <DialogTitle className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500">
              NextPlay
            </DialogTitle>
          </div>
          <p className="text-gray-300 text-sm">
            Real-time sports predictions
          </p>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 bg-slate-800/50 border-slate-700">
            <TabsTrigger 
              value="login" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white"
            >
              Sign In
            </TabsTrigger>
            <TabsTrigger 
              value="register"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
            >
              Sign Up
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-username" className="text-gray-300 flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Username</span>
              </Label>
              <Input
                id="login-username"
                value={loginData.username}
                onChange={(e) => setLoginData(prev => ({ ...prev, username: e.target.value }))}
                placeholder="Enter your username"
                className="bg-slate-800/50 border-slate-700 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>

            <div className="text-center text-xs text-gray-400">
              Demo mode: No password required
            </div>

            <Button 
              onClick={handleLogin} 
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold py-2.5 transition-all duration-200 transform hover:scale-105"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                'Sign In'
              )}
            </Button>
          </TabsContent>

          <TabsContent value="register" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="register-username" className="text-gray-300 flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Username *</span>
              </Label>
              <Input
                id="register-username"
                value={registerData.username}
                onChange={(e) => setRegisterData(prev => ({ ...prev, username: e.target.value }))}
                placeholder="Choose a username"
                className="bg-slate-800/50 border-slate-700 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-purple-500/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-display" className="text-gray-300 flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span>Display Name *</span>
              </Label>
              <Input
                id="register-display"
                value={registerData.displayName}
                onChange={(e) => setRegisterData(prev => ({ ...prev, displayName: e.target.value }))}
                placeholder="How others will see you"
                className="bg-slate-800/50 border-slate-700 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-purple-500/20"
              />
            </div>


            <div className="space-y-2">
              <Label className="text-gray-300 flex items-center space-x-2">
                <Trophy className="w-4 h-4" />
                <span>Favorite Teams (optional)</span>
              </Label>
              <div className="grid grid-cols-4 gap-2 max-h-32 overflow-y-auto">
                {TEAM_OPTIONS.map((team) => (
                  <Badge
                    key={team}
                    variant={registerData.favoriteTeams.includes(team) ? "default" : "outline"}
                    className={`cursor-pointer text-xs transition-all duration-200 hover:scale-105 ${
                      registerData.favoriteTeams.includes(team) 
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0" 
                        : "bg-slate-800/50 border-slate-700 text-gray-300 hover:bg-slate-700/50"
                    }`}
                    onClick={() => toggleTeam(team)}
                  >
                    {team}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-gray-400">
                Select up to 3 teams ({registerData.favoriteTeams.length}/3)
              </p>
            </div>

            <Button 
              onClick={handleRegister} 
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-2.5 transition-all duration-200 transform hover:scale-105"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating account...</span>
                </div>
              ) : (
                'Create Account'
              )}
            </Button>

            <Card className="p-4 bg-slate-800/30 border-slate-700/50">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <Coins className="w-4 h-4 text-yellow-500" />
                  <span>Start with 1,000 PlayCoins</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <Trophy className="w-4 h-4 text-blue-500" />
                  <span>Join live predictions</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <User className="w-4 h-4 text-green-500" />
                  <span>Track your stats</span>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

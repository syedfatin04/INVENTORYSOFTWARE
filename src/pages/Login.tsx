import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Mail, Lock, Eye, EyeOff, LogIn, Users, Shield, Briefcase, Calculator, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';

const roleIcons = {
  admin: Shield,
  manager: Briefcase,
  accountant: Calculator,
  staff: UserCircle,
};

const roleColors = {
  admin: 'from-red-500 to-orange-500',
  manager: 'from-blue-500 to-cyan-500',
  accountant: 'from-green-500 to-emerald-500',
  staff: 'from-purple-500 to-pink-500',
};

export default function Login() {
  const navigate = useNavigate();
  const { login, users } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showUserList, setShowUserList] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      const success = login(formData.email, formData.password);
      if (success) {
        toast({
          title: 'Welcome back!',
          description: 'You have successfully logged in.',
        });
        navigate('/');
      } else {
        toast({
          title: 'Login Failed',
          description: 'Invalid email or password. Please try again.',
          variant: 'destructive',
        });
      }
      setIsLoading(false);
    }, 800);
  };

  const handleQuickLogin = (email: string, password: string) => {
    setFormData({ email, password });
    setShowUserList(false);
  };

  const passwords: Record<string, string> = {
    'admin@saqr.ae': 'admin123',
    'manager@saqr.ae': 'manager123',
    'accountant@saqr.ae': 'accountant123',
    'staff@saqr.ae': 'staff123',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-4xl"
      >
        <div className="bg-card rounded-xl sm:rounded-2xl shadow-2xl border border-border overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            <div className="lg:w-1/2 p-4 sm:p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-border">
              <div className="flex flex-col items-center mb-4 sm:mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                  className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-info to-primary flex items-center justify-center shadow-lg mb-3 sm:mb-4"
                >
                  <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </motion.div>
                  <h1 className="text-xl sm:text-2xl font-bold text-foreground">SAQR</h1>
                <p className="text-muted-foreground text-xs sm:text-sm mt-1">Sign in to your account</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="pl-10 sm:pl-11 h-10 sm:h-11"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="pl-10 sm:pl-11 pr-10 sm:pr-11 h-10 sm:h-11"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded border-border" />
                    <span className="text-muted-foreground">Remember me</span>
                  </label>
                  <a href="#" className="text-primary hover:underline">Forgot password?</a>
                </div>

                <Button
                  type="submit"
                  className="w-full h-10 sm:h-11"
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                    />
                  ) : (
                    <>
                      <LogIn className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                      Sign In
                    </>
                  )}
                </Button>
              </form>
            </div>

            <div className="lg:w-1/2 p-4 sm:p-6 lg:p-8 bg-secondary/20">
              <div className="flex items-center gap-2 mb-4 sm:mb-6">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                <h2 className="text-base sm:text-lg font-semibold">Quick Login</h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">Select a user to auto-fill credentials:</p>
              
              <div className="space-y-2 sm:space-y-3 max-h-[200px] sm:max-h-[300px] overflow-y-auto">
                {users.map((user, index) => {
                  const Icon = roleIcons[user.role];
                  const colorClass = roleColors[user.role];
                  return (
                    <motion.button
                      key={user.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => handleQuickLogin(user.email, passwords[user.email])}
                      className="w-full p-3 sm:p-4 rounded-lg sm:rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-md transition-all text-left group"
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center flex-shrink-0`}>
                          <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm sm:text-base text-foreground group-hover:text-primary transition-colors truncate">
                            {user.name}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                        </div>
                        <div className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground capitalize hidden sm:block">
                          {user.role}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-4 sm:mt-6 p-3 sm:p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  <strong>Demo Passwords:</strong><br />
                  <span className="hidden sm:inline">Admin: admin123 | Manager: manager123<br />
                  Accountant: accountant123 | Staff: staff123</span>
                  <span className="sm:hidden">admin123 | manager123 | accountant123 | staff123</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4 sm:mt-6">
          © 2026 SAQR. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
}

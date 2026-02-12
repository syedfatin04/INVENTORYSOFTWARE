import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'staff' | 'accountant';
  avatar?: string;
  department?: string;
}

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (email: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const SAMPLE_USERS: User[] = [
  { id: '1', name: 'Ahmed Al Mansoor', email: 'admin@saqr.ae', role: 'admin', department: 'Management' },
  { id: '2', name: 'Sara Hassan', email: 'manager@saqr.ae', role: 'manager', department: 'Operations' },
  { id: '3', name: 'Mohammed Ali', email: 'accountant@saqr.ae', role: 'accountant', department: 'Finance' },
  { id: '4', name: 'Fatima Noor', email: 'staff@saqr.ae', role: 'staff', department: 'Sales' },
];

const USER_PASSWORDS: Record<string, string> = {
  'admin@saqr.ae': 'admin123',
  'manager@saqr.ae': 'manager123',
  'accountant@saqr.ae': 'accountant123',
  'staff@saqr.ae': 'staff123',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('saqr_auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.user) {
          setUser(parsed.user);
        }
      } catch {}
    }
  }, []);

  const login = (email: string, password: string): boolean => {
    const foundUser = SAMPLE_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    const correctPassword = USER_PASSWORDS[email.toLowerCase()];
    
    if (foundUser && correctPassword === password) {
      setUser(foundUser);
      localStorage.setItem('saqr_auth', JSON.stringify({ user: foundUser, loggedIn: true }));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('saqr_auth');
  };

  return (
    <AuthContext.Provider value={{ user, users: SAMPLE_USERS, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}

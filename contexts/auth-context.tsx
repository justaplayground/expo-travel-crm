import { ENABLE_AUTH_BYPASS } from '@/constants/env';
import { apiClient, Session, User } from '@/lib/api';
import { createContext, useContext, useEffect, useState } from 'react';

// Local admin bypass for testing
// This allows bypassing Supabase authentication during development
// Credentials: admin@local.dev / admin123
// Or use the bypass button on the login screen
const LOCAL_ADMIN_EMAIL = 'admin@local.dev';
const LOCAL_ADMIN_PASSWORD = 'admin123';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  bypassAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored session in AsyncStorage or similar
    // For now, we'll start with no session and let user login
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      // Check for local admin bypass
      if (ENABLE_AUTH_BYPASS && email === LOCAL_ADMIN_EMAIL && password === LOCAL_ADMIN_PASSWORD) {
        const mockUser: User = {
          id: 'local-admin-123',
          email: LOCAL_ADMIN_EMAIL,
          full_name: 'Local Admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        
        const mockSession: Session = {
          access_token: 'local-admin-token',
          refresh_token: 'local-admin-refresh',
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          token_type: 'bearer',
          user: mockUser,
        };
        
        setSession(mockSession);
        setUser(mockUser);
        apiClient.setToken('local-admin-token');
        return { error: null };
      }

      const { data, error } = await apiClient.signIn(email, password);
      
      if (error) {
        return { error };
      }

      if (data) {
        setSession(data);
        setUser(data.user);
        apiClient.setToken(data.access_token);
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const { data, error } = await apiClient.signUp(email, password, fullName);

      if (error) return { error };

      if (data) {
        setSession(data);
        setUser(data.user);
        apiClient.setToken(data.access_token);
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    setSession(null);
    setUser(null);
    apiClient.setToken(null);
  };

  const bypassAuth = () => {
    if (ENABLE_AUTH_BYPASS) {
      const mockUser: User = {
        id: 'local-admin-123',
        email: LOCAL_ADMIN_EMAIL,
        full_name: 'Local Admin',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      const mockSession: Session = {
        access_token: 'local-admin-token',
        refresh_token: 'local-admin-refresh',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        token_type: 'bearer',
        user: mockUser,
      };
      
      setSession(mockSession);
      setUser(mockUser);
      apiClient.setToken('local-admin-token');
    }
  };

  return (
    <AuthContext.Provider
      value={{ session, user, loading, signIn, signUp, signOut, bypassAuth }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { blink } from '../lib/blink';

interface User {
  id: string;
  email: string;
  displayName: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = (blink.auth as any).onAuthStateChanged((authUser: any) => {
      if (authUser) {
        setUser({
          id: authUser.id,
          email: authUser.email,
          displayName: authUser.displayName || authUser.email.split('@')[0],
          role: authUser.role || 'user'
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      await (blink.auth as any).signIn(email, password);
      toast.success('Успешный вход!');
    } catch (e: any) {
      console.error('Login failed', e);
      throw new Error(e.message || 'Ошибка входа');
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      await (blink.auth as any).signUp(email, password, { displayName: name });
      toast.success('Регистрация успешна!');
    } catch (e: any) {
      console.error('Registration failed', e);
      throw new Error(e.message || 'Ошибка регистрации');
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await (blink.auth as any).resetPassword(email);
      toast.success('Инструкции отправлены на email');
    } catch (e: any) {
      toast.error('Ошибка сброса пароля');
    }
  };

  const logout = async () => {
    await (blink.auth as any).signOut();
    setUser(null);
  };

  const isAdmin = user?.role === 'admin' || user?.email === 'greef295@yandex.ru';

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, register, resetPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

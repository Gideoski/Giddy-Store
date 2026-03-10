'use client';

import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  User
} from 'firebase/auth';
import { useAuth as useFirebaseAuth, useUser } from '@/firebase';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const auth = useFirebaseAuth();
  const { user, isUserLoading } = useUser();

  const login = async (email: string, password: string): Promise<void> => {
    // Standardize input to prevent whitespace errors
    await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  };

  const signup = async (email: string, password: string): Promise<void> => {
    await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  };
  
  const logout = async (): Promise<void> => {
    await signOut(auth);
  };
  
  const resetPassword = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  };

  const value = useMemo(() => ({
    user,
    isLoading: isUserLoading,
    login,
    signup,
    logout,
    resetPassword
  }), [user, isUserLoading, auth]);

  return (
    <AuthContext.Provider value={value}>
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

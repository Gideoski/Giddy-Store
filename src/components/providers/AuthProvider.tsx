'use client';

import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  User
} from 'firebase/auth';
import { useAuth as useFirebaseAuth } from '@/firebase';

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
  // We use the auth state already managed by the FirebaseProvider
  const { user, isUserLoading: isLoading } = { user: auth.currentUser, isUserLoading: false }; 
  // Actually, we should get the user from the hook to stay reactive
  const { user: reactiveUser, isUserLoading: reactiveLoading } = useFirebaseAuthUser();

  const login = async (email: string, password: string): Promise<void> => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signup = async (email: string, password: string): Promise<void> => {
    await createUserWithEmailAndPassword(auth, email.trim(), password);
  };
  
  const logout = async (): Promise<void> => {
    await signOut(auth);
  };
  
  const resetPassword = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const value = useMemo(() => ({
    user: reactiveUser,
    isLoading: reactiveLoading,
    login,
    signup,
    logout,
    resetPassword
  }), [reactiveUser, reactiveLoading, auth]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Helper hook to access reactive user state from FirebaseProvider
function useFirebaseAuthUser() {
  const { user, isUserLoading } = useFirebaseAuth();
  return { user, isUserLoading };
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

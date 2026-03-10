'use client';

import React, { createContext, useContext, ReactNode, useMemo, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  deleteUser,
  User,
  type UserCredential
} from 'firebase/auth';
import { useAuth as useFirebaseAuth, useUser, useFirestore } from '@/firebase';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const auth = useFirebaseAuth();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();

  const ensureUserProfile = async (authUser: User) => {
    if (!db) return;
    
    // 1. Ensure standard user profile
    const userRef = doc(db, 'users', authUser.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        id: authUser.uid,
        email: authUser.email,
        firstName: authUser.displayName?.split(' ')[0] || 'User',
        lastName: authUser.displayName?.split(' ').slice(1).join(' ') || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    }

    // 2. BOOTSTRAP ADMIN: If this is the owner, ensure they are in the admins collection
    const ownerEmail = 'gideonjackbara@gmail.com';
    if (authUser.email?.toLowerCase() === ownerEmail.toLowerCase()) {
      const adminRef = doc(db, 'admins', authUser.uid);
      const adminSnap = await getDoc(adminRef);
      if (!adminSnap.exists()) {
        await setDoc(adminRef, {
          email: authUser.email,
          role: 'owner',
          bootstrappedAt: new Date().toISOString()
        }, { merge: true });
      }
    }
  };

  // Run profile check whenever user state changes to logged in
  useEffect(() => {
    if (user) {
      ensureUserProfile(user);
    }
  }, [user]);

  const login = async (email: string, password: string): Promise<void> => {
    const cred: UserCredential = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    if (cred.user) {
      await ensureUserProfile(cred.user);
    }
  };

  const signup = async (email: string, password: string): Promise<void> => {
    const cred: UserCredential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    if (cred.user) {
      await ensureUserProfile(cred.user);
    }
  };
  
  const logout = async (): Promise<void> => {
    await signOut(auth);
  };
  
  const resetPassword = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  };

  const deleteAccount = async (): Promise<void> => {
    if (!auth.currentUser || !db) return;
    const currentUser = auth.currentUser;
    const uid = currentUser.uid;

    try {
      // 1. Delete Firestore record first
      const userRef = doc(db, 'users', uid);
      await deleteDoc(userRef);

      // 2. Delete the actual Auth account
      // Note: This may throw "auth/requires-recent-login" if the user hasn't logged in recently.
      await deleteUser(currentUser);
    } catch (error: any) {
      throw error;
    }
  };

  const value = useMemo(() => ({
    user,
    isLoading: isUserLoading,
    login,
    signup,
    logout,
    resetPassword,
    deleteAccount
  }), [user, isUserLoading]);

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
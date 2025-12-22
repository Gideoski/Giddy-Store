'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';

// This is a simplified mock user type.
type User = {
  uid: string;
  email: string;
  isAdmin?: boolean;
};

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// This provider simulates a full authentication flow without a backend.
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On initial load, check if a mock user session exists in localStorage.
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('mock-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('mock-user');
    }
    setIsLoading(false);
  }, []);

  // Persist user to localStorage whenever it changes.
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('mock-user', JSON.stringify(user));
      } else {
        localStorage.removeItem('mock-user');
      }
    } catch (error) {
      console.error("Failed to save user to localStorage", error);
    }
  }, [user]);

  // Mock login function
  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Basic validation
        if (!email || !password) {
          setIsLoading(false);
          return reject(new Error('Email and password are required.'));
        }
        if (password.length < 6) {
          setIsLoading(false);
          return reject(new Error('Incorrect username or password.'));
        }
        
        // Specific logic for admin user
        const isAdmin = email === 'admin@example.com';
        const newUser: User = {
          email,
          uid: isAdmin ? 'admin-uid' : 'user1-uid', // Assign a consistent UID
          isAdmin,
        };
        
        setUser(newUser);
        setIsLoading(false);
        resolve();
      }, 1000);
    });
  };

  // Mock signup function
  const signup = async (email: string, password: string): Promise<void> => {
    // For this mock, signup is the same as login.
    return login(email, password);
  };
  
  // Mock logout function
  const logout = async (): Promise<void> => {
    setIsLoading(true);
    return new Promise((resolve) => {
        setTimeout(() => {
            setUser(null);
            setIsLoading(false);
            resolve();
        }, 500)
    });
  };
  
  // Mock password reset function
  const resetPassword = async (email: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (!email) {
                return reject(new Error('Please provide an email.'));
            }
            console.log(`Password reset email would be sent to ${email}`);
            resolve();
        }, 1000);
    });
  };

  const value = useMemo(() => ({
    user,
    isLoading,
    login,
    signup,
    logout,
    resetPassword
  }), [user, isLoading]);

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

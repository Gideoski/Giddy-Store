'use client';

import { useMemo } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';

/**
 * A mock hook to determine if the current user is an administrator.
 * @returns An object containing `isAdmin` (boolean) and `isLoading` (boolean).
 */
export function useAdmin() {
  const { user, isLoading: isAuthLoading } = useAuth();

  const result = useMemo(() => {
    // For this mock setup, we'll consider a specific email as the admin.
    // In a real app, this role would come from your backend.
    const isAdmin = user?.email === 'admin@example.com';
    
    // The overall loading state is true if the auth check is in progress.
    const isLoading = isAuthLoading;

    return { isAdmin, isLoading };
  }, [user, isAuthLoading]);

  return result;
}

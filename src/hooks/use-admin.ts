'use client';

import { useMemo } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * A hook to determine if the current user is an administrator by checking Firestore.
 * @returns An object containing `isAdmin` (boolean) and `isLoading` (boolean).
 */
export function useAdmin() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const db = useFirestore();

  const adminDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'admins', user.uid);
  }, [db, user?.uid]);

  const { data: adminDoc, isLoading: isDocLoading } = useDoc(adminDocRef);

  const result = useMemo(() => {
    // If we have a document in the /admins collection for this user, they are an admin.
    const isAdmin = !!adminDoc;
    const isLoading = isAuthLoading || isDocLoading;

    return { isAdmin, isLoading };
  }, [adminDoc, isAuthLoading, isDocLoading]);

  return result;
}

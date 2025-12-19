'use client';

import { useMemo } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * A hook to determine if the current user is an administrator.
 * It now correctly handles loading states to prevent permission errors.
 * @returns An object containing `isAdmin` (boolean) and `isAuthLoading` (boolean).
 */
export function useAdmin() {
  const { user, isUserLoading: isAuthLoading } = useUser();
  const firestore = useFirestore();

  // Create a memoized reference to the user's document.
  // This ref is stable and only changes if the user's UID or firestore instance changes.
  const userDocRef = useMemoFirebase(() => {
    // CRITICAL FIX: Only create a reference if auth is complete AND we have a user.
    if (!isAuthLoading && user?.uid && firestore) {
      return doc(firestore, 'users', user.uid);
    }
    // In all other cases (loading, no user), return null to prevent any query.
    return null;
  }, [user?.uid, firestore, isAuthLoading]);

  // Use the useDoc hook with the stable reference.
  // isDocLoading will be true while the document is being fetched.
  const { data: userDoc, isLoading: isDocLoading } = useDoc<{ isAdmin?: boolean }>(userDocRef);

  // Memoize the final result to prevent re-renders in consuming components.
  const result = useMemo(() => {
    // The user is an admin if the isAdmin field in their document is explicitly true.
    // This check is only performed if we have a document.
    const isAdmin = !!user && userDoc?.isAdmin === true;
    
    // The overall loading state is true if either the initial auth check or the document fetch is in progress.
    // This ensures dependent components wait until the admin status is definitive.
    const isLoading = isAuthLoading || isDocLoading;

    return { isAdmin, isAuthLoading: isLoading };
  }, [user, userDoc, isAuthLoading, isDocLoading]);

  return result;
}

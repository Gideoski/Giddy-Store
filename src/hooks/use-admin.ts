'use client';

import { useMemo } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * A hook to determine if the current user is an administrator.
 * @returns An object containing `isAdmin` (boolean) and `isAuthLoading` (boolean).
 */
export function useAdmin() {
  const { user, isUserLoading: isAuthLoading } = useUser();
  const firestore = useFirestore();

  // Create a memoized reference to the user's document.
  // This ref is stable and only changes if the user's UID or firestore instance changes.
  const userDocRef = useMemoFirebase(() => {
    // Only create a reference if we have a user and firestore is available.
    if (user?.uid && firestore) {
      return doc(firestore, 'users', user.uid);
    }
    return null; // Return null if not logged in, preventing invalid queries.
  }, [user?.uid, firestore]);

  // Use the useDoc hook with the stable reference.
  // isDocLoading will be true while the document is being fetched.
  const { data: userDoc, isLoading: isDocLoading } = useDoc<{ isAdmin?: boolean }>(userDocRef);

  // Memoize the final result to prevent re-renders in consuming components.
  const result = useMemo(() => {
    // The user is an admin if the isAdmin field in their document is explicitly true.
    const isAdmin = userDoc?.isAdmin === true;
    
    // The overall loading state is true if either the initial auth check or the document fetch is in progress.
    const isLoading = isAuthLoading || isDocLoading;

    return { isAdmin, isAuthLoading: isLoading };
  }, [userDoc, isAuthLoading, isDocLoading]);

  return result;
}

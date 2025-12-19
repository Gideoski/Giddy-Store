'use client';

import { useMemo } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

type UserProfile = {
  isAdmin?: boolean;
};

/**
 * A hook to determine if the current user is an administrator.
 *
 * This hook is designed to be robust against race conditions during the
 * authentication loading state. It explicitly waits for authentication to
 * resolve (`isAuthLoading === false`) before attempting to fetch the user's
 * profile from Firestore. This prevents invalid queries from being made
 * with an undefined user ID, which would otherwise cause permission errors.
 *
 * @returns An object containing:
 *  - `isAdmin`: A boolean that is `true` only if the user is authenticated and their
 *    profile document in Firestore has `isAdmin: true`. Defaults to `false`.
 *  - `isLoading`: A boolean that is `true` while either the authentication
 *    state or the user's profile is being loaded.
 */
export function useAdmin() {
  const { user, isUserLoading: isAuthLoading } = useUser();
  const firestore = useFirestore();

  // **CRITICAL LOGIC**: Only create a document reference if authentication is
  // fully resolved (`isAuthLoading` is false) AND a user object with a UID exists.
  // This is the definitive fix to prevent queries with an undefined path.
  const userDocRef = useMemoFirebase(() => {
    if (isAuthLoading || !user?.uid || !firestore) {
      return null;
    }
    return doc(firestore, 'users', user.uid);
  }, [isAuthLoading, user, firestore]);

  // `useDoc` will safely handle the `null` reference, waiting until a valid one is provided.
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

  // The overall loading state is true if auth is still loading, OR if we are
  // waiting for the profile to load (which only happens after auth is complete).
  const isLoading = isAuthLoading || (!!user && isProfileLoading);

  // Memoize the final `isAdmin` result.
  const isAdmin = useMemo(() => {
    // If we are loading, or if there's no authenticated user, they cannot be an admin.
    if (isLoading || !user) {
      return false;
    }
    // The user is an admin only if their profile explicitly has `isAdmin: true`.
    return userProfile?.isAdmin === true;
  }, [isLoading, user, userProfile]);

  return {
    isAdmin,
    isLoading,
  };
}

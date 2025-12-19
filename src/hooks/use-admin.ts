'use client';

import { useMemo } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

type UserProfile = {
  isAdmin?: boolean;
};

export function useAdmin() {
  const { user, isUserLoading: isAuthLoading } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    // CRITICAL FIX: Do not create a reference until authentication is complete and we have a user.
    if (isAuthLoading || !user?.uid || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [isAuthLoading, user, firestore]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);
  
  // Overall loading is true if auth is loading OR (if we have a user but are still fetching their profile)
  const isLoading = isAuthLoading || (user && isProfileLoading);

  const isAdmin = useMemo(() => {
    // Default to false while loading to prevent flashes of admin content.
    if (isLoading) {
      return false;
    }
    // Once loaded, if there's no user, they can't be an admin.
    if (!user) {
      return false;
    }
    // Otherwise, check their profile.
    return userProfile?.isAdmin === true;
  }, [isLoading, user, userProfile]);

  return {
    isAdmin,
    isLoading,
  };
}

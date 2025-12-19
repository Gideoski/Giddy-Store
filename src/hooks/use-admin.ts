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
    if (!user?.uid || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user?.uid, firestore]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);
  
  // Overall loading is true if auth is loading OR if we have a user but are still fetching their profile.
  const isLoading = isAuthLoading || (!!user && isProfileLoading);

  const isAdmin = useMemo(() => {
    // Only determine the admin status once all loading is complete.
    if (isLoading) {
      return false; // Default to false while loading to prevent flashes of admin content.
    }
    // Once loaded, check the profile data.
    return userProfile?.isAdmin === true;
  }, [isLoading, userProfile]);

  return {
    isAdmin,
    isLoading,
  };
}

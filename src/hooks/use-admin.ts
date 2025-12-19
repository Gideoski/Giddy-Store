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
    // This will only create a reference if we have a user UID and a firestore instance.
    if (!user?.uid || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user?.uid, firestore]);

  // isProfileLoading is true ONLY when the ref is valid and we are fetching.
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);
  
  // The overall loading state is true if we are still authenticating the user,
  // OR if we have a user but we haven't finished fetching their profile yet.
  const isLoading = isAuthLoading || (!!user && isProfileLoading);

  const isAdmin = useMemo(() => {
    // We explicitly check for `true`. This prevents returning true if the profile is undefined.
    // We only return a definitive `true` or `false` once loading is complete.
    if (isLoading) return false;
    return userProfile?.isAdmin === true;
  }, [userProfile, isLoading]);

  return {
    isAdmin,
    isLoading,
  };
}

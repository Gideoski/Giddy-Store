'use client';

import { useMemo } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

type UserProfile = {
  isAdmin?: boolean;
};

export function useAdmin() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!user?.uid || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user?.uid, firestore]);

  const { data: userProfile, isLoading: isProfileLoading, error } = useDoc<UserProfile>(userDocRef);

  const isLoading = isUserLoading || (user && isProfileLoading);

  const isAdmin = useMemo(() => {
    // We explicitly check for `true` to avoid ambiguity with `undefined`.
    // Only return true if loading is finished and the user is explicitly an admin.
    if (isLoading || error) return false;
    return userProfile?.isAdmin === true;
  }, [userProfile, isLoading, error]);

  return {
    isAdmin,
    isLoading,
  };
}

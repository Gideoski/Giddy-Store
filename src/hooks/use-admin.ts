'use client';

import { useMemo } from 'react';
import { useUser } from '@/firebase';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * A hook to determine if the current user is an administrator.
 * Checks both Firestore and a fallback email list for synchronization.
 */
export function useAdmin() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const adminDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'admins', user.uid);
  }, [db, user?.uid]);

  const { data: adminDoc, isLoading: isDocLoading } = useDoc(adminDocRef);

  const result = useMemo(() => {
    // Falls back to direct email check to ensure UI is in sync with security rules
    const ownerEmail = 'gideonjackbara@gmail.com';
    const isOwner = user?.email?.toLowerCase() === ownerEmail.toLowerCase();
    
    const isAdmin = !!adminDoc || isOwner;
    const isLoading = isUserLoading || isDocLoading;

    return { isAdmin, isLoading };
  }, [adminDoc, isUserLoading, isDocLoading, user?.email]);

  return result;
}

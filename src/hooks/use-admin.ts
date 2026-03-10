'use client';

import { useMemo } from 'react';
import { useUser } from '@/firebase';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * A hook to determine if the current user is an administrator by checking Firestore.
 * This checks the /admins/{uid} document existence.
 * @returns An object containing `isAdmin` (boolean) and `isLoading` (boolean).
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
    // If the document exists in the /admins collection, they are an admin.
    const isAdmin = !!adminDoc;
    const isLoading = isUserLoading || isDocLoading;

    return { isAdmin, isLoading };
  }, [adminDoc, isUserLoading, isDocLoading]);

  return result;
}

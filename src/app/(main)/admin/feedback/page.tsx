'use client';

import { useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useAdmin } from '@/hooks/use-admin';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ShieldAlert, Inbox } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

type Feedback = {
  id: string;
  content: string;
  email: string;
  submittedAt: Timestamp;
};

const formatDateTime = (timestamp: Timestamp) => {
  if (!timestamp) return 'N/A';
  return timestamp.toDate().toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (email: string) => {
  if (!email) return '?';
  return email.substring(0, 2).toUpperCase();
};

export default function AdminFeedbackPage() {
  const { isAdmin, isAuthLoading: isAdminLoading } = useAdmin();
  const firestore = useFirestore();
  const router = useRouter();

  const feedbackQuery = useMemoFirebase(() => {
    if (isAdminLoading || !isAdmin || !firestore) {
      return null;
    }
    return query(collection(firestore, 'feedback'), orderBy('submittedAt', 'desc'));
  }, [firestore, isAdmin, isAdminLoading]);

  const { data: feedback, isLoading: isFeedbackLoading } = useCollection<Feedback>(feedbackQuery);

  const isLoading = isAdminLoading || (isAdmin && isFeedbackLoading);

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-destructive/50 bg-destructive/10 p-12 text-center text-destructive">
        <ShieldAlert className="mx-auto h-12 w-12" />
        <h3 className="mt-4 text-xl font-semibold">Access Denied</h3>
        <p className="mb-4 mt-2 text-sm">
          You do not have permission to view this page.
        </p>
        <Button onClick={() => router.push('/home')} variant="destructive">
          Return to Homepage
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>User Feedback</CardTitle>
          <CardDescription>
            Here is all the feedback submitted by users.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {feedback && feedback.length > 0 ? (
            <ul className="space-y-4">
              {feedback.map(item => (
                <li key={item.id} className="rounded-lg border bg-card p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>{getInitials(item.email)}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-semibold">{item.email}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDateTime(item.submittedAt)}</span>
                  </div>
                  <p className="text-sm text-foreground">{item.content}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
              <Inbox className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-xl font-semibold">No Feedback Yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                There has been no feedback submitted by users.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

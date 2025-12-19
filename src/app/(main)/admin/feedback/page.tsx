'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, ShieldX, MessageSquareWarning } from 'lucide-react';
import { collection, orderBy, query, Timestamp } from 'firebase/firestore';
import { useAdmin } from '@/hooks/use-admin';

type Feedback = {
  id: string;
  email: string;
  content: string;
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

export default function AdminFeedbackPage() {
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();
  const firestore = useFirestore();
  const router = useRouter();

  const feedbackQuery = useMemoFirebase(() => {
    // CRITICAL FIX: Do not return null while isAdmin is loading. Only
    // proceed when loading is complete AND the user is an admin. This
    // prevents invalid queries that crash the application.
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
        <ShieldX className="mx-auto h-12 w-12" />
        <h3 className="mt-4 text-xl font-semibold">Access Denied</h3>
        <p className="mb-4 mt-2 text-sm">
          You do not have permission to view this page.
        </p>
      </div>
    );
  }

  if (!isFeedbackLoading && (!feedback || feedback.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        <MessageSquareWarning className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-xl font-semibold">No Feedback Yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          There are no feedback submissions to display at this time.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>User Feedback</CardTitle>
          <CardDescription>
            All feedback submissions from users are displayed here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">Date Submitted</TableHead>
                <TableHead className="w-[250px]">From User</TableHead>
                <TableHead>Feedback</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {feedback &&
                feedback.map(item => (
                  <TableRow key={item.id}>
                    <TableCell>{formatDateTime(item.submittedAt)}</TableCell>
                    <TableCell className="font-medium">{item.email}</TableCell>
                    <TableCell className="whitespace-pre-wrap">{item.content}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

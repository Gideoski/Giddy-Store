'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Loader2, Inbox, Mail, Calendar, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';

const formatDateTime = (dateString: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (email: string) => {
  if (!email) return '?';
  return email.substring(0, 2).toUpperCase();
};

export default function FeedbackClient() {
  const db = useFirestore();

  const feedbackQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'feedback'), orderBy('submissionDate', 'desc'));
  }, [db]);

  const { data: feedback, isLoading } = useCollection(feedbackQuery);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center p-12">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground italic">Loading Feedback...</p>
      </div>
    );
  }
  
  return (
      <div className="space-y-4">
        {feedback && feedback.length > 0 ? (
          <div className="grid gap-4">
            {feedback.map(item => (
              <Card key={item.id} className="border-none shadow-md overflow-hidden bg-card transition-all hover:shadow-lg">
                <CardContent className="p-6">
                  <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border-2 border-primary/10">
                        <AvatarFallback className="bg-primary text-primary-foreground font-black italic">
                          {getInitials(item.email)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-black italic uppercase tracking-tight flex items-center gap-1">
                          <User className="h-3 w-3" /> {item.email || 'Anonymous'}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {formatDateTime(item.submissionDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg bg-muted/30 p-4 border border-border/50">
                    <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap text-foreground italic">
                      "{item.message}"
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card p-20 text-center">
            <Inbox className="mx-auto h-16 w-16 text-muted-foreground opacity-20 mb-4" />
            <h3 className="text-2xl font-black italic uppercase tracking-tighter">Inbox Empty</h3>
            <p className="mt-2 text-sm text-muted-foreground font-medium italic">
              No customer feedback has been received yet.
            </p>
          </div>
        )}
      </div>
  );
}

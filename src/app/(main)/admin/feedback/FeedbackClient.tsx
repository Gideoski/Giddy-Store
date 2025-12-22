'use client';

import { useMemo } from 'react';
import { useAdmin } from '@/hooks/use-admin';
import { Loader2, Inbox } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/components/providers/AuthProvider';

// Mock data, as we removed Firebase
const mockFeedback = [
  { id: '1', content: 'This is a great store, but I wish there were more product categories.', email: 'user1@example.com', submittedAt: new Date(Date.now() - 86400000) },
  { id: '2', content: 'The checkout process was smooth and easy. Thank you!', email: 'user2@example.com', submittedAt: new Date(Date.now() - 172800000) },
];

type Feedback = {
  id: string;
  content: string;
  email: string;
  submittedAt: Date;
};

const formatDateTime = (date: Date) => {
  if (!date) return 'N/A';
  return date.toLocaleString('en-US', {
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

export default function FeedbackClient() {
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();

  // In a real app without Firebase, you'd fetch this from your own backend API
  const { data: feedback, isLoading: isFeedbackLoading } = { data: mockFeedback, isLoading: false };

  const isLoading = isAdminLoading || (isAdmin && isFeedbackLoading);

  if (isLoading) {
    return (
      <div className="flex min-h-[20rem] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
      <>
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
      </>
  );
}

'use client';

import FeedbackClient from './FeedbackClient';

export default function AdminFeedbackPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black italic tracking-tighter text-foreground uppercase">
          Customer Feedback
        </h1>
        <p className="text-muted-foreground">Insights and messages directly from your users.</p>
      </div>

      <FeedbackClient />
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function FeedbackPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) {
      toast({
        variant: 'destructive',
        title: 'Empty Feedback',
        description: 'Please write something before submitting.',
      });
      return;
    }

    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to submit feedback.',
      });
      router.push('/login');
      return;
    }

    setIsSubmitting(true);
    const feedbackData = {
      userId: user.uid,
      email: user.email,
      content: feedback,
      submittedAt: serverTimestamp(),
    };
    
    const feedbackCollectionRef = collection(firestore, 'feedback');

    addDoc(feedbackCollectionRef, feedbackData)
      .then(() => {
        toast({
          title: 'Feedback Sent!',
          description: "Thank you for helping us improve.",
        });
        setFeedback('');
        router.push('/home');
      })
      .catch((error) => {
        console.error('Error submitting feedback: ', error);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: feedbackCollectionRef.path,
          operation: 'create',
          requestResourceData: feedbackData,
        }));
        toast({
          variant: 'destructive',
          title: 'Submission Failed',
          description: 'Could not send your feedback. Please try again.',
        });
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <div className="container mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Submit Feedback</CardTitle>
          <CardDescription>
            We would love to hear your thoughts on how we can improve.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="feedback">Your Message</Label>
              <Textarea
                id="feedback"
                placeholder="Tell us what you think..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={5}
                required
                disabled={isSubmitting}
              />
            </div>
            <Button type="submit" disabled={isSubmitting || !feedback.trim()}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Submit Feedback
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Send, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function FeedbackPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const db = useFirestore();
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

    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'Please log in to submit feedback.',
      });
      router.push('/login?redirect=/feedback');
      return;
    }

    setIsSubmitting(true);
    
    const feedbackData = {
      userId: user.uid,
      email: user.email,
      message: feedback.trim(),
      submissionDate: new Date().toISOString(),
    };

    const feedbackRef = collection(db, 'feedback');
    
    addDocumentNonBlocking(feedbackRef, feedbackData);

    // Optimistic success UI
    setTimeout(() => {
      toast({
        title: 'Feedback Received',
        description: "Thank you for helping us improve BORNWITHSWAGGG.",
      });
      setFeedback('');
      router.push('/home');
      setIsSubmitting(false);
    }, 500);
  };

  return (
    <div className="container mx-auto max-w-2xl">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => router.back()} 
          className="flex items-center gap-2 font-bold uppercase italic text-xs tracking-widest"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
      </div>

      <Card className="border-none shadow-xl bg-card overflow-hidden">
        <CardHeader className="bg-muted/30 pb-8">
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Feedback</CardTitle>
          <CardDescription className="font-medium">
            How are we doing? Let us know your thoughts.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8">
          <form onSubmit={handleSubmit} className="grid gap-6">
            <div className="grid gap-2">
              <Label htmlFor="feedback" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Your Message</Label>
              <Textarea
                id="feedback"
                placeholder="Talk to us..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={6}
                required
                disabled={isSubmitting}
                className="font-medium resize-none border-2 focus-visible:ring-primary"
              />
            </div>
            <Button type="submit" disabled={isSubmitting || !feedback.trim()} className="w-full h-14 text-lg font-bold uppercase italic">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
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

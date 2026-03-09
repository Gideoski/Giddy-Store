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

export default function FeedbackPage() {
  const { user } = useAuth();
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

    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to submit feedback.',
      });
      router.push('/login');
      return;
    }

    setIsSubmitting(true);
    
    console.log('--- MOCK FEEDBACK SUBMISSION ---');
    console.log('User:', user.email);
    console.log('Feedback:', feedback);
    console.log('---------------------------------');

    setTimeout(() => {
        toast({
          title: 'Feedback Sent! (Mock)',
          description: "Thank you for helping us improve.",
        });
        setFeedback('');
        router.push('/home');
        setIsSubmitting(false);
    }, 1000);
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

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Submit Feedback</CardTitle>
          <CardDescription>
            We would love to hear your thoughts on how we can improve the BWS experience.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="feedback" className="text-[10px] font-bold uppercase tracking-widest">Your Message</Label>
              <Textarea
                id="feedback"
                placeholder="Tell us what you think..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={5}
                required
                disabled={isSubmitting}
                className="font-medium"
              />
            </div>
            <Button type="submit" disabled={isSubmitting || !feedback.trim()} className="font-bold uppercase italic">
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

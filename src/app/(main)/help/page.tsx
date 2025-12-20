'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  HelpWithFAQInput,
  helpWithFAQ,
} from '@/ai/flows/help-user-with-faq';
import { Loader2, Sparkles } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser } from '@/firebase';

export default function HelpPage() {
  const { user } = useUser();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleQuestionSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    setAnswer('');
    setError('');

    try {
      const input: HelpWithFAQInput = { question };
      const result = await helpWithFAQ(input);
      setAnswer(result.answer);
    } catch (err) {
      console.error(err);
      setError(
        'The bot is having technical difficulties. Please try again later.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-2xl">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border bg-background">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <CardTitle>AI Chatbot Help</CardTitle>
          <CardDescription>
            An AI tool chatbot to assist users with frequently asked questions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {answer && (
            <div className="mb-6 rounded-lg border bg-muted p-4">
              <div className="flex items-start gap-4">
                <Avatar className="h-8 w-8 border">
                  <AvatarImage src="/gemini.png" alt="AI" />
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2 pt-1">
                  <p className="font-semibold">GiddyBot</p>
                  <p className="text-sm">{answer}</p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-center text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleQuestionSubmit} className="flex gap-2">
            <Input
              type="text"
              placeholder="Ask about shipping, returns, etc."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading || !question.trim()}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Ask'
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter>
          <p className="text-xs text-muted-foreground">
            This AI chatbot provides answers based on store policies. For
            specific account or order issues, please use the Feedback page.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

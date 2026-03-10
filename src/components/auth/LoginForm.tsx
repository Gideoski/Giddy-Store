
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/components/providers/AuthProvider';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, ArrowLeft, Loader2 } from 'lucide-react';

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirect = searchParams.get('redirect') || '/home';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      // Trim email and standardize
      const cleanEmail = email.trim();
      await login(cleanEmail, password);
      
      toast({
        title: 'Login Successful',
        description: "Welcome back to BORNWITHSWAGGG.",
      });
      router.push(redirect);
    } catch (err: any) {
      let message = 'An unexpected error occurred. Please try again.';
      
      if (err.code === 'auth/invalid-credential') {
        message = "Invalid email or password. If you haven't created an account in this project yet, please Sign Up first.";
      } else if (err.code === 'auth/user-not-found') {
        message = "No account found. Please sign up to create a new account.";
      } else if (err.code === 'auth/too-many-requests') {
        message = "Too many failed attempts. Please try again later.";
      }

      setError(message);
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center p-4">
      <div className="mb-6 w-full max-w-sm">
        <Button 
          variant="ghost" 
          onClick={() => router.push('/home')} 
          className="flex items-center gap-2 font-bold uppercase italic text-xs tracking-widest"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Store
        </Button>
      </div>

      <Card className="mx-auto w-full max-w-sm border-2">
        <CardHeader>
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Login</CardTitle>
          <CardDescription>Secure your drip and access your account.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="font-medium" 
                disabled={isSubmitting}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest">Password</Label>
                <Link href="/forgot-password" size="sm" className="ml-auto inline-block text-[10px] font-bold uppercase tracking-widest underline underline-offset-4">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10 font-medium"
                  disabled={isSubmitting}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isSubmitting}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>
            {error && <p className="text-xs font-bold text-destructive uppercase tracking-tight">{error}</p>}
            <Button type="submit" className="w-full font-bold uppercase italic h-12" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In'}
            </Button>
          </form>
          <div className="mt-6 text-center text-xs font-bold uppercase tracking-widest">
            Don&apos;t have an account?{' '}
            <Link href={redirect !== '/home' ? `/signup?redirect=${redirect}` : '/signup'} className="text-foreground underline underline-offset-4">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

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
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

export function SignupForm() {
  const { signup } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  const redirect = searchParams.get('redirect') || '/home';

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    try {
      await signup(email, password);
      
      toast({
        title: 'Account Created',
        description: 'Your account has been successfully created. Welcome to the BWS family.',
      });
      router.push(redirect);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
      console.error(err);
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
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Sign Up</CardTitle>
          <CardDescription>Join the community and manage your orders effortlessly.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest">Email</Label>
              <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="font-medium" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password" size="sm" className="text-[10px] font-bold uppercase tracking-widest">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10 font-medium"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirm-password" size="sm" className="text-[10px] font-bold uppercase tracking-widest">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pr-10 font-medium"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>
            {error && <p className="text-xs font-bold text-destructive uppercase tracking-tight">{error}</p>}
            <Button type="submit" className="w-full font-bold uppercase italic h-12">
              Create Account
            </Button>
          </form>
          <div className="mt-6 text-center text-xs font-bold uppercase tracking-widest">
            Already have an account?{' '}
            <Link href={redirect !== '/home' ? `/login?redirect=${redirect}` : '/login'} className="text-foreground underline underline-offset-4">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import { LoginForm } from '@/components/auth/LoginForm';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, Copy, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

export default function AccountPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out.',
      });
      router.push('/login');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Logout Failed',
        description: 'An error occurred while logging out.',
      });
      console.error('Logout error:', error);
    }
  };

  const copyUid = () => {
    if (user?.uid) {
      navigator.clipboard.writeText(user.uid);
      setCopied(true);
      toast({
        title: 'UID Copied!',
        description: 'Now paste this as a Document ID in the "admins" collection in Firebase Console.',
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4">
      <Card className="mx-auto w-full max-w-sm border-2 shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">My Account</CardTitle>
          <CardDescription>
            Manage your profile and access privileges.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Logged in as</p>
            <p className="font-bold italic text-foreground">{user.email}</p>
          </div>
          
          <div className="rounded-lg bg-muted p-4 border-2 border-dashed border-primary/20">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Admin Setup: Your UID</p>
            <div className="flex items-center justify-between gap-2 bg-background p-2 rounded border">
              <code className="text-xs font-black tracking-tighter text-foreground truncate">{user.uid}</code>
              <Button variant="ghost" size="icon" onClick={copyUid} className="h-8 w-8 shrink-0">
                {copied ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <div className="mt-3 space-y-2">
              <p className="text-[10px] text-muted-foreground italic leading-tight">
                1. Create a collection named <strong className="text-foreground">admins</strong> in Firestore.
              </p>
              <p className="text-[10px] text-muted-foreground italic leading-tight">
                2. Add a document with this UID as the <strong className="text-foreground">Document ID</strong>.
              </p>
              <p className="text-[10px] text-muted-foreground italic leading-tight">
                3. Refresh this page to see the Admin Dashboard.
              </p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button onClick={handleLogout} className="w-full font-bold uppercase italic" variant="destructive">
            Log Out
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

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
import { Loader2, Copy, ShieldCheck } from 'lucide-react';

export default function AccountPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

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
      toast({
        title: 'UID Copied!',
        description: 'Use this ID in the Firebase Console to grant admin access.',
      });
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
            <div className="flex items-center justify-between gap-2">
              <code className="text-xs font-black tracking-tighter text-foreground truncate">{user.uid}</code>
              <Button variant="ghost" size="icon" onClick={copyUid} className="h-8 w-8 shrink-0">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground italic leading-tight">
              Paste this ID into the 'admins' collection in Firestore to enable admin features.
            </p>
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

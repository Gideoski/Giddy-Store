'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import { LoginForm } from '@/components/auth/LoginForm';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Loader2, ShieldCheck, Copy, Check, Trash2, AlertTriangle } from 'lucide-react';

export default function AccountPage() {
  const { user, isLoading, logout, deleteAccount } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      toast({
        title: 'Account Deleted',
        description: 'Your account and data have been permanently removed.',
      });
      router.push('/home');
    } catch (error: any) {
      let message = 'Could not delete account. Please try logging in again first.';
      if (error.code === 'auth/requires-recent-login') {
        message = 'Security requirement: Please log out and log back in to verify your identity before deleting your account.';
      }
      toast({
        variant: 'destructive',
        title: 'Action Failed',
        description: message,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const copyUid = () => {
    if (user?.uid) {
      navigator.clipboard.writeText(user.uid);
      setCopied(true);
      toast({
        title: "UID Copied",
        description: "Your User ID has been copied to clipboard.",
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
      <Card className="mx-auto w-full max-w-sm border-none shadow-xl bg-card">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">My Account</CardTitle>
          <CardDescription>
            Manage your profile and secure access.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Logged in as</p>
            <p className="font-bold italic text-foreground text-sm">{user.email}</p>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">User ID (UID)</p>
            <div className="flex items-center gap-2 rounded-md bg-muted p-2 border border-border">
               <code className="text-[10px] font-mono flex-1 break-all">{user.uid}</code>
               <Button variant="ghost" size="icon" className="h-6 w-6" onClick={copyUid}>
                 {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
               </Button>
            </div>
          </div>
          
          <div className="rounded-lg bg-primary/5 p-4 border border-primary/10">
            <p className="text-[10px] text-primary font-bold uppercase tracking-widest text-center italic">
              Verified Session
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button onClick={handleLogout} className="w-full font-bold uppercase italic h-12" variant="outline">
            Log Out
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" className="w-full font-bold uppercase italic text-xs text-destructive hover:bg-destructive/10">
                <Trash2 className="mr-2 h-4 w-4" /> Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="flex items-center gap-2 text-destructive mb-2">
                  <AlertTriangle className="h-5 w-5" />
                  <AlertDialogTitle className="font-black italic uppercase tracking-tighter text-xl">Confirm Permanent Deletion</AlertDialogTitle>
                </div>
                <AlertDialogDescription className="font-medium italic">
                  Are you absolutely sure? This will permanently delete your account, order history, and profile data from BORNWITHSWAGGG. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="font-bold uppercase italic">Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleDeleteAccount}
                  className="bg-destructive hover:bg-destructive/90 font-bold uppercase italic"
                  disabled={isDeleting}
                >
                  {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete Permanently'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      </Card>
    </div>
  );
}
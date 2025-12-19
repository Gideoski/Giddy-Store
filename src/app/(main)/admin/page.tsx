'use client';

import { useAdmin } from '@/hooks/use-admin';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, ShieldAlert, MessageSquare, Package } from 'lucide-react';
import AdminOrdersPage from './orders/page';
import FeedbackClient from './feedback/FeedbackClient';

export default function AdminDashboard() {
  const { isAdmin, isAuthLoading } = useAdmin();
  const router = useRouter();

  if (isAuthLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-destructive/50 bg-destructive/10 p-12 text-center text-destructive">
        <ShieldAlert className="mx-auto h-12 w-12" />
        <h3 className="mt-4 text-xl font-semibold">Access Denied</h3>
        <p className="mb-4 mt-2 text-sm">
          You do not have permission to view this page.
        </p>
        <Button onClick={() => router.push('/home')} variant="destructive">
          Return to Homepage
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      <Tabs defaultValue="orders">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="orders">
            <Package className="mr-2 h-4 w-4" />
            Manage Orders
          </TabsTrigger>
          <TabsTrigger value="feedback">
            <MessageSquare className="mr-2 h-4 w-4" />
            View Feedback
          </TabsTrigger>
        </TabsList>
        <TabsContent value="orders" className="mt-4">
          <AdminOrdersPage />
        </TabsContent>
        <TabsContent value="feedback" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>User Feedback</CardTitle>
              <CardDescription>
                Here is all the feedback submitted by users.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FeedbackClient />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

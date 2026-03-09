'use client';

import { ThemeToggle } from '@/components/settings/ThemeToggle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();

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

      <h1 className="mb-8 text-3xl font-black italic tracking-tighter text-foreground uppercase">Settings</h1>
      
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="text-xl font-bold uppercase italic">Appearance</CardTitle>
          <CardDescription>
            Customize the look and feel of your BWS experience.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 border rounded-xl bg-muted/10">
            <div>
              <p className="font-bold uppercase italic text-sm">Theme Mode</p>
              <p className="text-xs text-muted-foreground">Switch between light and dark aesthetics.</p>
            </div>
            <ThemeToggle />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

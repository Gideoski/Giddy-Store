'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Mail, Clock, MessageSquare, Loader2, Instagram } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function HelpPage() {
  const router = useRouter();
  const db = useFirestore();

  const configRef = useMemoFirebase(() => {
    if (!db) return null;
    return doc(db, 'storeConfiguration', 'default');
  }, [db]);

  const { data: config, isLoading } = useDoc(configRef);
  const supportEmail = config?.supportEmail || "support@bornwithswaggg.com";
  const instagramUrl = "https://www.instagram.com/bws.clothing_?igsh=cXE3d2F2aDhmemQw";

  return (
    <div className="container mx-auto max-w-2xl py-8">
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
        <CardHeader className="text-center bg-muted/30 pb-8">
          <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">Support Center</CardTitle>
          <CardDescription className="text-muted-foreground font-medium">
            Get in touch with the BORNWITHSWAGGG team.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8 pt-8">
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Mail className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold uppercase italic tracking-tight">Email Support</h3>
                  <p className="text-muted-foreground text-sm mb-4">The fastest way to reach us for order inquiries or feedback.</p>
                  <a 
                    href={`mailto:${supportEmail}`} 
                    className="text-2xl font-black italic text-foreground hover:underline decoration-primary underline-offset-4 break-all"
                  >
                    {supportEmail}
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border bg-muted/5 space-y-2">
                  <div className="flex items-center gap-2 text-primary">
                    <Clock className="h-4 w-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Response Time</span>
                  </div>
                  <p className="text-sm font-bold italic uppercase">24 - 48 Business Hours</p>
                  <p className="text-xs text-muted-foreground">We strive to answer all inquiries as quickly as possible.</p>
                </div>

                <a 
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl border bg-muted/5 space-y-2 hover:bg-muted/10 transition-colors block"
                >
                  <div className="flex items-center gap-2 text-primary">
                    <Instagram className="h-4 w-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Social Support</span>
                  </div>
                  <p className="text-sm font-bold italic uppercase">Instagram DM</p>
                  <p className="text-xs text-muted-foreground underline">Follow us @bws.clothing_ for updates.</p>
                </a>
              </div>

              <div className="pt-4">
                <Button 
                  className="w-full h-14 text-lg font-bold uppercase italic"
                  onClick={() => window.location.href = `mailto:${supportEmail}`}
                >
                  Send Us a Message
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

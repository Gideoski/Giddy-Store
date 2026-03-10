'use client';

import { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Save, Shield, CreditCard, Truck, Store, Loader2, CheckCircle2 } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const [isSaving, setIsSaving] = useState(false);
  
  // Firestore Config
  const configRef = useMemoFirebase(() => {
    if (!db) return null;
    return doc(db, 'storeConfiguration', 'default');
  }, [db]);

  const { data: config, isLoading: isConfigLoading } = useDoc(configRef);

  // Form State
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [storeName, setStoreName] = useState('BORNWITHSWAGGG');
  const [supportEmail, setSupportEmail] = useState('support@bornwithswaggg.com');
  
  // 2FA State
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [is2FADialogOpen, setIs2FADialogOpen] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollmentStep, setEnrollmentStep] = useState<'phone' | 'code' | 'success'>('phone');

  useEffect(() => {
    if (config) {
      setStoreName(config.storeName || 'BORNWITHSWAGGG');
      setSupportEmail(config.supportEmail || 'support@bornwithswaggg.com');
      setMaintenanceMode(config.maintenanceMode || false);
    }
    const saved2FA = localStorage.getItem('bws-2fa-enabled') === 'true';
    setTwoFactorEnabled(saved2FA);
  }, [config]);

  const handleSave = () => {
    if (!configRef) return;
    setIsSaving(true);
    
    // Save to Firestore
    setDocumentNonBlocking(configRef, {
      storeName,
      supportEmail,
      maintenanceMode,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    // Also update local storage for layout persistence if needed immediately
    localStorage.setItem('bws-maintenance-mode', maintenanceMode.toString());
    
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: "Settings Saved",
        description: "Your store configuration has been updated successfully.",
      });
    }, 1000);
  };

  const handle2FAToggle = (checked: boolean) => {
    if (checked) {
      setEnrollmentStep('phone');
      setIs2FADialogOpen(true);
    } else {
      setTwoFactorEnabled(false);
      localStorage.setItem('bws-2fa-enabled', 'false');
      toast({
        title: "2FA Disabled",
        description: "Your account is now less secure.",
        variant: "destructive"
      });
    }
  };

  const startEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEnrolling(true);
    setTimeout(() => {
      setIsEnrolling(false);
      setEnrollmentStep('code');
    }, 1500);
  };

  const verifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEnrolling(true);
    setTimeout(() => {
      setIsEnrolling(false);
      setEnrollmentStep('success');
      setTwoFactorEnabled(true);
      localStorage.setItem('bws-2fa-enabled', 'true');
    }, 1500);
  };

  if (isConfigLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground uppercase italic font-black">Admin Settings</h1>
        <p className="text-muted-foreground">Manage your store preferences and global configurations.</p>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="bg-card border">
          <TabsTrigger value="general" className="gap-2 font-bold uppercase text-xs"><Store className="h-4 w-4" /> General</TabsTrigger>
          <TabsTrigger value="payment" className="gap-2 font-bold uppercase text-xs"><CreditCard className="h-4 w-4" /> Payment</TabsTrigger>
          <TabsTrigger value="shipping" className="gap-2 font-bold uppercase text-xs"><Truck className="h-4 w-4" /> Shipping</TabsTrigger>
          <TabsTrigger value="security" className="gap-2 font-bold uppercase text-xs"><Shield className="h-4 w-4" /> Security</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="font-black italic uppercase tracking-tighter">Store Information</CardTitle>
              <CardDescription>Public details about your brand.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="store-name" className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Store Name</Label>
                <Input 
                  id="store-name" 
                  value={storeName} 
                  onChange={(e) => setStoreName(e.target.value)}
                  className="font-bold" 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="support-email" className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Support Email</Label>
                <Input 
                  id="support-email" 
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30 transition-colors">
                <div className="space-y-0.5">
                  <Label className="font-bold uppercase tracking-tight">Maintenance Mode</Label>
                  <p className="text-xs text-muted-foreground">Temporarily take the storefront offline for customers.</p>
                </div>
                <Switch 
                  checked={maintenanceMode} 
                  onCheckedChange={setMaintenanceMode}
                />
              </div>
            </CardContent>
            <CardFooter className="border-t pt-6">
              <Button onClick={handleSave} disabled={isSaving} className="gap-2 font-bold uppercase italic text-xs">
                <Save className="h-4 w-4" /> {isSaving ? 'Saving...' : 'Save General Settings'}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="payment">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="font-black italic uppercase tracking-tighter">Payment Gateways</CardTitle>
              <CardDescription>Configure how customers pay for orders.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-primary/10 flex items-center justify-center rounded-full text-primary font-black italic">P</div>
                  <div>
                    <p className="font-bold uppercase tracking-tighter">Paystack</p>
                    <p className="text-xs text-muted-foreground">Accept cards, bank transfers, and USSD.</p>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
            <CardFooter className="border-t pt-6">
              <Button onClick={handleSave} disabled={isSaving} className="gap-2 font-bold uppercase italic text-xs">
                <Save className="h-4 w-4" /> Update Payment Config
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="shipping">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="font-black italic uppercase tracking-tighter">Shipping Methods</CardTitle>
              <CardDescription>Fixed flat rate shipping for all zones.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between p-4 border rounded-xl hover:bg-muted/10 transition-colors">
                  <span className="font-bold text-sm uppercase">Standard Delivery (10-15 working days)</span>
                  <span className="font-black italic">₦6,000</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground italic px-2">Note: Shipping is applied as a flat rate of ₦6,000 to all orders.</p>
            </CardContent>
            <CardFooter className="border-t pt-6">
              <Button onClick={handleSave} disabled={isSaving} className="gap-2 font-bold uppercase italic text-xs">
                <Save className="h-4 w-4" /> Save Shipping Settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="font-black italic uppercase tracking-tighter">Security & Access</CardTitle>
              <CardDescription>Manage administrative access and roles.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="grid gap-2">
                <Label className="font-bold uppercase tracking-tight">Two-Factor Authentication</Label>
                <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/10">
                   <p className="text-xs text-muted-foreground">Add an extra layer of security via SMS verification.</p>
                   <Switch 
                     checked={twoFactorEnabled} 
                     onCheckedChange={handle2FAToggle}
                   />
                </div>
              </div>
              <Button variant="outline" className="w-full font-bold uppercase text-xs" onClick={() => toast({ title: "Security", description: "Password reset requested." })}>Change Admin Password</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Mock 2FA Enrollment Dialog */}
      <Dialog open={is2FADialogOpen} onOpenChange={(open) => {
        if (!isEnrolling) setIs2FADialogOpen(open);
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-black italic uppercase tracking-tighter">Set Up 2FA</DialogTitle>
            <DialogDescription>
              Protect your account with SMS-based two-factor authentication.
            </DialogDescription>
          </DialogHeader>

          {enrollmentStep === 'phone' && (
            <form onSubmit={startEnrollment} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" placeholder="+234 800 000 0000" required />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full font-bold uppercase italic" disabled={isEnrolling}>
                  {isEnrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Code"}
                </Button>
              </DialogFooter>
            </form>
          )}

          {enrollmentStep === 'code' && (
            <form onSubmit={verifyCode} className="space-y-4 py-4">
              <div className="space-y-2 text-center">
                <Label htmlFor="code">Enter 6-digit Code</Label>
                <Input id="code" type="text" maxLength={6} placeholder="123456" className="text-center text-2xl tracking-[0.5em] font-black" required />
                <p className="text-xs text-muted-foreground">A code was sent to your phone (Mocked).</p>
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full font-bold uppercase italic" disabled={isEnrolling}>
                  {isEnrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify & Enable"}
                </Button>
              </DialogFooter>
            </form>
          )}

          {enrollmentStep === 'success' && (
            <div className="flex flex-col items-center justify-center space-y-4 py-8 text-center">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
              <div className="space-y-1">
                <h3 className="font-black uppercase italic text-xl">2FA Enabled!</h3>
                <p className="text-sm text-muted-foreground">Your admin account is now secured with two-factor authentication.</p>
              </div>
              <Button onClick={() => setIs2FADialogOpen(false)} className="w-full font-bold uppercase italic">
                Done
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

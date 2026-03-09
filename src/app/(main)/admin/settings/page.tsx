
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
import { Save, Shield, CreditCard, Truck, Store, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Sync with mock persistence
  useEffect(() => {
    const savedMode = localStorage.getItem('bws-maintenance-mode') === 'true';
    setMaintenanceMode(savedMode);
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    localStorage.setItem('bws-maintenance-mode', maintenanceMode.toString());
    
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: "Settings Saved",
        description: "Your store configuration has been updated successfully.",
      });
    }, 1000);
  };

  const toggleMaintenance = (checked: boolean) => {
    setMaintenanceMode(checked);
    toast({
      title: checked ? "Maintenance Mode Active" : "Maintenance Mode Disabled",
      description: checked 
        ? "The storefront is now hidden from customers." 
        : "The storefront is now live for everyone.",
      variant: checked ? "destructive" : "default"
    });
  };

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
                <Input id="store-name" defaultValue="BORNWITHSWAGGG" className="font-bold" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="support-email" className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Support Email</Label>
                <Input id="support-email" defaultValue="support@bornwithswaggg.com" />
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30 transition-colors">
                <div className="space-y-0.5">
                  <Label className="font-bold uppercase tracking-tight">Maintenance Mode</Label>
                  <p className="text-xs text-muted-foreground">Temporarily take the storefront offline for customers.</p>
                </div>
                <Switch 
                  checked={maintenanceMode} 
                  onCheckedChange={toggleMaintenance}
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
              <div className="grid gap-2 pt-2">
                <Label className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Public Key</Label>
                <Input type="password" value="pk_live_xxxxxxxxxxxxxxxxxxxxxx" readOnly className="font-mono text-xs" />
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
              <CardDescription>Set delivery rates and zones.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between p-4 border rounded-xl hover:bg-muted/10 transition-colors">
                  <span className="font-bold text-sm uppercase">Standard Delivery (3-5 days)</span>
                  <span className="font-black italic">₦2,500</span>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-xl hover:bg-muted/10 transition-colors">
                  <span className="font-bold text-sm uppercase">Express Shipping (Next day)</span>
                  <span className="font-black italic">₦5,000</span>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-xl bg-green-500/5 border-green-500/20">
                  <div className="flex flex-col">
                    <span className="font-bold text-sm uppercase text-green-700">Free Shipping</span>
                    <span className="text-[10px] text-green-600/70">For orders over ₦100k</span>
                  </div>
                  <Badge variant="default" className="bg-green-600 font-bold uppercase text-[10px]">Enabled</Badge>
                </div>
              </div>
              <Button variant="outline" className="w-full gap-2 font-bold uppercase text-xs" onClick={() => toast({ title: "Zone Builder", description: "Opening configuration..." })}>
                <Plus className="h-4 w-4" /> Add New Shipping Zone
              </Button>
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
                   <p className="text-xs text-muted-foreground">Add an extra layer of security to your admin account.</p>
                   <Switch />
                </div>
              </div>
              <Button variant="outline" className="w-full font-bold uppercase text-xs" onClick={() => toast({ title: "Security", description: "Password reset requested." })}>Change Admin Password</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

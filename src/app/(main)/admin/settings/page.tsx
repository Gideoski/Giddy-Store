'use client';

import { useState } from 'react';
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

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: "Settings Saved",
        description: "Your store configuration has been updated successfully.",
      });
    }, 1000);
  };

  const handleAddZone = () => {
    toast({
      title: "Add Shipping Zone",
      description: "Opening shipping configuration modal...",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Admin Settings</h1>
        <p className="text-muted-foreground">Manage your store preferences and global configurations.</p>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="bg-card border">
          <TabsTrigger value="general" className="gap-2"><Store className="h-4 w-4" /> General</TabsTrigger>
          <TabsTrigger value="payment" className="gap-2"><CreditCard className="h-4 w-4" /> Payment</TabsTrigger>
          <TabsTrigger value="shipping" className="gap-2"><Truck className="h-4 w-4" /> Shipping</TabsTrigger>
          <TabsTrigger value="security" className="gap-2"><Shield className="h-4 w-4" /> Security</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Store Information</CardTitle>
              <CardDescription>Public details about your brand.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="store-name">Store Name</Label>
                <Input id="store-name" defaultValue="BORNWITHSWAGGG" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="support-email">Support Email</Label>
                <Input id="support-email" defaultValue="support@bornwithswaggg.com" />
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
                <div className="space-y-0.5">
                  <Label>Maintenance Mode</Label>
                  <p className="text-sm text-muted-foreground">Disable the storefront for customers.</p>
                </div>
                <Switch />
              </div>
            </CardContent>
            <CardFooter className="border-t pt-6">
              <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                <Save className="h-4 w-4" /> {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle>Payment Gateways</CardTitle>
              <CardDescription>Configure how customers pay for orders.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-primary/10 flex items-center justify-center rounded-full text-primary font-bold">P</div>
                  <div>
                    <p className="font-bold">Paystack</p>
                    <p className="text-sm text-muted-foreground">Accept cards, bank transfers, and USSD.</p>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="grid gap-2 pt-2">
                <Label>Public Key</Label>
                <Input type="password" value="pk_live_xxxxxxxxxxxxxxxxxxxxxx" readOnly />
              </div>
            </CardContent>
            <CardFooter className="border-t pt-6">
              <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                <Save className="h-4 w-4" /> Save Configuration
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="shipping">
          <Card>
            <CardHeader>
              <CardTitle>Shipping Methods</CardTitle>
              <CardDescription>Set delivery rates and zones.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 border rounded-md">
                  <span className="font-medium">Standard Delivery (3-5 days)</span>
                  <span className="font-bold">₦2,500</span>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-md">
                  <span className="font-medium">Express Shipping (Next day)</span>
                  <span className="font-bold">₦5,000</span>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-md bg-green-500/10 border-green-500/20">
                  <span className="font-medium">Free Shipping (Orders over ₦100k)</span>
                  <Badge variant="default" className="bg-green-600">Enabled</Badge>
                </div>
              </div>
              <Button variant="outline" className="w-full gap-2" onClick={handleAddZone}>
                <Plus className="h-4 w-4" /> Add Shipping Zone
              </Button>
            </CardContent>
            <CardFooter className="border-t pt-6">
              <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                <Save className="h-4 w-4" /> Save Shipping Settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Manage administrative access and roles.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="grid gap-2">
                <Label>Two-Factor Authentication</Label>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                   <p className="text-sm text-muted-foreground">Add an extra layer of security to your account.</p>
                   <Switch />
                </div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => toast({ title: "Passwords", description: "Password change dialog requested." })}>Change Admin Password</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

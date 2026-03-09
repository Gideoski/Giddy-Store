
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { useAdmin } from '@/hooks/use-admin';

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();
  const [checkingMaintenance, setCheckingMaintenance] = useState(true);

  useEffect(() => {
    // 1. Check if maintenance mode is enabled in storage
    const isMaintenanceMode = localStorage.getItem('bws-maintenance-mode') === 'true';
    
    // 2. Identify if the current path is a public-facing storefront page
    // We exclude admin paths and the login page so admins don't get locked out
    const isPublicPath = !pathname.startsWith('/admin') && pathname !== '/login' && pathname !== '/maintenance';

    // 3. If maintenance is active and the user is NOT an admin, redirect them
    if (isMaintenanceMode && !isAdminLoading) {
      if (isPublicPath && !isAdmin) {
        router.push('/maintenance');
      }
    }
    
    setCheckingMaintenance(false);
  }, [isAdmin, isAdminLoading, pathname, router]);

  // Prevent UI flickering while checking permissions or maintenance status
  if (checkingMaintenance || isAdminLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex flex-1 flex-col gap-4 bg-background p-4 md:gap-8 md:p-8">
        {children}
      </main>
    </div>
  );
}

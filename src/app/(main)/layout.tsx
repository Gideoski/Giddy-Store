
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { SidebarNav } from '@/components/layout/SidebarNav';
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
    // Check maintenance mode in localStorage (mocking global state)
    const isMaintenanceMode = localStorage.getItem('bws-maintenance-mode') === 'true';
    
    // Only redirect if:
    // 1. Maintenance mode is active
    // 2. The user is NOT an admin
    // 3. The user is NOT already on a management-related page or the login page
    if (isMaintenanceMode && !isAdminLoading) {
      const isPublicPath = !pathname.startsWith('/admin') && pathname !== '/login';
      
      if (isPublicPath && !isAdmin) {
        router.push('/maintenance');
      }
    }
    setCheckingMaintenance(false);
  }, [isAdmin, isAdminLoading, pathname, router]);

  if (checkingMaintenance || isAdminLoading) {
    return null; // Prevent flicker during checks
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

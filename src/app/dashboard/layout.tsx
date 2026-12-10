import { Suspense, type ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { DashboardScopeProvider } from '@/components/nav/dashboard-scope-provider'
import { DashboardSidebar } from '@/components/nav/dashboard-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'
import { getSessionData } from '@/lib/common/user-session'

async function DashboardScopeShell({ children }: { children: ReactNode }) {
  const session = await getSessionData()
  if (!session.scope) {
    redirect('/unauthorized')
  }

  return (
    <DashboardScopeProvider initialScope={session.scope}>
      <SidebarProvider>
        <DashboardSidebar />
        <div className="flex-1 p-4">{children}</div>
      </SidebarProvider>
    </DashboardScopeProvider>
  )
}

export default function DashboardLayout({
  children,
}: LayoutProps<'/dashboard'>) {
  return (
    <Suspense fallback={null}>
      <DashboardScopeShell>{children}</DashboardScopeShell>
    </Suspense>
  )
}

import { DashboardSidebar } from '@/components/nav/dashboard-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'

export default function DashboardLayout({
  children,
}: LayoutProps<'/dashboard'>) {
  return (
    <SidebarProvider>
      <DashboardSidebar />
      <div className="flex-1 p-4">{children}</div>
    </SidebarProvider>
  )
}

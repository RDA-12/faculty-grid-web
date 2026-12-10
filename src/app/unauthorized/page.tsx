import LogoutButton from '@/components/auth/logout-button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ShieldAlert } from 'lucide-react'

export default function UnauthorizedPage(_props: PageProps<'/unauthorized'>) {
  return (
    <main className="h-dvh flex flex-col justify-center items-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="items-center text-center">
          <div className="my-2 w-full flex justify-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="size-6" />
            </div>
          </div>
          <CardTitle>Akses Tidak Diizinkan</CardTitle>
          <CardDescription>
            Akun Anda belum memiliki peran untuk mengakses dashboard. Silakan
            hubungi administrator atau keluar untuk menggunakan akun lain.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <LogoutButton />
        </CardContent>
      </Card>
    </main>
  )
}

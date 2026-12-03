'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { useLogout } from '@/lib/auth/auth.hook'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog'
import { Button } from '../ui/button'
import { Spinner } from '../ui/spinner'

type LogoutButtonProps = {
  className?: string
}

/**
 * Renders a logout button with an AlertDialog confirmation prompt
 */
export default function LogoutButton({ className }: LogoutButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  const { logout, isPending } = useLogout((res) => {
    if (res.data) {
      setIsOpen(false)
      router.replace('/login')
    }
    if (res.error) {
      toast.error(res.error.title, {
        description: res.error.detail,
      })
    }
  })

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!isPending) {
          setIsOpen(open)
        }
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className={cn(
            'text-destructive hover:bg-destructive/10 hover:text-destructive',
            className,
          )}
          disabled={isPending}
        >
          <LogOut />
          Keluar
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
            <LogOut />
          </AlertDialogMedia>
          <AlertDialogTitle>Keluar dari akun?</AlertDialogTitle>
          <AlertDialogDescription>
            Anda perlu login kembali untuk mengakses sistem.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost" disabled={isPending}>
            Batalkan
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={(e) => {
              e.preventDefault()
              logout()
            }}
          >
            {isPending && <Spinner />}
            Keluar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

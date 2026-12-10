'use client'

import { useRouter } from 'next/navigation'
import {
  ChevronsUpDown,
  CircleQuestionMark,
  CircleX,
  User,
  UserRound,
} from 'lucide-react'
import type { GetCurrentUserQueryResult } from '@/lib/users/users.query'
import { useCurrentUser } from '@/lib/users/users.hook'
import LogoutButton from '../auth/logout-button'
import { Button } from '../ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { SidebarMenuButton } from '../ui/sidebar'
import { Skeleton } from '../ui/skeleton'
import Link from 'next/link'

type SidebarUserProps = {
  initial?: GetCurrentUserQueryResult
}

/**
 * Creates a Dropdown meant to show current user data and placed within sidebar
 */
export default function SidebarUser({ initial }: SidebarUserProps) {
  const router = useRouter()
  const { user, error, isLoading, refresh } = useCurrentUser(initial, {
    onResult: (res) => {
      if (res.error?.status === 401) {
        router.replace('/api/auth/logout')
      }
    },
  })

  if (error) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <CircleX className="size-4 shrink-0 text-destructive" />
          <span className="text-xs text-destructive truncate">
            Gagal memuat pengguna
          </span>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={refresh}>
          Coba lagi
        </Button>
      </div>
    )
  }

  if (isLoading || !user) {
    return (
      <div
        data-testid="sidebar-user-skeleton"
        aria-busy="true"
        className="flex h-14 w-full items-center gap-2 px-3 py-2"
      >
        <Skeleton className="size-8 rounded-full shrink-0" />
        <div className="flex-1 flex flex-col gap-1.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-32" />
        </div>
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg" className="w-full">
          <UserRound />
          <div className="flex-1 flex flex-col min-w-0 text-left">
            <span className="text-sm font-bold truncate">{user.name}</span>
            <span className="text-xs text-muted-foreground truncate">
              {user.email}
            </span>
          </div>
          <ChevronsUpDown className="ml-auto" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <Link
              href={'/dashboard/users/profile'}
              className="size-full inline-flex items-center gap-2"
            >
              <User />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Link
              target="_blank"
              href={'https://docs.page/rda-12/faculty-grid-docs'}
              className="size-full inline-flex items-center gap-2"
            >
              <CircleQuestionMark />
              <span>Manual</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <LogoutButton className="w-full justify-start" />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

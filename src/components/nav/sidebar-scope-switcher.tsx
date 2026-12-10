'use client'

import { usePathname, useRouter } from 'next/navigation'
import {
  Building,
  Building2,
  Check,
  ChevronsUpDown,
  GraduationCap,
} from 'lucide-react'
import { toast } from 'sonner'
import { useSwitchScope } from '@/lib/auth/auth.hook'
import {
  type DashboardScope,
  getAvailableScopes,
  getScopeKey,
  isDashboardPathAllowed,
  isSameScope,
} from '@/lib/common/dashboard-scope'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import { useProgram } from '@/lib/programs/programs.hook'
import { useCurrentUser } from '@/lib/users/users.hook'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { SidebarMenuButton } from '../ui/sidebar'
import { Skeleton } from '../ui/skeleton'
import { Spinner } from '../ui/spinner'
import { useDashboardScope } from './dashboard-scope-provider'

function FacultyScopeTitle({ facultyId }: { facultyId: string }) {
  const { faculty, isLoading } = useFaculty(facultyId)
  if (isLoading && !faculty) {
    return <Skeleton className="h-4 w-24" />
  }
  return <>{faculty?.name ?? 'Fakultas'}</>
}

function ProgramScopeTitle({ programId }: { programId: string }) {
  const { program, isLoading } = useProgram(programId)
  if (isLoading && !program) {
    return <Skeleton className="h-4 w-24" />
  }
  return <>{program?.name ?? 'Program Studi'}</>
}

function ScopeIcon({ scope }: { scope: DashboardScope }) {
  switch (scope.type) {
    case 'university':
      return <Building2 className="size-4 shrink-0" />
    case 'faculty':
      return <Building className="size-4 shrink-0" />
    case 'program':
      return <GraduationCap className="size-4 shrink-0" />
  }
}

function ScopeLabel({ scope }: { scope: DashboardScope }) {
  switch (scope.type) {
    case 'university':
      return (
        <div className="flex-1 flex flex-col min-w-0 text-left">
          <span className="text-sm font-semibold truncate">Universitas</span>
          <span className="text-xs text-muted-foreground truncate">Admin</span>
        </div>
      )
    case 'faculty':
      return (
        <div className="flex-1 flex flex-col min-w-0 text-left">
          <span className="text-sm font-semibold truncate">
            <FacultyScopeTitle facultyId={scope.facultyId} />
          </span>
          <span className="text-xs text-muted-foreground truncate">
            Admin Fakultas
          </span>
        </div>
      )
    case 'program':
      return (
        <div className="flex-1 flex flex-col min-w-0 text-left">
          <span className="text-sm font-semibold truncate">
            <ProgramScopeTitle programId={scope.programId} />
          </span>
          <span className="text-xs text-muted-foreground truncate">
            Admin Program Studi
          </span>
        </div>
      )
  }
}

/**
 * Displays the active dashboard scope and lets multi-role users switch between scopes.
 */
export default function SidebarScopeSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const { scope, setScope } = useDashboardScope()
  const { user } = useCurrentUser()

  const { switchScope, isPending } = useSwitchScope((_vars, res) => {
    if (res.error) {
      if (res.error.status === 401) {
        router.replace('/api/auth/logout')
        return
      }
      toast.error(res.error.title, {
        description: res.error.detail,
      })
      return
    }

    if (res.data) {
      setScope(res.data)
      if (!isDashboardPathAllowed(pathname, res.data)) {
        router.replace('/dashboard')
      } else {
        router.refresh()
      }
    }
  })

  const availableScopes = getAvailableScopes(user?.roles ?? [])

  if (availableScopes.length <= 1) {
    return (
      <div
        data-testid="active-scope-display"
        className="flex w-full items-center gap-2 rounded-lg border px-2.5 py-2"
      >
        <ScopeIcon scope={scope} />
        <ScopeLabel scope={scope} />
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size="lg"
          className="w-full border"
          disabled={isPending}
          aria-label="Pilih ruang lingkup"
        >
          <ScopeIcon scope={scope} />
          <ScopeLabel scope={scope} />
          {isPending ? (
            <Spinner className="ml-auto" />
          ) : (
            <ChevronsUpDown className="ml-auto" />
          )}
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="start" className="min-w-60">
        <DropdownMenuLabel>Ruang Lingkup</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {availableScopes.map((option) => {
          const isActive = isSameScope(option, scope)
          return (
            <DropdownMenuItem
              key={getScopeKey(option)}
              disabled={isPending}
              onClick={() => {
                if (!isActive) {
                  switchScope(option)
                }
              }}
            >
              <ScopeIcon scope={option} />
              <ScopeLabel scope={option} />
              {isActive && <Check className="ml-auto size-4" />}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

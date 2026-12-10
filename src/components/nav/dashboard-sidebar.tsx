'use client'

import Link from 'next/link'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '../ui/sidebar'
import {
  BadgeCheck,
  BookOpen,
  BookText,
  Building,
  BuildingComplex,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  GraduationCap,
  IdCard,
  Layers,
  LayoutPanelLeft,
  Rocket,
  UserRoundGroup,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../ui/collapsible'
import type { Route } from 'next'
import { usePathname } from 'next/navigation'
import SidebarScopeSwitcher from './sidebar-scope-switcher'
import SidebarUser from './sidebar-user'
import { useDashboardScope } from './dashboard-scope-provider'
import { Badge } from '../ui/badge'
import { isDashboardPathAllowed } from '@/lib/common/dashboard-scope'
import { APP_VERSION } from '@/lib/constants'

type MenuItem = {
  icon: LucideIcon
  label: string
  href: Route<string>
}

type MenuGroupItem = {
  icon: LucideIcon
  label: string
  items: Omit<MenuItem, 'icon'>[]
}

type MenuGroup = {
  label: string
  menus: Array<MenuItem | MenuGroupItem>
}

const groups: MenuGroup[] = [
  {
    label: 'Organisasi',
    menus: [
      {
        icon: Building,
        label: 'Fakultas',
        href: '/dashboard/faculties',
      },
      {
        icon: GraduationCap,
        label: 'Program Studi',
        href: '/dashboard/programs',
      },
      {
        icon: BadgeCheck,
        label: 'Pangkat/Golongan',
        href: '/dashboard/ranks',
      },
      {
        icon: IdCard,
        label: 'Tenaga Kependidikan',
        href: '/dashboard/staff',
      },
      {
        icon: Layers,
        label: 'Jabatan',
        items: [
          {
            label: 'Jabatan Struktural',
            href: '/dashboard/titles',
          },
          {
            label: 'Jabatan Fungsional',
            href: '/dashboard/functional-titles',
          },
        ],
      },
    ],
  },
  {
    label: 'Fasilitas',
    menus: [
      {
        icon: BuildingComplex,
        label: 'Gedung',
        href: '/dashboard/buildings',
      },
      {
        icon: LayoutPanelLeft,
        label: 'Ruangan',
        href: '/dashboard/rooms',
      },
    ],
  },
  {
    label: 'Program Studi',
    menus: [
      {
        icon: UserRoundGroup,
        label: 'Dosen',
        items: [
          {
            label: 'Dosen Tetap',
            href: '/dashboard/lecturers',
          },
          {
            label: 'Dosen Tamu',
            href: '/dashboard/guest-lecturers',
          },
        ],
      },
      {
        icon: BookText,
        label: 'Mata Kuliah',
        href: '/dashboard/courses',
      },
    ],
  },
  {
    label: 'Kalender Akademik',
    menus: [
      {
        icon: CalendarDays,
        label: 'Tahun Akademik',
        href: '/dashboard/academic-years',
      },
      {
        icon: CalendarCheck,
        label: 'Semester Akademik',
        href: '/dashboard/terms',
      },
      {
        icon: BookOpen,
        label: 'Kelas Perkuliahan',
        href: '/dashboard/course-offerings',
      },
      {
        icon: CalendarClock,
        label: 'Jadwal Perkuliahan',
        href: '/dashboard/course-offering-schedules',
      },
      {
        icon: UsersRound,
        label: 'Angkatan',
        href: '/dashboard/cohorts',
      },
    ],
  },
  {
    label: 'Pengguna',
    menus: [
      {
        icon: Users,
        label: 'Pengguna',
        href: '/dashboard/users',
      },
    ],
  },
]

export function DashboardSidebar() {
  const { scope } = useDashboardScope()

  const visibleGroups = groups
    .map((group) => {
      const visibleMenus = group.menus.reduce<Array<MenuItem | MenuGroupItem>>(
        (acc, menu) => {
          if ('items' in menu) {
            const visibleItems = menu.items.filter((item) =>
              isDashboardPathAllowed(item.href, scope),
            )
            if (visibleItems.length > 0) {
              acc.push({ ...menu, items: visibleItems })
            }
          } else if (isDashboardPathAllowed(menu.href, scope)) {
            acc.push(menu)
          }
          return acc
        },
        [],
      )

      return { ...group, menus: visibleMenus }
    })
    .filter((group) => group.menus.length > 0)

  return (
    <Sidebar variant="floating" className="">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex flex-col p-2">
              <Badge variant={'secondary'}>
                <Rocket className="inline-start" />
                {APP_VERSION}
              </Badge>
              <p className="text-base font-bold">Faculty Grid</p>
              <p className="text-sm text-muted-foreground">
                Sistem administrasi kampus
              </p>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarScopeSwitcher />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {visibleGroups.map((group) => {
          return <SidebarMenuGroup key={group.label} group={group} />
        })}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarUser />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

type SidebarMenuGroupProps = {
  group: MenuGroup
}

function SidebarMenuGroup({ group }: SidebarMenuGroupProps) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {group.menus.map((menu) => {
            if ('items' in menu) {
              return (
                <Collapsible key={menu.label}>
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        isActive={menu.items.some((item) =>
                          pathname.startsWith(item.href),
                        )}
                      >
                        <menu.icon />
                        <span>{menu.label}</span>
                        <ChevronDown className="ml-auto" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      {menu.items.map((item) => {
                        return (
                          <SidebarMenuSub key={item.label}>
                            <SidebarMenuSubItem>
                              <SidebarMenuSubButton asChild>
                                <Link href={item.href}>{item.label}</Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          </SidebarMenuSub>
                        )
                      })}
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              )
            }
            return (
              <SidebarMenuItem key={menu.label}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(menu.href)}
                >
                  <Link href={menu.href}>
                    <menu.icon />
                    <span>{menu.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

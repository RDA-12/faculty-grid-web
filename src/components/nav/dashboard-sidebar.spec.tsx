import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import { usePathname, useRouter } from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { SidebarProvider } from '../ui/sidebar'
import { DashboardScopeProvider } from './dashboard-scope-provider'
import { DashboardSidebar } from './dashboard-sidebar'
import type { DashboardScope } from '@/lib/common/dashboard-scope'
import { getFacultyByIdQuery } from '@/lib/faculties/faculties.query'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { getProgramByIdQuery } from '@/lib/programs/programs.query'
import { getCurrentUserQuery } from '@/lib/users/users.query'
import { Role } from '@/lib/users/user.types'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    usePathname: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/users/users.query', () => ({
  getCurrentUserQuery: vi.fn(),
}))

vi.mock('@/lib/faculties/faculties.query', () => ({
  getFacultyByIdQuery: vi.fn(),
}))

vi.mock('@/lib/programs/programs.query', () => ({
  getProgramByIdQuery: vi.fn(),
}))

function renderSidebar(scope: DashboardScope = { type: 'university' }) {
  return render(
    <DashboardScopeProvider initialScope={scope}>
      <SidebarProvider>
        <DashboardSidebar />
      </SidebarProvider>
    </DashboardScopeProvider>,
  )
}

function getGroupByLabel(container: HTMLElement, label: string): HTMLElement {
  const groups = Array.from(
    container.querySelectorAll<HTMLElement>('[data-slot="sidebar-group"]'),
  )
  const group = groups.find(
    (el) =>
      el.querySelector('[data-slot="sidebar-group-label"]')?.textContent ===
      label,
  )

  expect(group).toBeDefined()
  return group!
}

describe('DashboardSidebar', () => {
  const useRouterMock: unknown = {
    replace: vi.fn(),
    refresh: vi.fn(),
  }

  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue('/dashboard')
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(getCurrentUserQuery).mockResolvedValue({
      data: {
        id: '01a1f215-9db9-7ae9-a903-c67911854b7a',
        name: 'Admin Uni',
        email: 'admin@uni.com',
        roles: [{ role: Role.admin }],
      },
    })
    vi.mocked(getFacultyByIdQuery).mockResolvedValue({
      data: { id: 'fac-1', name: 'Fakultas Teknik' },
    })
    vi.mocked(getProgramByIdQuery).mockResolvedValue({
      data: {
        id: 'prog-1',
        name: 'Teknik Informatika',
        degreeLevel: ProgramDegreeLevel.bachelor,
        facultyId: 'fac-1',
      },
    })
  })

  describe('Render', () => {
    it('should show sidebar header', () => {
      renderSidebar()

      expect(screen.getByText('Faculty Grid')).toBeVisible()
      expect(screen.getByText('Sistem administrasi kampus')).toBeVisible()
    })

    it('should show current user in sidebar footer', async () => {
      renderSidebar()

      expect(await screen.findByText('Admin Uni')).toBeVisible()
      expect(screen.getByText('admin@uni.com')).toBeVisible()
    })

    it('should show all menu groups in order', () => {
      const { container } = renderSidebar()

      const labels = Array.from(
        container.querySelectorAll('[data-slot="sidebar-group-label"]'),
      ).map((el) => el.textContent)

      expect(labels).toEqual([
        'Organisasi',
        'Fasilitas',
        'Program Studi',
        'Kalender Akademik',
        'Pengguna',
      ])
    })

    it('should show Organisasi group menus with correct hrefs', () => {
      const { container } = renderSidebar()
      const group = getGroupByLabel(container, 'Organisasi')

      const expectedLinks = [
        { name: 'Fakultas', href: '/dashboard/faculties' },
        { name: 'Program Studi', href: '/dashboard/programs' },
        { name: 'Pangkat/Golongan', href: '/dashboard/ranks' },
        { name: 'Tenaga Kependidikan', href: '/dashboard/staff' },
      ]

      for (const { name, href } of expectedLinks) {
        const link = within(group).getByRole('link', { name })
        expect(link).toBeVisible()
        expect(link).toHaveAttribute('href', href)
      }

      expect(
        within(group).getByRole('button', { name: 'Jabatan' }),
      ).toBeVisible()
      expect(
        within(group).queryByRole('link', { name: 'Jabatan Struktural' }),
      ).not.toBeInTheDocument()
      expect(
        within(group).queryByRole('link', { name: 'Jabatan Fungsional' }),
      ).not.toBeInTheDocument()
    })

    it('should show Fasilitas group menus with correct hrefs', () => {
      const { container } = renderSidebar()
      const group = getGroupByLabel(container, 'Fasilitas')

      const expectedLinks = [
        { name: 'Gedung', href: '/dashboard/buildings' },
        { name: 'Ruangan', href: '/dashboard/rooms' },
      ]

      for (const { name, href } of expectedLinks) {
        const link = within(group).getByRole('link', { name })
        expect(link).toBeVisible()
        expect(link).toHaveAttribute('href', href)
      }
    })

    it('should show Program Studi group menus with correct hrefs and collapsible Dosen button', () => {
      const { container } = renderSidebar()
      const group = getGroupByLabel(container, 'Program Studi')

      const dosenButton = within(group).getByRole('button', { name: 'Dosen' })
      expect(dosenButton).toBeVisible()
      expect(
        within(group).queryByRole('link', { name: 'Dosen Tetap' }),
      ).not.toBeInTheDocument()
      expect(
        within(group).queryByRole('link', { name: 'Dosen Tamu' }),
      ).not.toBeInTheDocument()

      const coursesLink = within(group).getByRole('link', {
        name: 'Mata Kuliah',
      })
      expect(coursesLink).toBeVisible()
      expect(coursesLink).toHaveAttribute('href', '/dashboard/courses')
    })

    it('should show Kalender Akademik group menus with correct hrefs', () => {
      const { container } = renderSidebar()
      const group = getGroupByLabel(container, 'Kalender Akademik')

      const expectedLinks = [
        { name: 'Tahun Akademik', href: '/dashboard/academic-years' },
        { name: 'Semester Akademik', href: '/dashboard/terms' },
        { name: 'Kelas Perkuliahan', href: '/dashboard/course-offerings' },
        {
          name: 'Jadwal Perkuliahan',
          href: '/dashboard/course-offering-schedules',
        },
        {
          name: 'Angkatan',
          href: '/dashboard/cohorts',
        },
      ]

      for (const { name, href } of expectedLinks) {
        const link = within(group).getByRole('link', { name })
        expect(link).toBeVisible()
        expect(link).toHaveAttribute('href', href)
      }
    })

    it('should show Pengguna group menus with correct hrefs', () => {
      const { container } = renderSidebar()
      const group = getGroupByLabel(container, 'Pengguna')

      const link = within(group).getByRole('link', { name: 'Pengguna' })
      expect(link).toBeVisible()
      expect(link).toHaveAttribute('href', '/dashboard/users')
    })

    it.each(['/dashboard/faculties', '/dashboard/faculties/123'])(
      'should mark active menu item when pathname matches route (%s)',
      (pathname) => {
        vi.mocked(usePathname).mockReturnValue(pathname)
        renderSidebar()

        expect(screen.getByRole('link', { name: 'Fakultas' })).toHaveAttribute(
          'data-active',
          'true',
        )
        expect(
          screen.getByRole('link', { name: 'Program Studi' }),
        ).toHaveAttribute('data-active', 'false')
      },
    )

    it.each(['/dashboard/titles', '/dashboard/functional-titles/123'])(
      'should mark Jabatan collapsible button active when pathname matches a sub-item route (%s)',
      (pathname) => {
        vi.mocked(usePathname).mockReturnValue(pathname)
        renderSidebar()

        expect(screen.getByRole('button', { name: 'Jabatan' })).toHaveAttribute(
          'data-active',
          'true',
        )
        expect(screen.getByRole('link', { name: 'Fakultas' })).toHaveAttribute(
          'data-active',
          'false',
        )
      },
    )
    it.each(['/dashboard/lecturers', '/dashboard/guest-lecturers/123'])(
      'should mark Dosen collapsible button active when pathname matches a sub-item route (%s)',
      (pathname) => {
        vi.mocked(usePathname).mockReturnValue(pathname)
        renderSidebar()

        expect(screen.getByRole('button', { name: 'Dosen' })).toHaveAttribute(
          'data-active',
          'true',
        )
        expect(
          screen.getByRole('link', { name: 'Mata Kuliah' }),
        ).toHaveAttribute('data-active', 'false')
      },
    )

    it('should filter out university-only menus and keep Pengguna in faculty scope', () => {
      const { container } = renderSidebar({
        type: 'faculty',
        facultyId: 'fac-1',
      })

      const labels = Array.from(
        container.querySelectorAll('[data-slot="sidebar-group-label"]'),
      ).map((el) => el.textContent)

      expect(labels).toEqual([
        'Organisasi',
        'Program Studi',
        'Kalender Akademik',
        'Pengguna',
      ])

      expect(
        screen.queryByRole('link', { name: 'Fakultas' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Pangkat/Golongan' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: 'Jabatan' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Gedung' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Ruangan' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Tahun Akademik' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Semester Akademik' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Angkatan' }),
      ).not.toBeInTheDocument()

      expect(screen.getByRole('link', { name: 'Program Studi' })).toBeVisible()
      expect(
        screen.getByRole('link', { name: 'Tenaga Kependidikan' }),
      ).toBeVisible()
      expect(screen.getByRole('button', { name: 'Dosen' })).toBeVisible()
      expect(screen.getByRole('link', { name: 'Mata Kuliah' })).toBeVisible()
      expect(
        screen.getByRole('link', { name: 'Kelas Perkuliahan' }),
      ).toBeVisible()
      expect(
        screen.getByRole('link', { name: 'Jadwal Perkuliahan' }),
      ).toBeVisible()
      expect(screen.getByRole('link', { name: 'Pengguna' })).toBeVisible()
    })

    it('should also hide Program Studi link in program scope', () => {
      const { container } = renderSidebar({
        type: 'program',
        programId: 'prog-1',
      })

      const labels = Array.from(
        container.querySelectorAll('[data-slot="sidebar-group-label"]'),
      ).map((el) => el.textContent)

      expect(labels).toEqual([
        'Organisasi',
        'Program Studi',
        'Kalender Akademik',
        'Pengguna',
      ])

      expect(
        screen.queryByRole('link', { name: 'Program Studi' }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: 'Tenaga Kependidikan' }),
      ).toBeVisible()
      expect(screen.getByRole('link', { name: 'Mata Kuliah' })).toBeVisible()
      expect(screen.getByRole('link', { name: 'Pengguna' })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should expand and collapse Dosen sub-menus when clicked', async () => {
      const { user } = renderSidebar()

      const dosenButton = screen.getByRole('button', { name: 'Dosen' })
      await user.click(dosenButton)

      const internalLink = screen.getByRole('link', { name: 'Dosen Tetap' })
      const guestLink = screen.getByRole('link', { name: 'Dosen Tamu' })

      expect(internalLink).toBeVisible()
      expect(internalLink).toHaveAttribute('href', '/dashboard/lecturers')
      expect(guestLink).toBeVisible()
      expect(guestLink).toHaveAttribute('href', '/dashboard/guest-lecturers')

      await user.click(dosenButton)

      expect(
        screen.queryByRole('link', { name: 'Dosen Tetap' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Dosen Tamu' }),
      ).not.toBeInTheDocument()
    })

    it('should expand and collapse Jabatan sub-menus when clicked', async () => {
      const { user } = renderSidebar()

      const jabatanButton = screen.getByRole('button', { name: 'Jabatan' })
      await user.click(jabatanButton)

      const structuralLink = screen.getByRole('link', {
        name: 'Jabatan Struktural',
      })
      const functionalLink = screen.getByRole('link', {
        name: 'Jabatan Fungsional',
      })

      expect(structuralLink).toBeVisible()
      expect(structuralLink).toHaveAttribute('href', '/dashboard/titles')
      expect(functionalLink).toBeVisible()
      expect(functionalLink).toHaveAttribute(
        'href',
        '/dashboard/functional-titles',
      )

      await user.click(jabatanButton)

      expect(
        screen.queryByRole('link', { name: 'Jabatan Struktural' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Jabatan Fungsional' }),
      ).not.toBeInTheDocument()
    })
  })
})

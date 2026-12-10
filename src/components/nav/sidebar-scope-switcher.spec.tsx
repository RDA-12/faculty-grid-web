import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '../../../test/rtl-helper'
import { usePathname, useRouter } from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { switchScopeAction } from '@/lib/auth/auth.action'
import type { DashboardScope } from '@/lib/common/dashboard-scope'
import { getFacultyByIdQuery } from '@/lib/faculties/faculties.query'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { getProgramByIdQuery } from '@/lib/programs/programs.query'
import { Role } from '@/lib/users/user.types'
import { getCurrentUserQuery } from '@/lib/users/users.query'
import { SidebarProvider } from '../ui/sidebar'
import { DashboardScopeProvider } from './dashboard-scope-provider'
import SidebarScopeSwitcher from './sidebar-scope-switcher'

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

vi.mock('@/lib/auth/auth.action', () => ({
  switchScopeAction: vi.fn(),
}))

function renderSwitcher(initialScope: DashboardScope) {
  return render(
    <DashboardScopeProvider initialScope={initialScope}>
      <SidebarProvider>
        <SidebarScopeSwitcher />
      </SidebarProvider>
    </DashboardScopeProvider>,
  )
}

describe('SidebarScopeSwitcher', () => {
  const replaceMock = vi.fn()
  const refreshMock = vi.fn()
  const useRouterMock: unknown = {
    replace: replaceMock,
    refresh: refreshMock,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(usePathname).mockReturnValue('/dashboard')
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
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
    it('should render static non-interactive display when user has only one role', async () => {
      vi.mocked(getCurrentUserQuery).mockResolvedValue({
        data: {
          id: 'u-1',
          name: 'Admin Uni',
          email: 'admin@uni.com',
          roles: [{ role: Role.admin }],
        },
      })

      renderSwitcher({ type: 'university' })

      expect(await screen.findByText('Universitas')).toBeVisible()
      expect(screen.getByText('Admin')).toBeVisible()
      expect(
        screen.queryByRole('button', { name: 'Pilih ruang lingkup' }),
      ).not.toBeInTheDocument()
    })

    it('should render dropdown trigger and resolved scope options for multi-role user', async () => {
      vi.mocked(getCurrentUserQuery).mockResolvedValue({
        data: {
          id: 'u-1',
          name: 'Multi Admin',
          email: 'multi@uni.com',
          roles: [
            { role: Role.admin },
            { role: Role.adminFaculty, facultyId: 'fac-1' },
            { role: Role.adminProgram, programId: 'prog-1' },
          ],
        },
      })

      const { user } = renderSwitcher({ type: 'university' })

      const trigger = await screen.findByRole('button', {
        name: 'Pilih ruang lingkup',
      })
      expect(trigger).toBeVisible()

      await user.click(trigger)

      const menu = screen.getByRole('menu')
      expect(within(menu).getByText('Universitas')).toBeVisible()
      expect(await within(menu).findByText('Fakultas Teknik')).toBeVisible()
      expect(await within(menu).findByText('Teknik Informatika')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    beforeEach(() => {
      vi.mocked(getCurrentUserQuery).mockResolvedValue({
        data: {
          id: 'u-1',
          name: 'Multi Admin',
          email: 'multi@uni.com',
          roles: [
            { role: Role.admin },
            { role: Role.adminFaculty, facultyId: 'fac-1' },
            { role: Role.adminProgram, programId: 'prog-1' },
          ],
        },
      })
    })

    it('should not call switchScopeAction when clicking the already active scope', async () => {
      const { user } = renderSwitcher({ type: 'university' })

      const trigger = await screen.findByRole('button', {
        name: 'Pilih ruang lingkup',
      })
      await user.click(trigger)

      const menu = screen.getByRole('menu')
      const uniItem = within(menu)
        .getByText('Universitas')
        .closest('[role="menuitem"]')!
      await user.click(uniItem)

      expect(switchScopeAction).not.toHaveBeenCalled()
    })

    it('should switch scope and call router.refresh when current route remains allowed', async () => {
      vi.mocked(usePathname).mockReturnValue('/dashboard/courses')
      vi.mocked(switchScopeAction).mockResolvedValueOnce({
        data: { type: 'faculty', facultyId: 'fac-1' },
      })

      const { user } = renderSwitcher({ type: 'university' })

      const trigger = await screen.findByRole('button', {
        name: 'Pilih ruang lingkup',
      })
      await user.click(trigger)

      const menu = screen.getByRole('menu')
      const facultyText = await within(menu).findByText('Fakultas Teknik')
      await user.click(facultyText.closest('[role="menuitem"]')!)

      await waitFor(() =>
        expect(switchScopeAction).toHaveBeenCalledExactlyOnceWith({
          type: 'faculty',
          facultyId: 'fac-1',
        }),
      )
      await waitFor(() => expect(refreshMock).toHaveBeenCalledOnce())
      expect(replaceMock).not.toHaveBeenCalled()
    })

    it('should switch scope and redirect to /dashboard when current route becomes disallowed', async () => {
      vi.mocked(usePathname).mockReturnValue('/dashboard/faculties')
      vi.mocked(switchScopeAction).mockResolvedValueOnce({
        data: { type: 'program', programId: 'prog-1' },
      })

      const { user } = renderSwitcher({ type: 'university' })

      const trigger = await screen.findByRole('button', {
        name: 'Pilih ruang lingkup',
      })
      await user.click(trigger)

      const menu = screen.getByRole('menu')
      const programText = await within(menu).findByText('Teknik Informatika')
      await user.click(programText.closest('[role="menuitem"]')!)

      await waitFor(() =>
        expect(replaceMock).toHaveBeenCalledExactlyOnceWith('/dashboard'),
      )
      expect(refreshMock).not.toHaveBeenCalled()
    })

    it('should show error toast when switchScopeAction fails with non-401 error', async () => {
      vi.mocked(switchScopeAction).mockResolvedValueOnce({
        error: {
          status: 403,
          title: 'Akses ditolak',
          detail: 'Anda tidak memiliki akses.',
        },
      })

      const { user } = renderSwitcher({ type: 'university' })

      const trigger = await screen.findByRole('button', {
        name: 'Pilih ruang lingkup',
      })
      await user.click(trigger)

      const menu = screen.getByRole('menu')
      const facultyText = await within(menu).findByText('Fakultas Teknik')
      await user.click(facultyText.closest('[role="menuitem"]')!)

      const notifications = screen.getByRole('region', {
        name: /notifications/i,
      })
      await waitFor(() => {
        expect(within(notifications).getByText('Akses ditolak')).toBeVisible()
        expect(
          within(notifications).getByText('Anda tidak memiliki akses.'),
        ).toBeVisible()
      })
      expect(refreshMock).not.toHaveBeenCalled()
      expect(replaceMock).not.toHaveBeenCalled()
    })

    it('should redirect to /api/auth/logout when switchScopeAction returns 401', async () => {
      vi.mocked(switchScopeAction).mockResolvedValueOnce({
        error: {
          status: 401,
          title: 'Unauthorized',
          detail: 'Expired',
        },
      })

      const { user } = renderSwitcher({ type: 'university' })

      const trigger = await screen.findByRole('button', {
        name: 'Pilih ruang lingkup',
      })
      await user.click(trigger)

      const menu = screen.getByRole('menu')
      const facultyText = await within(menu).findByText('Fakultas Teknik')
      await user.click(facultyText.closest('[role="menuitem"]')!)

      await waitFor(() =>
        expect(replaceMock).toHaveBeenCalledExactlyOnceWith('/api/auth/logout'),
      )
    })
  })
})

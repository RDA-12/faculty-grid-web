import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '../../../test/rtl-helper'
import { useRouter } from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import {
  getCurrentUserQuery,
  type GetCurrentUserQueryResult,
} from '@/lib/users/users.query'
import { Role, type User } from '@/lib/users/user.types'
import { internalError } from '../../../test/mock/http-response/common.response'
import { SidebarProvider } from '../ui/sidebar'
import SidebarUser from './sidebar-user'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/users/users.query', () => ({
  getCurrentUserQuery: vi.fn(),
}))

const mockUser: User = {
  id: '01a1f215-9db9-7ae9-a903-c67911854b7a',
  name: 'Admin Uni',
  email: 'admin@uni.com',
  roles: [{ role: Role.admin }],
}

function renderSidebarUser(initial?: GetCurrentUserQueryResult) {
  return render(
    <SidebarProvider>
      <SidebarUser initial={initial} />
    </SidebarProvider>,
  )
}

describe('SidebarUser', () => {
  const replaceMock = vi.fn()
  const useRouterMock: unknown = {
    replace: replaceMock,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(getCurrentUserQuery).mockResolvedValue({ data: mockUser })
  })

  describe('Render', () => {
    it('should show skeleton while getCurrentUserQuery is pending', async () => {
      let resolveQuery!: (v: GetCurrentUserQueryResult) => void
      vi.mocked(getCurrentUserQuery).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveQuery = r
          }),
      )

      renderSidebarUser()

      expect(screen.getByTestId('sidebar-user-skeleton')).toBeVisible()
      expect(screen.getByTestId('sidebar-user-skeleton')).toHaveAttribute(
        'aria-busy',
        'true',
      )

      await act(async () => {
        resolveQuery({ data: mockUser })
      })

      await waitFor(() =>
        expect(
          screen.queryByTestId('sidebar-user-skeleton'),
        ).not.toBeInTheDocument(),
      )
      expect(screen.getByText(mockUser.name)).toBeVisible()
    })

    it('should show user name and email when loaded', async () => {
      renderSidebarUser({ data: mockUser })

      expect(screen.getByText(mockUser.name)).toBeVisible()
      expect(screen.getByText(mockUser.email)).toBeVisible()
    })

    it('should show compact error and Coba lagi button on non-401 error', () => {
      renderSidebarUser({
        error: {
          status: 500,
          ...internalError.error,
        },
      })

      expect(screen.getByText('Gagal memuat pengguna')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Coba lagi' })).toBeVisible()
      expect(replaceMock).not.toHaveBeenCalled()
    })
  })

  describe('Interactions', () => {
    it('should refetch getCurrentUserQuery and render user when Coba lagi is clicked', async () => {
      vi.mocked(getCurrentUserQuery)
        .mockResolvedValueOnce({
          error: {
            status: 500,
            ...internalError.error,
          },
        })
        .mockResolvedValueOnce({ data: mockUser })

      const { user } = renderSidebarUser()

      await waitFor(() =>
        expect(screen.getByText('Gagal memuat pengguna')).toBeVisible(),
      )

      await user.click(screen.getByRole('button', { name: 'Coba lagi' }))

      await waitFor(() => expect(getCurrentUserQuery).toHaveBeenCalledTimes(2))
      expect(screen.getByText(mockUser.name)).toBeVisible()
      expect(screen.getByText(mockUser.email)).toBeVisible()
    })

    it('should open dropdown revealing LogoutButton and open AlertDialog when Keluar is clicked', async () => {
      const { user } = renderSidebarUser({ data: mockUser })

      await user.click(
        screen.getByRole('button', {
          name: new RegExp(mockUser.name, 'i'),
        }),
      )

      const logoutButton = screen.getByRole('button', { name: 'Keluar' })
      expect(logoutButton).toBeVisible()

      await user.click(logoutButton)

      const dialog = screen.getByRole('alertdialog')
      expect(dialog).toBeVisible()
      expect(within(dialog).getByText('Keluar dari akun?')).toBeVisible()
    })

    it('should open dropdown revealing Profile link pointing to /dashboard/users/profile', async () => {
      const { user } = renderSidebarUser({ data: mockUser })

      await user.click(
        screen.getByRole('button', {
          name: new RegExp(mockUser.name, 'i'),
        }),
      )

      const profileLink = screen.getByRole('link', { name: /profile/i })
      expect(profileLink).toBeVisible()
      expect(profileLink).toHaveAttribute('href', '/dashboard/users/profile')
    })
  })

  describe('Side Effects', () => {
    it('should redirect to /api/auth/logout when error status is 401', () => {
      renderSidebarUser({
        error: {
          status: 401,
          ...internalError.error,
        },
      })

      expect(replaceMock).toHaveBeenCalledExactlyOnceWith('/api/auth/logout')
    })
  })
})

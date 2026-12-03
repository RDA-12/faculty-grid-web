import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '../../../test/rtl-helper'
import { useRouter } from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { logoutAction } from '@/lib/auth/logout.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'
import LogoutButton from './logout-button'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/auth/logout.action', () => ({
  logoutAction: vi.fn().mockResolvedValue({ data: true }),
}))

describe('LogoutButton', () => {
  const replaceMock = vi.fn()
  const useRouterMock: unknown = {
    replace: replaceMock,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
  })

  describe('Render', () => {
    it('should render Keluar button and not show confirmation dialog initially', () => {
      render(<LogoutButton />)

      expect(screen.getByRole('button', { name: /keluar/i })).toBeVisible()
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })
  })

  describe('Interactions', () => {
    it('should open confirmation AlertDialog when clicked', async () => {
      const { user } = render(<LogoutButton />)

      await user.click(screen.getByRole('button', { name: /keluar/i }))

      const dialog = screen.getByRole('alertdialog')
      expect(dialog).toBeVisible()
      expect(within(dialog).getByText('Keluar dari akun?')).toBeVisible()
      expect(
        within(dialog).getByText(
          'Anda perlu login kembali untuk mengakses sistem.',
        ),
      ).toBeVisible()
      expect(
        within(dialog).getByRole('button', { name: 'Batalkan' }),
      ).toBeVisible()
      expect(
        within(dialog).getByRole('button', { name: 'Keluar' }),
      ).toBeVisible()
    })

    it('should close confirmation AlertDialog without calling logoutAction when Batalkan is clicked', async () => {
      const { user } = render(<LogoutButton />)

      await user.click(screen.getByRole('button', { name: /keluar/i }))
      const dialog = screen.getByRole('alertdialog')

      await user.click(within(dialog).getByRole('button', { name: 'Batalkan' }))

      await waitFor(() =>
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
      )
      expect(logoutAction).not.toHaveBeenCalled()
    })

    it('should call logoutAction, disable buttons, and show spinner while pending', async () => {
      let resolveLogout!: (v: ActionState<null, boolean>) => void
      vi.mocked(logoutAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveLogout = r
          }),
      )

      const { user } = render(<LogoutButton />)

      await user.click(screen.getByRole('button', { name: /keluar/i }))
      const dialog = screen.getByRole('alertdialog')
      await user.click(within(dialog).getByRole('button', { name: 'Keluar' }))

      expect(logoutAction).toHaveBeenCalledOnce()
      await waitFor(() => {
        expect(
          within(dialog).getByRole('button', { name: 'Batalkan' }),
        ).toBeDisabled()
        expect(
          within(dialog).getByRole('button', { name: /keluar/i }),
        ).toBeDisabled()
        expect(
          within(dialog).getByRole('status', { name: 'Loading' }),
        ).toBeVisible()
      })

      await act(async () => {
        resolveLogout({ data: true })
      })

      await waitFor(() =>
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
      )
    })
  })

  describe('Side Effects', () => {
    it('should close dialog and redirect to /login on success', async () => {
      const { user } = render(<LogoutButton />)

      await user.click(screen.getByRole('button', { name: /keluar/i }))
      const dialog = screen.getByRole('alertdialog')
      await user.click(within(dialog).getByRole('button', { name: 'Keluar' }))

      await waitFor(() =>
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
      )
      expect(replaceMock).toHaveBeenCalledExactlyOnceWith('/login')
    })

    it('should show error toast and not redirect on error', async () => {
      vi.mocked(logoutAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })

      const { user } = render(<LogoutButton />)

      await user.click(screen.getByRole('button', { name: /keluar/i }))
      const dialog = screen.getByRole('alertdialog')
      await user.click(within(dialog).getByRole('button', { name: 'Keluar' }))

      const notifications = screen.getByRole('region', {
        name: /notifications/i,
      })
      await waitFor(() => {
        expect(
          within(notifications).getByText(internalError.error.title),
        ).toBeVisible()
        expect(
          within(notifications).getByText(internalError.error.detail),
        ).toBeVisible()
      })
      expect(replaceMock).not.toHaveBeenCalled()
    })
  })
})

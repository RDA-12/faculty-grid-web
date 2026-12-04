import type { ActionState } from '@/lib/common/types'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import LoginForm from './login-form'
import { loginAction } from '@/lib/auth/auth.action'
import type { LoginRequest } from '@/lib/auth/auth.schema'
import { useRouter } from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/auth/auth.action', () => ({
  loginAction: vi.fn().mockResolvedValue({
    data: true,
  }),
}))

describe('LoginForm', () => {
  const replaceMock = vi.fn()
  const useRouterMock: unknown = {
    replace: replaceMock,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
  })

  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /login/i }))
  }

  async function inputEmail(user: UserEvent, email: string) {
    const inputEl = screen.getByLabelText(/email/i)

    await user.type(inputEl, email)

    return inputEl
  }

  async function inputPassword(user: UserEvent, password: string) {
    const inputEl = screen.getByLabelText('Password')

    await user.type(inputEl, password)

    return inputEl
  }

  describe('Render', () => {
    it('should shows email field', () => {
      render(<LoginForm />)

      // Ensure input visible
      expect(screen.getByLabelText(/email/i)).toBeVisible()
      // Ensure label visible
      expect(screen.getByText('Email')).toBeVisible()
      // Ensure placeholder visible
      expect(screen.getByPlaceholderText('example@email.com')).toBeVisible()
    })

    it('should shows password field', () => {
      render(<LoginForm />)

      const inputEl = screen.getByLabelText('Password')
      expect(inputEl).toBeVisible()
      expect(inputEl).toHaveAttribute('type', 'password')
      expect(screen.getByText('Password')).toBeVisible()
    })

    it('should shows hide password button when password is not showed', () => {
      render(<LoginForm />)

      expect(
        screen.getByRole('button', { name: /lihat password/i }),
      ).toBeVisible()
    })

    it('should shows hide password button when password is showed', async () => {
      const { user } = render(<LoginForm />)

      await user.click(screen.getByRole('button', { name: /lihat password/i }))

      expect(
        screen.getByRole('button', { name: /tutup password/i }),
      ).toBeVisible()
    })

    it('should shows login button', () => {
      render(<LoginForm />)

      expect(screen.getByRole('button', { name: /login/i })).toBeVisible()
      expect(screen.getByText('Login')).toBeVisible()
    })

    it('should disabled login button and shows spinner when isPending', async () => {
      let resolveAction!: (v: ActionState<LoginRequest, boolean>) => void
      vi.mocked(loginAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<LoginForm />)

      await inputEmail(user, 'email@email.com')
      await inputPassword(user, 'password')
      await clickSubmit(user)

      await waitFor(() =>
        expect(screen.getByRole('button', { name: /login/i })).toBeDisabled(),
      )
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: true })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /login/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should shows validation errors when submit with invalid email and empty password', async () => {
      const { user } = render(<LoginForm />)

      await inputEmail(user, 'invalid')
      await clickSubmit(user)

      expect(screen.getByText('Email tidak valid')).toBeVisible()
      expect(screen.getByText('Wajib diisi')).toBeVisible()
      expect(loginAction).not.toHaveBeenCalled()
    })

    it('should shows error toast when login is failed', async () => {
      vi.mocked(loginAction).mockResolvedValueOnce({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<LoginForm />)

      await inputEmail(user, 'email@email.com')
      await inputPassword(user, 'password')
      await clickSubmit(user)

      const notifications = screen.getByRole('region', {
        name: /notifications/i,
      })
      await waitFor(() => {
        expect(within(notifications).getByText('Error title')).toBeVisible()
        expect(within(notifications).getByText('Error detail')).toBeVisible()
      })
      expect(replaceMock).not.toHaveBeenCalled()
    })
  })

  describe('Interactions', () => {
    it('allows input email', async () => {
      const { user } = render(<LoginForm />)

      const emailInput = await inputEmail(user, 'email@email.com')

      expect(emailInput).toHaveValue('email@email.com')
    })

    it('allows input password', async () => {
      const { user } = render(<LoginForm />)

      const passwordInput = await inputPassword(user, 'password')

      expect(passwordInput).toHaveValue('password')
    })

    it('allows submit to loginAction with correct value', async () => {
      const { user } = render(<LoginForm />)

      await inputEmail(user, 'email@email.com')
      await inputPassword(user, 'password')
      await clickSubmit(user)

      expect(loginAction).toHaveBeenCalledExactlyOnceWith({
        email: 'email@email.com',
        password: 'password',
      })
    })

    it('allows users to show/hide password', async () => {
      const { user } = render(<LoginForm />)

      const inputEl = screen.getByLabelText('Password')
      expect(inputEl).toHaveProperty('type', 'password')
      expect(
        screen.getByRole('button', { name: /lihat password/i }),
      ).toBeVisible()
      expect(
        screen.queryByRole('button', { name: /tutup password/i }),
      ).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: /lihat password/i }))

      expect(inputEl).toHaveProperty('type', 'text')
      expect(
        screen.queryByRole('button', { name: /lihat password/i }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /tutup password/i }),
      ).toBeVisible()
    })
  })

  describe('Side Effects', () => {
    it('should redirect to / on successful login', async () => {
      const { user } = render(<LoginForm />)

      await inputEmail(user, 'email@email.com')
      await inputPassword(user, 'password')
      await clickSubmit(user)

      await waitFor(() =>
        expect(replaceMock).toHaveBeenCalledExactlyOnceWith('/'),
      )
    })

    it('should reset form values and hide password on successful login', async () => {
      const { user } = render(<LoginForm />)

      const emailInput = await inputEmail(user, 'email@email.com')
      const passwordInput = await inputPassword(user, 'password')
      await user.click(screen.getByRole('button', { name: /lihat password/i }))
      expect(passwordInput).toHaveProperty('type', 'text')

      await clickSubmit(user)

      await waitFor(() => {
        expect(emailInput).toHaveValue('')
        expect(passwordInput).toHaveValue('')
        expect(passwordInput).toHaveProperty('type', 'password')
        expect(
          screen.getByRole('button', { name: /lihat password/i }),
        ).toBeVisible()
      })
    })

    it('should preserve form values on failed login', async () => {
      vi.mocked(loginAction).mockResolvedValueOnce({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<LoginForm />)

      const emailInput = await inputEmail(user, 'email@email.com')
      const passwordInput = await inputPassword(user, 'password')
      await clickSubmit(user)

      const notifications = screen.getByRole('region', {
        name: /notifications/i,
      })
      await waitFor(() => {
        expect(within(notifications).getByText('Error title')).toBeVisible()
      })
      expect(emailInput).toHaveValue('email@email.com')
      expect(passwordInput).toHaveValue('password')
    })
  })
})

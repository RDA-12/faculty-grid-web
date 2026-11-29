import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import {
  createFunctionalTitleAction,
  updateFunctionalTitleAction,
} from '@/lib/functional-titles/functional-titles.action'
import type { ActionState } from '@/lib/common/types'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import FunctionalTitleForm from './functional-title-form'
import type {
  CreateFunctionalTitleRequest,
  UpdateFunctionalTitleRequest,
} from '@/lib/functional-titles/functional-titles.schema'

vi.mock('@/lib/functional-titles/functional-titles.action', () => ({
  createFunctionalTitleAction: vi.fn(),
  updateFunctionalTitleAction: vi.fn(),
}))

describe('FunctionalTitleForm', () => {
  async function clickSubmit(user: UserEvent) {
    await user.click(
      screen.getByRole('button', { name: /buat jabatan fungsional/i }),
    )
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama jabatan fungsional/i)
    await user.type(inputEl, name)
    return inputEl
  }

  describe('Render', () => {
    it('should show name field', () => {
      render(<FunctionalTitleForm />)

      expect(screen.getByLabelText(/nama jabatan fungsional/i)).toBeVisible()
      expect(screen.getByPlaceholderText(/lektor/i)).toBeVisible()
    })

    it('should show save button', () => {
      render(<FunctionalTitleForm />)

      expect(
        screen.getByRole('button', { name: /buat jabatan fungsional/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, FunctionalTitle>) => void
      vi.mocked(createFunctionalTitleAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<FunctionalTitleForm />)

      await inputName(user, 'Lektor')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat jabatan fungsional/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'id',
            name: 'Lektor',
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat jabatan fungsional/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show error when submit with invalid name', async () => {
      vi.mocked(createFunctionalTitleAction).mockResolvedValue({
        errors: {
          name: 'Wajib diisi',
        },
      })

      const { user } = render(<FunctionalTitleForm />)

      await clickSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
    })

    it('should show error toast when createFunctionalTitleAction is failed', async () => {
      vi.mocked(createFunctionalTitleAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<FunctionalTitleForm />)

      await inputName(user, 'Lektor')
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should show success toast when createFunctionalTitleAction is success', async () => {
      vi.mocked(createFunctionalTitleAction).mockResolvedValue({
        data: {
          id: 'id',
          name: 'Lektor',
        },
      })

      const { user } = render(<FunctionalTitleForm />)

      await inputName(user, 'Lektor')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Lektor berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows inputting name', async () => {
      const { user } = render(<FunctionalTitleForm />)

      const nameInputEl = await inputName(user, 'Lektor Kepala')

      expect(nameInputEl).toHaveValue('Lektor Kepala')
    })

    it('should call createFunctionalTitleAction with correct data', async () => {
      const { user } = render(<FunctionalTitleForm />)

      await inputName(user, 'Lektor Kepala')
      await clickSubmit(user)

      const expectedArgs: CreateFunctionalTitleRequest = {
        name: 'Lektor Kepala',
      }
      expect(createFunctionalTitleAction).toHaveBeenCalledExactlyOnceWith(
        expectedArgs,
      )
    })
  })

  describe('Update mode', () => {
    const initialData: FunctionalTitle = {
      id: 'ft-1',
      name: 'Lektor',
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(
        screen.getByRole('button', { name: /perbarui jabatan fungsional/i }),
      )
    }

    it('should prefill name field and show update button', () => {
      render(<FunctionalTitleForm initialData={initialData} />)

      expect(screen.getByLabelText(/nama jabatan fungsional/i)).toHaveValue(
        initialData.name,
      )
      expect(
        screen.getByRole('button', { name: /perbarui jabatan fungsional/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when update is pending', async () => {
      let resolveAction!: (
        v: ActionState<UpdateFunctionalTitleRequest, FunctionalTitle>,
      ) => void
      vi.mocked(updateFunctionalTitleAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<FunctionalTitleForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui jabatan fungsional/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /perbarui jabatan fungsional/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation error when name is cleared and submitted', async () => {
      const { user } = render(<FunctionalTitleForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama jabatan fungsional/i)
      await user.clear(inputEl)
      await clickUpdateSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
    })

    it('should call updateFunctionalTitleAction with id and updated data', async () => {
      vi.mocked(updateFunctionalTitleAction).mockResolvedValueOnce({
        data: {
          id: initialData.id,
          name: 'Lektor Kepala',
        },
      })

      const { user } = render(<FunctionalTitleForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama jabatan fungsional/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Lektor Kepala')
      await clickUpdateSubmit(user)

      expect(updateFunctionalTitleAction).toHaveBeenCalledExactlyOnceWith(
        initialData.id,
        { name: 'Lektor Kepala' },
      )
    })

    it('should show error and success toasts on update', async () => {
      vi.mocked(updateFunctionalTitleAction)
        .mockResolvedValueOnce({
          error: {
            status: 404,
            title: 'Not found',
            detail: 'Resource not found',
          },
        })
        .mockResolvedValueOnce({
          data: {
            id: initialData.id,
            name: 'Lektor Kepala',
          },
        })

      const { user } = render(<FunctionalTitleForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Not found')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Resource not found')).toBeVisible()

      const inputEl = screen.getByLabelText(/nama jabatan fungsional/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Lektor Kepala')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(regionEl).getByText('Lektor Kepala berhasil diperbarui'),
        ).toBeVisible(),
      )
    })
  })
})

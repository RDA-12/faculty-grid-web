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
  createFacultyAction,
  updateFacultyAction,
} from '@/lib/faculties/faculties.action'
import { ActionState } from '@/lib/common/types'
import { Faculty } from '@/lib/faculties/faculty.types'
import FacultyForm from './faculty-form'
import type {
  CreateFacultyRequest,
  UpdateFacultyRequest,
} from '@/lib/faculties/faculties.schema'

vi.mock('@/lib/faculties/faculties.action', () => ({
  createFacultyAction: vi.fn(),
  updateFacultyAction: vi.fn(),
}))

vi.mock('@/lib/faculties/faculties.query', () => ({
  getFacultiesQuery: vi.fn().mockResolvedValue({
    data: {
      data: [],
      pagination: { page: 1, pageSize: 5, total: 0 },
    },
  }),
}))

describe('FacultyForm', () => {
  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat fakultas/i }))
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama fakultas/i)
    await user.type(inputEl, name)
    return inputEl
  }

  describe('Render', () => {
    it('should shows name field', () => {
      render(<FacultyForm />)

      expect(screen.getByLabelText(/nama fakultas/i)).toBeVisible()
      expect(screen.getByPlaceholderText(/fakultas teknik/i)).toBeVisible()
    })

    it('should shows save button', () => {
      render(<FacultyForm />)

      expect(
        screen.getByRole('button', { name: /buat fakultas/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, Faculty>) => void
      vi.mocked(createFacultyAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<FacultyForm />)

      await inputName(user, 'fakultas')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat fakultas/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: undefined })
      })

      expect(
        screen.getByRole('button', { name: /buat fakultas/i }),
      ).not.toBeDisabled()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should shows error when submit with invalid name', async () => {
      vi.mocked(createFacultyAction).mockResolvedValue({
        errors: {
          name: 'Wajib diisi',
        },
      })

      const { user } = render(<FacultyForm />)

      await clickSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
    })

    it('should shows error toast when createFacultyAction is failed', async () => {
      vi.mocked(createFacultyAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<FacultyForm />)

      await inputName(user, 'fakultas')
      await clickSubmit(user)

      const regionEL = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEL).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEL).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should shows success toast when createFacultyAction is success', async () => {
      vi.mocked(createFacultyAction).mockResolvedValue({
        data: {
          id: 'id',
          name: 'Fakultas baru',
        },
      })

      const { user } = render(<FacultyForm />)

      await inputName(user, 'fakultas')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Fakultas baru berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows input name', async () => {
      const { user } = render(<FacultyForm />)

      const nameInputEl = await inputName(user, 'fakultas teknik')

      expect(nameInputEl).toHaveValue('fakultas teknik')
    })

    it('should call createFacultyAction with correct data', async () => {
      const { user } = render(<FacultyForm />)

      await inputName(user, 'fakultas teknik')
      await clickSubmit(user)

      const expectedArgs: CreateFacultyRequest = {
        name: 'fakultas teknik',
      }
      expect(createFacultyAction).toHaveBeenCalledExactlyOnceWith(expectedArgs)
    })
  })

  describe('Update mode', () => {
    const initialData: Faculty = {
      id: 'faculty-1',
      name: 'Fakultas Teknik',
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(
        screen.getByRole('button', { name: /perbarui fakultas/i }),
      )
    }

    it('should prefill name field and show update button', () => {
      render(<FacultyForm initialData={initialData} />)

      expect(screen.getByLabelText(/nama fakultas/i)).toHaveValue(
        initialData.name,
      )
      expect(
        screen.getByRole('button', { name: /perbarui fakultas/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when update is pending', async () => {
      let resolveAction!: (
        v: ActionState<UpdateFacultyRequest, Faculty>,
      ) => void
      vi.mocked(updateFacultyAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<FacultyForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui fakultas/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      expect(
        screen.getByRole('button', { name: /perbarui fakultas/i }),
      ).not.toBeDisabled()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation error when name is cleared and submitted', async () => {
      const { user } = render(<FacultyForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama fakultas/i)
      await user.clear(inputEl)
      await clickUpdateSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
    })

    it('should show error toast when updateFacultyAction fails', async () => {
      vi.mocked(updateFacultyAction).mockResolvedValue({
        error: {
          status: 404,
          title: 'Not found',
          detail: 'Resource not found',
        },
      })

      const { user } = render(<FacultyForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Not found')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Resource not found')).toBeVisible(),
      )
    })

    it('should show success toast when updateFacultyAction succeeds', async () => {
      vi.mocked(updateFacultyAction).mockResolvedValue({
        data: {
          id: initialData.id,
          name: 'Fakultas Sains',
        },
      })

      const { user } = render(<FacultyForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama fakultas/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Fakultas Sains')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Fakultas Sains berhasil diperbarui'),
        ).toBeVisible(),
      )
    })

    it('should call updateFacultyAction with id and updated data', async () => {
      vi.mocked(updateFacultyAction).mockResolvedValue({
        data: {
          id: initialData.id,
          name: 'Fakultas Sains',
        },
      })

      const { user } = render(<FacultyForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama fakultas/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Fakultas Sains')
      await clickUpdateSubmit(user)

      expect(updateFacultyAction).toHaveBeenCalledExactlyOnceWith(
        initialData.id,
        {
          name: 'Fakultas Sains',
        },
      )
    })
  })
})

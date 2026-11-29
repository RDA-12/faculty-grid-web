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
  createTitleAction,
  updateTitleAction,
} from '@/lib/titles/titles.action'
import type { ActionState } from '@/lib/common/types'
import { Title, TitleScope } from '@/lib/titles/titles.types'
import TitleForm from './title-form'
import type {
  CreateTitleRequest,
  UpdateTitleRequest,
} from '@/lib/titles/titles.schema'

vi.mock('@/lib/titles/titles.action', () => ({
  createTitleAction: vi.fn(),
  updateTitleAction: vi.fn(),
}))

describe('TitleForm', () => {
  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat jabatan/i }))
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama jabatan/i)
    await user.type(inputEl, name)
    return inputEl
  }

  async function selectScope(user: UserEvent, scopeName: string) {
    const triggerEl = screen.getByRole('combobox')
    await user.click(triggerEl)
    await user.click(screen.getByRole('option', { name: scopeName }))
  }

  describe('Render', () => {
    it('should show scope selector', () => {
      render(<TitleForm />)

      expect(screen.getByText('Pilih lingkup jabatan')).toBeVisible()
    })

    it('should show name field', () => {
      render(<TitleForm />)

      expect(screen.getByLabelText(/nama jabatan/i)).toBeVisible()
      expect(screen.getByPlaceholderText(/dekan/i)).toBeVisible()
    })

    it('should show save button', () => {
      render(<TitleForm />)

      expect(
        screen.getByRole('button', { name: /buat jabatan/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, Title>) => void
      vi.mocked(createTitleAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<TitleForm />)

      await selectScope(user, 'Fakultas')
      await inputName(user, 'Dekan')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat jabatan/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'id',
            name: 'Dekan',
            scope: TitleScope.faculty,
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat jabatan/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show error when submit with invalid form', async () => {
      vi.mocked(createTitleAction).mockResolvedValue({
        errors: {
          name: 'Wajib diisi',
          scope: 'Wajib diisi',
        },
      })

      const { user } = render(<TitleForm />)

      await clickSubmit(user)

      const errorMessages = screen.getAllByText('Wajib diisi')
      expect(errorMessages.length).toBeGreaterThan(0)
    })

    it('should show error toast when createTitleAction is failed', async () => {
      vi.mocked(createTitleAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<TitleForm />)

      await selectScope(user, 'Fakultas')
      await inputName(user, 'Dekan')
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should show success toast when createTitleAction is success', async () => {
      vi.mocked(createTitleAction).mockResolvedValue({
        data: {
          id: 'id',
          name: 'Dekan',
          scope: TitleScope.faculty,
        },
      })

      const { user } = render(<TitleForm />)

      await selectScope(user, 'Fakultas')
      await inputName(user, 'Dekan')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Dekan berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows inputting name', async () => {
      const { user } = render(<TitleForm />)

      const nameInputEl = await inputName(user, 'Ketua Program Studi')

      expect(nameInputEl).toHaveValue('Ketua Program Studi')
    })

    it('allows selecting title scope', async () => {
      const { user } = render(<TitleForm />)

      await selectScope(user, 'Program Studi')

      const values = screen.getAllByText('Program Studi')
      expect(values.length).toBeGreaterThan(0)
    })

    it('should call createTitleAction with correct data', async () => {
      const { user } = render(<TitleForm />)

      await selectScope(user, 'Fakultas')
      await inputName(user, 'Dekan')
      await clickSubmit(user)

      const expectedArgs: CreateTitleRequest = {
        name: 'Dekan',
        scope: TitleScope.faculty,
      }
      expect(createTitleAction).toHaveBeenCalledExactlyOnceWith(expectedArgs)
    })
  })

  describe('Update mode', () => {
    const initialData: Title = {
      id: 'title-1',
      name: 'Dekan',
      scope: TitleScope.faculty,
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(
        screen.getByRole('button', { name: /perbarui jabatan/i }),
      )
    }

    it('should prefill scope and name fields', () => {
      render(<TitleForm initialData={initialData} />)

      expect(screen.getAllByText('Fakultas').length).toBeGreaterThan(0)
      expect(screen.getByLabelText(/nama jabatan/i)).toHaveValue(
        initialData.name,
      )
      expect(
        screen.getByRole('button', { name: /perbarui jabatan/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when update is pending', async () => {
      let resolveAction!: (v: ActionState<UpdateTitleRequest, Title>) => void
      vi.mocked(updateTitleAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<TitleForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui jabatan/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /perbarui jabatan/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation error when name is cleared and submitted', async () => {
      const { user } = render(<TitleForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama jabatan/i)
      await user.clear(inputEl)
      await clickUpdateSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
    })

    it('should send unchanged scope along with updated name on PUT', async () => {
      vi.mocked(updateTitleAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          name: 'Wakil Dekan',
        },
      })

      const { user } = render(<TitleForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama jabatan/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Wakil Dekan')
      await clickUpdateSubmit(user)

      expect(updateTitleAction).toHaveBeenCalledExactlyOnceWith(
        initialData.id,
        {
          name: 'Wakil Dekan',
          scope: initialData.scope,
        },
      )
    })

    it('should show error and success toasts on update', async () => {
      vi.mocked(updateTitleAction)
        .mockResolvedValueOnce({
          error: {
            status: 404,
            title: 'Not found',
            detail: 'Resource not found',
          },
        })
        .mockResolvedValueOnce({
          data: {
            ...initialData,
            name: 'Wakil Dekan',
          },
        })

      const { user } = render(<TitleForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Not found')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Resource not found')).toBeVisible()

      const inputEl = screen.getByLabelText(/nama jabatan/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Wakil Dekan')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(regionEl).getByText('Wakil Dekan berhasil diperbarui'),
        ).toBeVisible(),
      )
    })
  })
})

import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import { createCohortAction } from '@/lib/cohorts/cohorts.action'
import type { ActionState } from '@/lib/common/types'
import { CohortStatus, type Cohort } from '@/lib/cohorts/cohort.types'
import type { CreateCohortRequest } from '@/lib/cohorts/cohorts.schema'
import CohortForm from './cohort-form'

vi.mock('@/lib/cohorts/cohorts.action', () => ({
  createCohortAction: vi.fn(),
}))

describe('CohortForm', () => {
  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat angkatan/i }))
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama angkatan/i)
    await user.type(inputEl, name)
    return inputEl
  }

  async function inputEntryYear(user: UserEvent, entryYear: string) {
    const inputEl = screen.getByLabelText(/tahun masuk/i)
    await user.type(inputEl, entryYear)
    return inputEl
  }

  async function selectStatus(user: UserEvent, label: 'Aktif' | 'Lulus') {
    await user.click(screen.getByLabelText(/status/i))
    await user.click(screen.getByRole('option', { name: label }))
  }

  describe('Render', () => {
    it('should show form fields and submit button', () => {
      render(<CohortForm />)

      expect(screen.getByLabelText(/nama angkatan/i)).toBeVisible()
      expect(screen.getByPlaceholderText(/angkatan 2026/i)).toBeVisible()
      expect(screen.getByLabelText(/tahun masuk/i)).toBeVisible()
      expect(screen.getByPlaceholderText('2026')).toBeVisible()
      expect(screen.getByLabelText(/status/i)).toBeVisible()
      expect(
        screen.getByRole('button', { name: /buat angkatan/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<CreateCohortRequest, Cohort>) => void
      vi.mocked(createCohortAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<CohortForm />)

      await inputName(user, 'Angkatan 2026')
      await inputEntryYear(user, '2026')
      await selectStatus(user, 'Aktif')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat angkatan/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: undefined })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat angkatan/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation errors when submitted empty', async () => {
      const { user } = render(<CohortForm />)

      await clickSubmit(user)

      const errors = await screen.findAllByText('Wajib diisi')
      expect(errors).toHaveLength(3)
      expect(createCohortAction).not.toHaveBeenCalled()
    })

    it('should show validation error when entryYear is below 1900', async () => {
      const { user } = render(<CohortForm />)

      await inputName(user, 'Angkatan 1899')
      await inputEntryYear(user, '1899')
      await selectStatus(user, 'Aktif')
      await clickSubmit(user)

      expect(await screen.findByText('Minimal 1900')).toBeVisible()
      expect(createCohortAction).not.toHaveBeenCalled()
    })

    it('should show validation error when entryYear is above 2100', async () => {
      const { user } = render(<CohortForm />)

      await inputName(user, 'Angkatan 2101')
      await inputEntryYear(user, '2101')
      await selectStatus(user, 'Aktif')
      await clickSubmit(user)

      expect(await screen.findByText('Maksimal 2100')).toBeVisible()
      expect(createCohortAction).not.toHaveBeenCalled()
    })

    it('should show validation error when entryYear is not an integer', async () => {
      const { user } = render(<CohortForm />)

      await inputName(user, 'Angkatan 2026')
      await inputEntryYear(user, '2026.5')
      await selectStatus(user, 'Aktif')
      await clickSubmit(user)

      expect(
        await screen.findByText('Harus berupa bilangan bulat'),
      ).toBeVisible()
      expect(createCohortAction).not.toHaveBeenCalled()
    })

    it('should show error toast when createCohortAction fails', async () => {
      vi.mocked(createCohortAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<CohortForm />)

      await inputName(user, 'Angkatan 2026')
      await inputEntryYear(user, '2026')
      await selectStatus(user, 'Aktif')
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should show success toast when createCohortAction succeeds', async () => {
      vi.mocked(createCohortAction).mockResolvedValue({
        data: {
          id: 'cohort-1',
          name: 'Angkatan 2026',
          entryYear: 2026,
          status: CohortStatus.active,
        },
      })

      const { user } = render(<CohortForm />)

      await inputName(user, 'Angkatan 2026')
      await inputEntryYear(user, '2026')
      await selectStatus(user, 'Aktif')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Angkatan 2026 berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows input fields and calls createCohortAction with correct data', async () => {
      vi.mocked(createCohortAction).mockResolvedValueOnce({
        data: {
          id: 'cohort-1',
          name: 'Angkatan 2022',
          entryYear: 2022,
          status: CohortStatus.graduated,
        },
      })

      const { user } = render(<CohortForm />)

      const nameInputEl = await inputName(user, 'Angkatan 2022')
      const entryYearInputEl = await inputEntryYear(user, '2022')
      await selectStatus(user, 'Lulus')

      expect(nameInputEl).toHaveValue('Angkatan 2022')
      expect(entryYearInputEl).toHaveValue(2022)

      await clickSubmit(user)

      const expectedArgs: CreateCohortRequest = {
        name: 'Angkatan 2022',
        entryYear: 2022,
        status: CohortStatus.graduated,
      }
      await waitFor(() =>
        expect(createCohortAction).toHaveBeenCalledExactlyOnceWith(
          expectedArgs,
        ),
      )
    })
  })
})

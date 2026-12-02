import { describe, expect, it, vi } from 'vitest'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import AcademicYearForm from './academic-year-form'
import {
  createAcademicYearAction,
  updateAcademicYearAction,
} from '@/lib/academic-years/academic-years.action'
import { createTermAction } from '@/lib/terms/terms.action'
import type { ActionState } from '@/lib/common/types'
import {
  AcademicYearStatus,
  type AcademicYear,
} from '@/lib/academic-years/academic-year.types'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import type {
  CreateAcademicYearRequest,
  UpdateAcademicYearRequest,
} from '@/lib/academic-years/academic-years.schema'
import type { CreateTermRequest } from '@/lib/terms/terms.schema'

vi.mock('@/lib/academic-years/academic-years.action', () => ({
  createAcademicYearAction: vi.fn(),
  updateAcademicYearAction: vi.fn(),
}))

vi.mock('@/lib/terms/terms.action', () => ({
  createTermAction: vi.fn(),
}))

describe('AcademicYearForm', () => {
  async function clickSubmit(user: UserEvent) {
    await user.click(
      screen.getByRole('button', { name: /buat tahun akademik/i }),
    )
  }

  async function fillAcademicYearFields(
    user: UserEvent,
    options?: {
      name?: string
      startDate?: string
      endDate?: string
      statusLabel?: string
    },
  ) {
    await user.type(
      screen.getByLabelText(/nama tahun akademik/i),
      options?.name ?? '2026/2027',
    )
    fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
      target: { value: options?.startDate ?? '2026-08-01' },
    })
    fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
      target: { value: options?.endDate ?? '2027-07-31' },
    })
    if (options?.statusLabel) {
      await user.click(screen.getByRole('combobox', { name: /status/i }))
      await user.click(
        screen.getByRole('option', { name: options.statusLabel }),
      )
    }
  }

  describe('Render', () => {
    it('should show all academic year fields with default planned status and empty terms message', () => {
      render(<AcademicYearForm />)

      expect(screen.getByLabelText(/nama tahun akademik/i)).toBeVisible()
      expect(screen.getByPlaceholderText('2026/2027')).toBeVisible()
      expect(screen.getByLabelText('Tanggal Mulai')).toBeVisible()
      expect(screen.getByLabelText('Tanggal Selesai')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: /status/i }),
      ).toHaveTextContent('Direncanakan')
      expect(screen.getByText('Semester (Opsional)')).toBeVisible()
      expect(screen.getByText('Belum ada semester ditambahkan.')).toBeVisible()
      expect(
        screen.getByRole('button', { name: /tambah semester/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('button', { name: /buat tahun akademik/i }),
      ).toBeVisible()
    })

    it('should disable submit button and show spinner when pending', async () => {
      let resolveAction!: (
        v: ActionState<CreateAcademicYearRequest, AcademicYear>,
      ) => void
      vi.mocked(createAcademicYearAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<AcademicYearForm />)

      await fillAcademicYearFields(user)
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat tahun akademik/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'ay-1',
            name: '2026/2027',
            startDate: '2026-08-01',
            endDate: '2027-07-31',
            status: AcademicYearStatus.planned,
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat tahun akademik/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
  })

  describe('Interactions', () => {
    it('should allow adding and removing term rows in a table', async () => {
      const { user } = render(<AcademicYearForm />)

      await user.click(screen.getByRole('button', { name: /tambah semester/i }))

      expect(screen.getByRole('table')).toBeVisible()
      expect(screen.getByLabelText('Nama semester 1')).toBeVisible()
      expect(screen.getByLabelText('Tanggal mulai semester 1')).toBeVisible()
      expect(screen.getByLabelText('Tanggal selesai semester 1')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Status semester 1' }),
      ).toHaveTextContent('Direncanakan')

      await user.click(screen.getByRole('button', { name: /tambah semester/i }))
      expect(screen.getByLabelText('Nama semester 2')).toBeVisible()

      await user.click(screen.getByRole('button', { name: 'Hapus semester 1' }))
      expect(screen.queryByLabelText('Nama semester 2')).not.toBeInTheDocument()
      expect(screen.getByLabelText('Nama semester 1')).toBeVisible()

      await user.click(screen.getByRole('button', { name: 'Hapus semester 1' }))
      expect(screen.queryByRole('table')).not.toBeInTheDocument()
      expect(screen.getByText('Belum ada semester ditambahkan.')).toBeVisible()
    })

    it('should show validation errors when submitting empty form', async () => {
      const { user } = render(<AcademicYearForm />)

      await clickSubmit(user)

      const errorMessages = screen.getAllByText('Wajib diisi')
      expect(errorMessages.length).toBeGreaterThanOrEqual(3)
      expect(createAcademicYearAction).not.toHaveBeenCalled()
      expect(createTermAction).not.toHaveBeenCalled()
    })

    it('should show error when endDate is not after startDate for academic year and terms', async () => {
      const { user } = render(<AcademicYearForm />)

      await fillAcademicYearFields(user, {
        startDate: '2027-07-31',
        endDate: '2026-08-01',
      })
      await user.click(screen.getByRole('button', { name: /tambah semester/i }))
      await user.type(
        screen.getByLabelText('Nama semester 1'),
        'Semester Ganjil',
      )
      fireEvent.change(screen.getByLabelText('Tanggal mulai semester 1'), {
        target: { value: '2026-12-31' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal selesai semester 1'), {
        target: { value: '2026-08-01' },
      })

      await clickSubmit(user)

      expect(
        screen.getAllByText('Tanggal selesai harus setelah tanggal mulai'),
      ).toHaveLength(2)
      expect(createAcademicYearAction).not.toHaveBeenCalled()
      expect(createTermAction).not.toHaveBeenCalled()
    })

    it('should submit valid academic year without terms using default planned status', async () => {
      const createdYear: AcademicYear = {
        id: 'ay-1',
        name: '2026/2027',
        startDate: '2026-08-01',
        endDate: '2027-07-31',
        status: AcademicYearStatus.planned,
      }
      vi.mocked(createAcademicYearAction).mockResolvedValueOnce({
        data: createdYear,
      })

      const { user } = render(<AcademicYearForm />)

      await fillAcademicYearFields(user)
      await clickSubmit(user)

      await waitFor(() =>
        expect(createAcademicYearAction).toHaveBeenCalledExactlyOnceWith({
          name: '2026/2027',
          startDate: '2026-08-01',
          endDate: '2027-07-31',
          status: AcademicYearStatus.planned,
        }),
      )
      expect(createTermAction).not.toHaveBeenCalled()
    })

    it('should submit valid academic year with terms and changed status', async () => {
      const createdYear: AcademicYear = {
        id: 'ay-1',
        name: '2026/2027',
        startDate: '2026-08-01',
        endDate: '2027-07-31',
        status: AcademicYearStatus.active,
      }
      const createdTerm: Term = {
        id: 'term-1',
        academicYearId: 'ay-1',
        name: 'Semester Ganjil',
        startDate: '2026-08-01',
        endDate: '2026-12-31',
        status: TermStatus.active,
      }
      vi.mocked(createAcademicYearAction).mockResolvedValueOnce({
        data: createdYear,
      })
      vi.mocked(createTermAction).mockResolvedValueOnce({
        data: createdTerm,
      })

      const { user } = render(<AcademicYearForm />)

      await fillAcademicYearFields(user, { statusLabel: 'Aktif' })
      await user.click(screen.getByRole('button', { name: /tambah semester/i }))
      await user.type(
        screen.getByLabelText('Nama semester 1'),
        'Semester Ganjil',
      )
      fireEvent.change(screen.getByLabelText('Tanggal mulai semester 1'), {
        target: { value: '2026-08-01' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal selesai semester 1'), {
        target: { value: '2026-12-31' },
      })
      await user.click(
        screen.getByRole('combobox', { name: 'Status semester 1' }),
      )
      await user.click(screen.getByRole('option', { name: 'Aktif' }))

      await clickSubmit(user)

      await waitFor(() =>
        expect(createAcademicYearAction).toHaveBeenCalledExactlyOnceWith({
          name: '2026/2027',
          startDate: '2026-08-01',
          endDate: '2027-07-31',
          status: AcademicYearStatus.active,
        }),
      )
      await waitFor(() =>
        expect(createTermAction).toHaveBeenCalledExactlyOnceWith({
          academicYearId: 'ay-1',
          name: 'Semester Ganjil',
          startDate: '2026-08-01',
          endDate: '2026-12-31',
          status: TermStatus.active,
        }),
      )
    })
  })

  describe('Side Effects', () => {
    it('should show success toast when createAcademicYearAction succeeds', async () => {
      const createdYear: AcademicYear = {
        id: 'ay-1',
        name: '2026/2027',
        startDate: '2026-08-01',
        endDate: '2027-07-31',
        status: AcademicYearStatus.planned,
      }
      vi.mocked(createAcademicYearAction).mockResolvedValueOnce({
        data: createdYear,
      })

      const { user } = render(<AcademicYearForm />)

      await fillAcademicYearFields(user)
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText('2026/2027 berhasil dibuat'),
        ).toBeVisible(),
      )
    })

    it('should show 409 error toast when createAcademicYearAction returns conflict', async () => {
      vi.mocked(createAcademicYearAction).mockResolvedValueOnce({
        error: {
          status: 409,
          title: 'Tahun akademik aktif sudah ada',
          detail:
            'Tidak dapat mengaktifkan lebih dari satu tahun akademik secara bersamaan',
        },
      })

      const { user } = render(<AcademicYearForm />)

      await fillAcademicYearFields(user, { statusLabel: 'Aktif' })
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText('Tahun akademik aktif sudah ada'),
        ).toBeVisible(),
      )
      expect(
        within(regionEl).getByText(
          'Tidak dapat mengaktifkan lebih dari satu tahun akademik secara bersamaan',
        ),
      ).toBeVisible()
      expect(createTermAction).not.toHaveBeenCalled()
    })

    it('should show success toast for academic year and error toast for failed term on partial failure', async () => {
      const createdYear: AcademicYear = {
        id: 'ay-1',
        name: '2026/2027',
        startDate: '2026-08-01',
        endDate: '2027-07-31',
        status: AcademicYearStatus.planned,
      }
      const failedTermRes: ActionState<CreateTermRequest, Term> = {
        error: {
          status: 409,
          title: 'Semester aktif sudah ada',
          detail:
            'Tidak dapat mengaktifkan lebih dari satu semester secara bersamaan',
        },
      }
      vi.mocked(createAcademicYearAction).mockResolvedValueOnce({
        data: createdYear,
      })
      vi.mocked(createTermAction).mockResolvedValueOnce(failedTermRes)

      const { user } = render(<AcademicYearForm />)

      await fillAcademicYearFields(user)
      await user.click(screen.getByRole('button', { name: /tambah semester/i }))
      await user.type(
        screen.getByLabelText('Nama semester 1'),
        'Semester Ganjil',
      )
      fireEvent.change(screen.getByLabelText('Tanggal mulai semester 1'), {
        target: { value: '2026-08-01' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal selesai semester 1'), {
        target: { value: '2026-12-31' },
      })

      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText('2026/2027 berhasil dibuat'),
        ).toBeInTheDocument(),
      )
      expect(
        within(regionEl).getByText('Semester aktif sudah ada'),
      ).toBeVisible()
      expect(
        within(regionEl).getByText(
          'Semester Ganjil: Tidak dapat mengaktifkan lebih dari satu semester secara bersamaan',
        ),
      ).toBeVisible()
    })
  })

  describe('Update Mode', () => {
    const initialAcademicYear: AcademicYear = {
      id: 'ay-1',
      name: '2026/2027',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      status: AcademicYearStatus.planned,
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(
        screen.getByRole('button', { name: /perbarui tahun akademik/i }),
      )
    }

    describe('Render', () => {
      it('should prefill academic year fields, hide semester section, and show update button', () => {
        render(<AcademicYearForm initialData={initialAcademicYear} />)

        expect(screen.getByLabelText(/nama tahun akademik/i)).toHaveValue(
          '2026/2027',
        )
        expect(screen.getByLabelText('Tanggal Mulai')).toHaveValue('2026-08-01')
        expect(screen.getByLabelText('Tanggal Selesai')).toHaveValue(
          '2027-07-31',
        )
        expect(
          screen.getByRole('combobox', { name: /status/i }),
        ).toHaveTextContent('Direncanakan')
        expect(
          screen.queryByText('Semester (Opsional)'),
        ).not.toBeInTheDocument()
        expect(
          screen.queryByRole('button', { name: /tambah semester/i }),
        ).not.toBeInTheDocument()
        expect(
          screen.queryByText('Belum ada semester ditambahkan.'),
        ).not.toBeInTheDocument()
        expect(
          screen.getByRole('button', { name: /perbarui tahun akademik/i }),
        ).toBeVisible()
      })

      it('should disable submit button and show spinner when update is pending', async () => {
        let resolveAction!: (
          v: ActionState<UpdateAcademicYearRequest, AcademicYear>,
        ) => void
        vi.mocked(updateAcademicYearAction).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolveAction = r
            }),
        )

        const { user } = render(
          <AcademicYearForm initialData={initialAcademicYear} />,
        )

        await clickUpdateSubmit(user)

        expect(
          screen.getByRole('button', { name: /perbarui tahun akademik/i }),
        ).toBeDisabled()
        expect(screen.getByRole('status')).toBeVisible()

        await act(async () => {
          resolveAction({
            data: initialAcademicYear,
          })
        })

        await waitFor(() =>
          expect(
            screen.getByRole('button', { name: /perbarui tahun akademik/i }),
          ).not.toBeDisabled(),
        )
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
      })
    })

    describe('Interactions', () => {
      it('should show validation errors when clearing required fields or setting invalid date order', async () => {
        const { user } = render(
          <AcademicYearForm initialData={initialAcademicYear} />,
        )

        await user.clear(screen.getByLabelText(/nama tahun akademik/i))
        fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
          target: { value: '2027-07-31' },
        })
        fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
          target: { value: '2026-08-01' },
        })

        await clickUpdateSubmit(user)

        expect(screen.getByText('Wajib diisi')).toBeVisible()
        expect(
          screen.getByText('Tanggal selesai harus setelah tanggal mulai'),
        ).toBeVisible()
        expect(updateAcademicYearAction).not.toHaveBeenCalled()
      })

      it('should submit updated values to updateAcademicYearAction without calling create actions', async () => {
        const updatedYear: AcademicYear = {
          id: 'ay-1',
          name: '2026/2027 Revisi',
          startDate: '2026-09-01',
          endDate: '2027-08-31',
          status: AcademicYearStatus.active,
        }
        vi.mocked(updateAcademicYearAction).mockResolvedValueOnce({
          data: updatedYear,
        })

        const { user } = render(
          <AcademicYearForm initialData={initialAcademicYear} />,
        )

        const nameInput = screen.getByLabelText(/nama tahun akademik/i)
        await user.clear(nameInput)
        await user.type(nameInput, '2026/2027 Revisi')
        fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
          target: { value: '2026-09-01' },
        })
        fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
          target: { value: '2027-08-31' },
        })
        await user.click(screen.getByRole('combobox', { name: /status/i }))
        await user.click(screen.getByRole('option', { name: 'Aktif' }))

        await clickUpdateSubmit(user)

        await waitFor(() =>
          expect(updateAcademicYearAction).toHaveBeenCalledExactlyOnceWith(
            'ay-1',
            {
              name: '2026/2027 Revisi',
              startDate: '2026-09-01',
              endDate: '2027-08-31',
              status: AcademicYearStatus.active,
            },
          ),
        )
        expect(createAcademicYearAction).not.toHaveBeenCalled()
        expect(createTermAction).not.toHaveBeenCalled()
      })
    })

    describe('Side Effects', () => {
      it('should show success toast when updateAcademicYearAction succeeds', async () => {
        const updatedYear: AcademicYear = {
          ...initialAcademicYear,
          name: '2026/2027 Revisi',
          status: AcademicYearStatus.active,
        }
        vi.mocked(updateAcademicYearAction).mockResolvedValueOnce({
          data: updatedYear,
        })

        const { user } = render(
          <AcademicYearForm initialData={initialAcademicYear} />,
        )

        const nameInput = screen.getByLabelText(/nama tahun akademik/i)
        await user.clear(nameInput)
        await user.type(nameInput, '2026/2027 Revisi')
        await clickUpdateSubmit(user)

        const regionEl = screen.getByRole('region', { name: /notifications/i })
        await waitFor(() =>
          expect(
            within(regionEl).getByText('2026/2027 Revisi berhasil diperbarui'),
          ).toBeVisible(),
        )
      })

      it('should show error toast when updateAcademicYearAction returns conflict', async () => {
        vi.mocked(updateAcademicYearAction).mockResolvedValueOnce({
          error: {
            status: 409,
            title: 'Tahun akademik aktif sudah ada',
            detail:
              'Tidak dapat mengaktifkan lebih dari satu tahun akademik secara bersamaan',
          },
        })

        const { user } = render(
          <AcademicYearForm initialData={initialAcademicYear} />,
        )

        await user.click(screen.getByRole('combobox', { name: /status/i }))
        await user.click(screen.getByRole('option', { name: 'Aktif' }))
        await clickUpdateSubmit(user)

        const regionEl = screen.getByRole('region', { name: /notifications/i })
        await waitFor(() =>
          expect(
            within(regionEl).getByText('Tahun akademik aktif sudah ada'),
          ).toBeVisible(),
        )
        expect(
          within(regionEl).getByText(
            'Tidak dapat mengaktifkan lebih dari satu tahun akademik secara bersamaan',
          ),
        ).toBeVisible()
      })
    })
  })
})

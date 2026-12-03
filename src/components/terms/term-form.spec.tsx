import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import TermForm from './term-form'
import { createTermAction, updateTermAction } from '@/lib/terms/terms.action'
import {
  useAcademicYear,
  useAcademicYears,
} from '@/lib/academic-years/academic-years.hook'
import {
  AcademicYearStatus,
  type AcademicYear,
} from '@/lib/academic-years/academic-year.types'
import type { ActionState } from '@/lib/common/types'
import { useQueryResultEffect } from '@/lib/common/use-query-result'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import type {
  CreateTermRequest,
  UpdateTermRequest,
} from '@/lib/terms/terms.schema'

vi.mock('@/lib/terms/terms.action', () => ({
  createTermAction: vi.fn(),
  updateTermAction: vi.fn(),
}))

vi.mock('@/lib/academic-years/academic-years.hook', () => ({
  useAcademicYears: vi.fn(),
  useAcademicYear: vi.fn(),
}))

describe('TermForm', () => {
  const initialAcademicYear: AcademicYear = {
    id: 'ay-1',
    name: '2026/2027',
    startDate: '2026-08-01',
    endDate: '2027-07-31',
    status: AcademicYearStatus.planned,
  }

  const activeAcademicYear: AcademicYear = {
    id: 'ay-2',
    name: '2025/2026',
    startDate: '2025-08-01',
    endDate: '2026-07-31',
    status: AcademicYearStatus.active,
  }

  const initialTerm: Term = {
    id: 'term-1',
    academicYearId: 'ay-1',
    name: 'Semester Ganjil',
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    status: TermStatus.planned,
  }

  beforeEach(() => {
    vi.mocked(useAcademicYears).mockReturnValue({
      academicYears: {
        data: [initialAcademicYear, activeAcademicYear],
        pagination: { page: 1, pageSize: 10, total: 2 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useAcademicYear).mockReturnValue({
      academicYear: initialAcademicYear,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /perbarui semester/i }))
  }

  async function clickCreateSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat semester/i }))
  }

  describe('Render', () => {
    it('should render empty enabled fields in create mode and ignore prefill loading/error', () => {
      vi.mocked(useAcademicYear).mockReturnValue({
        academicYear: initialAcademicYear,
        error: {
          status: 500,
          title: 'Gagal memuat tahun akademik',
          detail: 'Terjadi kesalahan',
        },
        isLoading: true,
        refresh: vi.fn(),
      })

      render(<TermForm />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih tahun akademik',
      })
      expect(comboboxEl).toBeVisible()
      expect(comboboxEl).toHaveValue('')
      expect(comboboxEl).not.toBeDisabled()
      expect(screen.getByLabelText(/nama semester/i)).toHaveValue('')
      expect(screen.getByLabelText('Tanggal Mulai')).toHaveValue('')
      expect(screen.getByLabelText('Tanggal Selesai')).toHaveValue('')
      expect(
        screen.getByRole('combobox', { name: /status/i }),
      ).toHaveTextContent('Direncanakan')
      const submitBtn = screen.getByRole('button', { name: /buat semester/i })
      expect(submitBtn).toBeVisible()
      expect(submitBtn).not.toBeDisabled()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should disable submit button and show spinner when creation is pending', async () => {
      let resolveAction!: (v: ActionState<CreateTermRequest, Term>) => void
      vi.mocked(createTermAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<TermForm />)

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      )
      await user.click(screen.getByRole('option', { name: '2026/2027' }))
      await user.type(
        screen.getByLabelText(/nama semester/i),
        'Semester Ganjil',
      )
      fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
        target: { value: '2026-08-01' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
        target: { value: '2026-12-31' },
      })

      await clickCreateSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat semester/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: initialTerm,
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat semester/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
    it('should prefill term fields and show disabled prefilled academic year combobox', () => {
      render(<TermForm initialData={initialTerm} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih tahun akademik',
      })
      expect(comboboxEl).toBeVisible()
      expect(comboboxEl).toHaveValue('2026/2027')
      expect(comboboxEl).toBeDisabled()
      expect(screen.getByLabelText(/nama semester/i)).toHaveValue(
        'Semester Ganjil',
      )
      expect(screen.getByLabelText('Tanggal Mulai')).toHaveValue('2026-08-01')
      expect(screen.getByLabelText('Tanggal Selesai')).toHaveValue('2026-12-31')
      expect(
        screen.getByRole('combobox', { name: /status/i }),
      ).toHaveTextContent('Direncanakan')
      expect(
        screen.getByRole('button', { name: /perbarui semester/i }),
      ).toBeVisible()
    })

    it('should disable combobox and submit button and show spinner while academic year is loading', () => {
      vi.mocked(useAcademicYear).mockReturnValue({
        academicYear: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })

      render(<TermForm initialData={initialTerm} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      ).toBeDisabled()
      expect(
        screen.getByRole('button', { name: /perbarui semester/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })

    it('should disable submit button and show spinner when update is pending', async () => {
      let resolveAction!: (v: ActionState<UpdateTermRequest, Term>) => void
      vi.mocked(updateTermAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<TermForm initialData={initialTerm} />)

      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui semester/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: initialTerm,
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /perbarui semester/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
  })

  describe('Interactions', () => {
    it('should show validation errors when submitting empty create form', async () => {
      const { user } = render(<TermForm />)

      await clickCreateSubmit(user)

      expect(screen.getAllByText('Wajib diisi')).toHaveLength(4)
      expect(createTermAction).not.toHaveBeenCalled()
    })

    it('should show date order validation error in create mode', async () => {
      const { user } = render(<TermForm />)

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      )
      await user.click(screen.getByRole('option', { name: '2026/2027' }))
      await user.type(
        screen.getByLabelText(/nama semester/i),
        'Semester Ganjil',
      )
      fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
        target: { value: '2026-12-31' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
        target: { value: '2026-08-01' },
      })

      await clickCreateSubmit(user)

      expect(
        screen.getByText('Tanggal selesai harus setelah tanggal mulai'),
      ).toBeVisible()
      expect(createTermAction).not.toHaveBeenCalled()
    })

    it('should submit create form values to createTermAction for any selected academic year', async () => {
      const createdTerm: Term = {
        id: 'term-2',
        academicYearId: 'ay-2',
        name: 'Semester Pendek',
        startDate: '2026-07-01',
        endDate: '2026-07-31',
        status: TermStatus.active,
      }
      vi.mocked(createTermAction).mockResolvedValueOnce({
        data: createdTerm,
      })

      const { user } = render(<TermForm />)

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      )
      await user.click(screen.getByRole('option', { name: '2025/2026' }))
      await user.type(
        screen.getByLabelText(/nama semester/i),
        'Semester Pendek',
      )
      fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
        target: { value: '2026-07-01' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
        target: { value: '2026-07-31' },
      })
      await user.click(screen.getByRole('combobox', { name: /status/i }))
      await user.click(screen.getByRole('option', { name: 'Aktif' }))

      await clickCreateSubmit(user)

      await waitFor(() =>
        expect(createTermAction).toHaveBeenCalledExactlyOnceWith({
          academicYearId: 'ay-2',
          name: 'Semester Pendek',
          startDate: '2026-07-01',
          endDate: '2026-07-31',
          status: TermStatus.active,
        }),
      )
    })
    it('should show validation errors when clearing required fields or setting invalid date order', async () => {
      const { user } = render(<TermForm initialData={initialTerm} />)

      await user.clear(screen.getByLabelText(/nama semester/i))
      fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
        target: { value: '2026-12-31' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
        target: { value: '2026-08-01' },
      })

      await clickSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
      expect(
        screen.getByText('Tanggal selesai harus setelah tanggal mulai'),
      ).toBeVisible()
      expect(updateTermAction).not.toHaveBeenCalled()
    })

    it('should submit updated values to updateTermAction preserving academicYearId', async () => {
      const updatedTerm: Term = {
        ...initialTerm,
        name: 'Semester Ganjil Revisi',
        startDate: '2026-08-15',
        endDate: '2027-01-15',
        status: TermStatus.active,
      }
      vi.mocked(updateTermAction).mockResolvedValueOnce({
        data: updatedTerm,
      })

      const { user } = render(<TermForm initialData={initialTerm} />)

      const nameInput = screen.getByLabelText(/nama semester/i)
      await user.clear(nameInput)
      await user.type(nameInput, 'Semester Ganjil Revisi')
      fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
        target: { value: '2026-08-15' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
        target: { value: '2027-01-15' },
      })
      await user.click(screen.getByRole('combobox', { name: /status/i }))
      await user.click(screen.getByRole('option', { name: 'Aktif' }))

      await clickSubmit(user)

      await waitFor(() =>
        expect(updateTermAction).toHaveBeenCalledExactlyOnceWith('term-1', {
          academicYearId: 'ay-1',
          name: 'Semester Ganjil Revisi',
          startDate: '2026-08-15',
          endDate: '2027-01-15',
          status: TermStatus.active,
        }),
      )
    })

    it('should call refresh when clicking retry on prefill error toast', async () => {
      const refreshMock = vi.fn()
      const academicYearErrorResult: ActionState<null, AcademicYear> = {
        error: {
          status: 500,
          title: 'Gagal memuat tahun akademik',
          detail: 'Terjadi kesalahan saat mengambil data tahun akademik',
        },
      }
      vi.mocked(useAcademicYear).mockImplementation((_id, options) => {
        useQueryResultEffect(
          academicYearErrorResult,
          false,
          refreshMock,
          options?.onResult,
        )
        return {
          academicYear: null,
          error: academicYearErrorResult.error!,
          isLoading: false,
          refresh: refreshMock,
        }
      })

      render(<TermForm initialData={initialTerm} />)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      const retryButton = await within(regionEl).findByRole('button', {
        name: /coba lagi/i,
      })
      fireEvent.click(retryButton)

      expect(refreshMock).toHaveBeenCalledOnce()
    })
  })

  describe('Side Effects', () => {
    it('should show success toast when createTermAction succeeds', async () => {
      vi.mocked(createTermAction).mockResolvedValueOnce({
        data: initialTerm,
      })

      const { user } = render(<TermForm />)

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      )
      await user.click(screen.getByRole('option', { name: '2026/2027' }))
      await user.type(
        screen.getByLabelText(/nama semester/i),
        'Semester Ganjil',
      )
      fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
        target: { value: '2026-08-01' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
        target: { value: '2026-12-31' },
      })
      await clickCreateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText('Semester Ganjil berhasil dibuat'),
        ).toBeVisible(),
      )
    })

    it('should show error toast when createTermAction returns conflict', async () => {
      vi.mocked(createTermAction).mockResolvedValueOnce({
        error: {
          status: 409,
          title: 'Semester aktif sudah ada',
          detail:
            'Tidak dapat mengaktifkan lebih dari satu semester secara bersamaan',
        },
      })

      const { user } = render(<TermForm />)

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      )
      await user.click(screen.getByRole('option', { name: '2026/2027' }))
      await user.type(
        screen.getByLabelText(/nama semester/i),
        'Semester Ganjil',
      )
      fireEvent.change(screen.getByLabelText('Tanggal Mulai'), {
        target: { value: '2026-08-01' },
      })
      fireEvent.change(screen.getByLabelText('Tanggal Selesai'), {
        target: { value: '2026-12-31' },
      })
      await clickCreateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText('Semester aktif sudah ada'),
        ).toBeVisible(),
      )
      expect(
        within(regionEl).getByText(
          'Tidak dapat mengaktifkan lebih dari satu semester secara bersamaan',
        ),
      ).toBeVisible()
    })
    it('should show success toast when updateTermAction succeeds', async () => {
      const updatedTerm: Term = {
        ...initialTerm,
        name: 'Semester Ganjil Revisi',
      }
      vi.mocked(updateTermAction).mockResolvedValueOnce({
        data: updatedTerm,
      })

      const { user } = render(<TermForm initialData={initialTerm} />)

      const nameInput = screen.getByLabelText(/nama semester/i)
      await user.clear(nameInput)
      await user.type(nameInput, 'Semester Ganjil Revisi')
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText(
            'Semester Ganjil Revisi berhasil diperbarui',
          ),
        ).toBeVisible(),
      )
    })

    it('should show error toast when updateTermAction returns conflict', async () => {
      vi.mocked(updateTermAction).mockResolvedValueOnce({
        error: {
          status: 409,
          title: 'Semester tidak dapat diperbarui',
          detail: 'Hanya semester berstatus direncanakan yang dapat diperbarui',
        },
      })

      const { user } = render(<TermForm initialData={initialTerm} />)

      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText('Semester tidak dapat diperbarui'),
        ).toBeVisible(),
      )
      expect(
        within(regionEl).getByText(
          'Hanya semester berstatus direncanakan yang dapat diperbarui',
        ),
      ).toBeVisible()
    })

    it('should show prefill error toast and block submit when academic year fails to load', async () => {
      const refreshMock = vi.fn()
      const academicYearErrorResult: ActionState<null, AcademicYear> = {
        error: {
          status: 500,
          title: 'Gagal memuat tahun akademik',
          detail: 'Terjadi kesalahan saat mengambil data tahun akademik',
        },
      }
      vi.mocked(useAcademicYear).mockImplementation((_id, options) => {
        useQueryResultEffect(
          academicYearErrorResult,
          false,
          refreshMock,
          options?.onResult,
        )
        return {
          academicYear: null,
          error: academicYearErrorResult.error!,
          isLoading: false,
          refresh: refreshMock,
        }
      })

      render(<TermForm initialData={initialTerm} />)

      expect(
        screen.getByRole('button', { name: /perbarui semester/i }),
      ).toBeDisabled()

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText('Gagal memuat tahun akademik'),
        ).toBeVisible(),
      )
      expect(
        within(regionEl).getByText(
          'Terjadi kesalahan saat mengambil data tahun akademik',
        ),
      ).toBeVisible()
    })
  })
})

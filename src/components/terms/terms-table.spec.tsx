import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import TermsTable from './terms-table'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import { deleteTermAction, updateTermAction } from '@/lib/terms/terms.action'
import {
  useAcademicYear,
  useAcademicYears,
} from '@/lib/academic-years/academic-years.hook'
import {
  AcademicYearStatus,
  type AcademicYear,
} from '@/lib/academic-years/academic-year.types'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/terms/terms.action', () => ({
  createTermAction: vi.fn(),
  updateTermAction: vi.fn(),
  deleteTermAction: vi.fn(),
}))

vi.mock('@/lib/academic-years/academic-years.hook', () => ({
  useAcademicYears: vi.fn(),
  useAcademicYear: vi.fn(),
}))

describe('TermsTable', () => {
  const TERM_STATUS_LABELS: Record<TermStatus, string> = {
    [TermStatus.planned]: 'Direncanakan',
    [TermStatus.active]: 'Aktif',
    [TermStatus.archived]: 'Diarsipkan',
  }

  const terms: Term[] = [
    {
      id: '0',
      academicYearId: 'ay-0',
      name: 'Semester Ganjil 2025/2026',
      startDate: '2025-08-01',
      endDate: '2025-12-31',
      status: TermStatus.planned,
    },
    {
      id: '1',
      academicYearId: 'ay-1',
      name: 'Semester Genap 2025/2026',
      startDate: '2026-01-15',
      endDate: '2026-06-30',
      status: TermStatus.active,
    },
    {
      id: '2',
      academicYearId: 'ay-2',
      name: 'Semester Pendek 2025/2026',
      startDate: '2026-07-01',
      endDate: '2026-07-31',
      status: TermStatus.archived,
    },
  ]

  const initialAcademicYear: AcademicYear = {
    id: 'ay-0',
    name: '2025/2026',
    startDate: '2025-08-01',
    endDate: '2026-07-31',
    status: AcademicYearStatus.planned,
  }

  beforeEach(() => {
    vi.mocked(useAcademicYears).mockReturnValue({
      academicYears: {
        data: [initialAcademicYear],
        pagination: { page: 1, pageSize: 10, total: 1 },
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

  async function deleteTerm(user: UserEvent, term: Term) {
    await user.click(
      screen.getByRole('button', {
        name: new RegExp(term.name, 'i'),
      }),
    )
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus semester/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<TermsTable terms={terms} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama semester/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /tanggal mulai/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /tanggal selesai/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /status/i }),
      ).toBeVisible()
    })

    it('should shows correct data with formatted Indonesian dates and status labels', () => {
      render(<TermsTable terms={terms} />)

      const expectedDates = [
        { start: '1 Agu 2025', end: '31 Des 2025' },
        { start: '15 Jan 2026', end: '30 Jun 2026' },
        { start: '1 Jul 2026', end: '31 Jul 2026' },
      ]

      terms.forEach((term, index) => {
        const row = screen.getByRole('row', {
          name: new RegExp(term.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: term.name }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: expectedDates[index]!.start }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: expectedDates[index]!.end }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: TERM_STATUS_LABELS[term.status],
          }),
        ).toBeInTheDocument()
      })
    })

    it('should shows empty text when terms is empty', () => {
      render(<TermsTable terms={[]} />)

      expect(
        screen.getByText('Belum ada semester yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each term actions', () => {
      render(<TermsTable terms={terms} />)

      for (const term of terms) {
        expect(
          screen.getByRole('button', {
            name: new RegExp(term.name, 'i'),
          }),
        ).toBeVisible()
      }
    })

    it('should enable quick update for all statuses and enable delete item only for planned term', async () => {
      const { user } = render(<TermsTable terms={terms} />)

      // planned
      await user.click(
        screen.getByRole('button', {
          name: new RegExp(terms[0]!.name, 'i'),
        }),
      )
      expect(
        screen.getByRole('menuitem', { name: /update cepat/i }),
      ).not.toHaveAttribute('aria-disabled', 'true')
      expect(
        screen.getByRole('menuitem', { name: /hapus/i }),
      ).not.toHaveAttribute('aria-disabled', 'true')
      await user.keyboard('{Escape}')

      // active
      await user.click(
        screen.getByRole('button', {
          name: new RegExp(terms[1]!.name, 'i'),
        }),
      )
      expect(
        screen.getByRole('menuitem', { name: /update cepat/i }),
      ).not.toHaveAttribute('aria-disabled', 'true')
      expect(screen.getByRole('menuitem', { name: /hapus/i })).toHaveAttribute(
        'aria-disabled',
        'true',
      )
      await user.keyboard('{Escape}')

      // archived
      await user.click(
        screen.getByRole('button', {
          name: new RegExp(terms[2]!.name, 'i'),
        }),
      )
      expect(
        screen.getByRole('menuitem', { name: /update cepat/i }),
      ).not.toHaveAttribute('aria-disabled', 'true')
      expect(screen.getByRole('menuitem', { name: /hapus/i })).toHaveAttribute(
        'aria-disabled',
        'true',
      )
    })
  })

  describe('Interactions', () => {
    it('should open quick update dialog and call updateTermAction keeping dialog open', async () => {
      const targetTerm = terms[2]! // archived status
      const updatedTerm: Term = {
        ...targetTerm,
        name: 'Semester Pendek Revisi',
      }
      vi.mocked(updateTermAction).mockResolvedValueOnce({
        data: updatedTerm,
      })

      const { user } = render(<TermsTable terms={terms} />)

      await user.click(
        screen.getByRole('button', {
          name: new RegExp(targetTerm.name, 'i'),
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui semester/i,
      })
      await waitFor(() => expect(dialogEl).toBeVisible())

      const comboboxEl = within(dialogEl).getByRole('combobox', {
        name: 'Pilih tahun akademik',
      })
      expect(comboboxEl).toHaveValue('2025/2026')
      expect(comboboxEl).toBeDisabled()

      const nameInput = within(dialogEl).getByLabelText(/nama semester/i)
      expect(nameInput).toHaveValue(targetTerm.name)

      await user.clear(nameInput)
      await user.type(nameInput, 'Semester Pendek Revisi')
      await user.click(
        within(dialogEl).getByRole('button', {
          name: /perbarui semester/i,
        }),
      )

      await waitFor(() =>
        expect(updateTermAction).toHaveBeenCalledExactlyOnceWith(
          targetTerm.id,
          {
            academicYearId: targetTerm.academicYearId,
            name: 'Semester Pendek Revisi',
            startDate: targetTerm.startDate,
            endDate: targetTerm.endDate,
            status: targetTerm.status,
          },
        ),
      )

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Semester Pendek Revisi berhasil diperbarui'),
        ).toBeVisible(),
      )
      expect(dialogEl).toBeVisible()
    })

    it('should calls deleteTermAction when a planned term is deleted', async () => {
      const { user } = render(<TermsTable terms={terms} />)

      await deleteTerm(user, terms[0]!)

      await waitFor(() =>
        expect(deleteTermAction).toHaveBeenCalledExactlyOnceWith(terms[0]!.id),
      )
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when a term is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteTermAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<TermsTable terms={terms} />)

      await deleteTerm(user, terms[0]!)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${terms[0]!.name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${terms[0]!.name}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when a term is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteTermAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<TermsTable terms={terms} />)

      await deleteTerm(user, terms[0]!)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${terms[0]!.name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(`${terms[0]!.name} berhasil dihapus`),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when a term fails to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteTermAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<TermsTable terms={terms} />)

      await deleteTerm(user, terms[0]!)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${terms[0]!.name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({
          error: {
            status: 500,
            ...internalError.error,
          },
        })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(internalError.error.title),
        ).toBeVisible(),
      )
      await waitFor(() =>
        expect(
          within(toastEl).getByText(internalError.error.detail),
        ).toBeVisible(),
      )
    })
  })
})

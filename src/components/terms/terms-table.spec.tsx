import { describe, expect, it, vi } from 'vitest'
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
import { deleteTermAction } from '@/lib/terms/terms.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/terms/terms.action', () => ({
  deleteTermAction: vi.fn(),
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

    it('should enable delete item for planned term and disable it for active and archived terms', async () => {
      const { user } = render(<TermsTable terms={terms} />)

      // planned
      await user.click(
        screen.getByRole('button', {
          name: new RegExp(terms[0]!.name, 'i'),
        }),
      )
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
      expect(screen.getByRole('menuitem', { name: /hapus/i })).toHaveAttribute(
        'aria-disabled',
        'true',
      )
    })
  })

  describe('Interactions', () => {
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

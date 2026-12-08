import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import CohortsTable from './cohorts-table'
import { CohortStatus, type Cohort } from '@/lib/cohorts/cohort.types'
import {
  deleteCohortAction,
  updateCohortAction,
} from '@/lib/cohorts/cohorts.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/cohorts/cohorts.action', () => ({
  createCohortAction: vi.fn(),
  deleteCohortAction: vi.fn().mockResolvedValue({ data: true }),
  updateCohortAction: vi.fn(),
}))

describe('CohortsTable', () => {
  const cohorts: Cohort[] = [
    {
      id: 'cohort-1',
      name: 'Angkatan 2026',
      entryYear: 2026,
      status: CohortStatus.active,
    },
    {
      id: 'cohort-2',
      name: 'Angkatan 2022',
      entryYear: 2022,
      status: CohortStatus.graduated,
    },
  ]

  async function openDeleteDialog(user: UserEvent, cohort: Cohort) {
    await user.click(
      screen.getByRole('button', {
        name: `Aksi ${cohort.name}`,
      }),
    )
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus angkatan/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())
    expect(
      within(dialogEl).getByText(
        `Seluruh data ${cohort.name} akan dipindahkan ke sampah, termasuk seluruh data yang berhubungan dengan angkatan ini.`,
      ),
    ).toBeVisible()
    return dialogEl
  }

  async function deleteCohort(user: UserEvent, cohort: Cohort) {
    const dialogEl = await openDeleteDialog(user, cohort)
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should show correct headers', () => {
      render(<CohortsTable cohorts={cohorts} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama angkatan/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /tahun masuk/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /status/i }),
      ).toBeVisible()
    })

    it('should show correct data', () => {
      render(<CohortsTable cohorts={cohorts} />)

      const rows = screen.getAllByRole('row').slice(1)
      expect(rows).toHaveLength(2)

      const firstRow = rows[0]
      expect(within(firstRow).getByRole('cell', { name: '1' })).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Angkatan 2026' }),
      ).toBeVisible()
      expect(within(firstRow).getByRole('cell', { name: '2026' })).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Aktif' }),
      ).toBeVisible()

      const secondRow = rows[1]
      expect(within(secondRow).getByRole('cell', { name: '2' })).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Angkatan 2022' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: '2022' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Lulus' }),
      ).toBeVisible()
    })

    it('should show empty state when no cohorts', () => {
      render(<CohortsTable cohorts={[]} />)

      expect(
        screen.getByText('Belum ada angkatan yang ditambahkan'),
      ).toBeVisible()
    })

    it('should enable delete item for both active and graduated cohorts', async () => {
      const { user } = render(<CohortsTable cohorts={cohorts} />)

      // active
      await user.click(
        screen.getByRole('button', {
          name: `Aksi ${cohorts[0]!.name}`,
        }),
      )
      expect(
        screen.getByRole('menuitem', { name: /hapus/i }),
      ).not.toHaveAttribute('aria-disabled', 'true')
      await user.keyboard('{Escape}')

      // graduated
      await user.click(
        screen.getByRole('button', {
          name: `Aksi ${cohorts[1]!.name}`,
        }),
      )
      expect(
        screen.getByRole('menuitem', { name: /hapus/i }),
      ).not.toHaveAttribute('aria-disabled', 'true')
    })
  })

  describe('Interactions', () => {
    it('should show Lihat detail link pointing to cohort detail page', async () => {
      const { user } = render(<CohortsTable cohorts={cohorts} />)

      await user.click(
        screen.getByRole('button', {
          name: 'Aksi Angkatan 2026',
        }),
      )

      const detailLink = screen.getByRole('menuitem', {
        name: /lihat detail/i,
      })
      expect(detailLink).toHaveAttribute('href', '/dashboard/cohorts/cohort-1')
    })

    it('should open quick update dialog and call updateCohortAction keeping dialog open', async () => {
      const targetCohort = cohorts[0]!
      const updatedCohort: Cohort = {
        ...targetCohort,
        name: 'Angkatan 2026 Revisi',
        entryYear: 2025,
        status: CohortStatus.graduated,
      }
      vi.mocked(updateCohortAction).mockResolvedValueOnce({
        data: updatedCohort,
      })

      const { user } = render(<CohortsTable cohorts={cohorts} />)

      await user.click(
        screen.getByRole('button', {
          name: `Aksi ${targetCohort.name}`,
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui angkatan/i,
      })
      await waitFor(() => expect(dialogEl).toBeVisible())

      const nameInput = within(dialogEl).getByLabelText(/nama angkatan/i)
      const entryYearInput = within(dialogEl).getByLabelText(/tahun masuk/i)
      expect(nameInput).toHaveValue(targetCohort.name)
      expect(entryYearInput).toHaveValue(targetCohort.entryYear)
      expect(within(dialogEl).getByLabelText(/status/i)).toHaveTextContent(
        'Aktif',
      )

      await user.clear(nameInput)
      await user.type(nameInput, 'Angkatan 2026 Revisi')
      await user.clear(entryYearInput)
      await user.type(entryYearInput, '2025')
      await user.click(within(dialogEl).getByLabelText(/status/i))
      await user.click(screen.getByRole('option', { name: 'Lulus' }))
      await user.click(
        within(dialogEl).getByRole('button', { name: /perbarui angkatan/i }),
      )

      await waitFor(() =>
        expect(updateCohortAction).toHaveBeenCalledExactlyOnceWith(
          targetCohort.id,
          {
            name: 'Angkatan 2026 Revisi',
            entryYear: 2025,
            status: CohortStatus.graduated,
          },
        ),
      )

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Angkatan 2026 Revisi berhasil diperbarui'),
        ).toBeVisible(),
      )
      expect(dialogEl).toBeVisible()
    })

    it('should call deleteCohortAction when an active cohort is deleted', async () => {
      const { user } = render(<CohortsTable cohorts={cohorts} />)

      await deleteCohort(user, cohorts[0]!)

      await waitFor(() =>
        expect(deleteCohortAction).toHaveBeenCalledExactlyOnceWith(
          cohorts[0]!.id,
        ),
      )
    })

    it('should call deleteCohortAction when a graduated cohort is deleted', async () => {
      const { user } = render(<CohortsTable cohorts={cohorts} />)

      await deleteCohort(user, cohorts[1]!)

      await waitFor(() =>
        expect(deleteCohortAction).toHaveBeenCalledExactlyOnceWith(
          cohorts[1]!.id,
        ),
      )
    })

    it('should close dialog without calling deleteCohortAction when cancelled', async () => {
      const { user } = render(<CohortsTable cohorts={cohorts} />)

      const dialogEl = await openDeleteDialog(user, cohorts[0]!)
      await user.click(
        within(dialogEl).getByRole('button', { name: /batalkan/i }),
      )

      await waitFor(() =>
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
      )
      expect(deleteCohortAction).not.toHaveBeenCalled()
    })
  })

  describe('Side Effects', () => {
    it('should show loading toast and disable row action while cohort deletion is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCohortAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<CohortsTable cohorts={cohorts} />)
      const target = cohorts[0]!

      await deleteCohort(user, target)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${target.name}...`),
        ).toBeVisible(),
      )
      const actionBtn = screen.getByRole('button', {
        name: `Aksi ${target.name}`,
      })
      expect(actionBtn).toBeDisabled()
      expect(actionBtn).toHaveTextContent('Menghapus...')

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${target.name}...`),
        ).not.toBeInTheDocument(),
      )
      await waitFor(() => {
        const resolvedActionBtn = screen.getByRole('button', {
          name: `Aksi ${target.name}`,
        })
        expect(resolvedActionBtn).not.toBeDisabled()
        expect(resolvedActionBtn).not.toHaveTextContent('Menghapus...')
      })
    })

    it('should show success toast when cohort deletion succeeds', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCohortAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<CohortsTable cohorts={cohorts} />)
      const target = cohorts[0]!

      await deleteCohort(user, target)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${target.name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(`${target.name} berhasil dihapus`),
        ).toBeVisible(),
      )
    })

    it('should show error toast when cohort deletion fails', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCohortAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<CohortsTable cohorts={cohorts} />)
      const target = cohorts[0]!

      await deleteCohort(user, target)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${target.name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ error: { status: 500, ...internalError.error } })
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

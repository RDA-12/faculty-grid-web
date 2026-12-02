import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import AcademicYearsTable from './academic-years-table'
import {
  AcademicYearStatus,
  type AcademicYear,
} from '@/lib/academic-years/academic-year.types'
import {
  deleteAcademicYearAction,
  updateAcademicYearAction,
} from '@/lib/academic-years/academic-years.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/academic-years/academic-years.action', () => ({
  createAcademicYearAction: vi.fn(),
  updateAcademicYearAction: vi.fn(),
  deleteAcademicYearAction: vi.fn(),
}))

describe('AcademicYearsTable', () => {
  const ACADEMIC_YEAR_STATUS_LABELS: Record<AcademicYearStatus, string> = {
    [AcademicYearStatus.planned]: 'Direncanakan',
    [AcademicYearStatus.active]: 'Aktif',
    [AcademicYearStatus.archived]: 'Diarsipkan',
  }

  const statuses = Object.values(AcademicYearStatus)
  const academicYears: AcademicYear[] = Array.from(
    { length: 3 },
    (_, index) => ({
      id: `${index}`,
      name: `${2025 + index}/${2026 + index}`,
      startDate: `${2025 + index}-08-01`,
      endDate: `${2026 + index}-07-31`,
      status: statuses[index % statuses.length]!,
    }),
  )

  async function deleteAcademicYear(
    user: UserEvent,
    academicYear: AcademicYear,
  ) {
    await user.click(
      screen.getByRole('button', {
        name: new RegExp(academicYear.name, 'i'),
      }),
    )
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus tahun akademik/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<AcademicYearsTable academicYears={academicYears} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama tahun akademik/i }),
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
      render(<AcademicYearsTable academicYears={academicYears} />)

      const expectedDates = [
        { start: '1 Agu 2025', end: '31 Jul 2026' },
        { start: '1 Agu 2026', end: '31 Jul 2027' },
        { start: '1 Agu 2027', end: '31 Jul 2028' },
      ]

      academicYears.forEach((academicYear, index) => {
        const row = screen.getByRole('row', {
          name: new RegExp(academicYear.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: academicYear.name }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: expectedDates[index]!.start }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: expectedDates[index]!.end }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: ACADEMIC_YEAR_STATUS_LABELS[academicYear.status],
          }),
        ).toBeInTheDocument()
      })
    })

    it('should shows empty text when academicYears is empty', () => {
      render(<AcademicYearsTable academicYears={[]} />)

      expect(
        screen.getByText('Belum ada tahun akademik yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each academic year actions', () => {
      render(<AcademicYearsTable academicYears={academicYears} />)

      for (const academicYear of academicYears) {
        expect(
          screen.getByRole('button', {
            name: new RegExp(academicYear.name, 'i'),
          }),
        ).toBeVisible()
      }
    })

    it('should enable delete item for planned academic year and disable it for active and archived academic years', async () => {
      const { user } = render(
        <AcademicYearsTable academicYears={academicYears} />,
      )

      // planned
      await user.click(
        screen.getByRole('button', {
          name: new RegExp(academicYears[0]!.name, 'i'),
        }),
      )
      expect(
        screen.getByRole('menuitem', { name: /hapus/i }),
      ).not.toHaveAttribute('aria-disabled', 'true')
      await user.keyboard('{Escape}')

      // active
      await user.click(
        screen.getByRole('button', {
          name: new RegExp(academicYears[1]!.name, 'i'),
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
          name: new RegExp(academicYears[2]!.name, 'i'),
        }),
      )
      expect(screen.getByRole('menuitem', { name: /hapus/i })).toHaveAttribute(
        'aria-disabled',
        'true',
      )
    })
  })

  describe('Interactions', () => {
    it('should open quick update dialog and call updateAcademicYearAction keeping dialog open', async () => {
      const targetYear = academicYears[2]! // archived status
      const updatedYear: AcademicYear = {
        ...targetYear,
        name: '2027/2028 Revisi',
      }
      vi.mocked(updateAcademicYearAction).mockResolvedValueOnce({
        data: updatedYear,
      })

      const { user } = render(
        <AcademicYearsTable academicYears={academicYears} />,
      )

      await user.click(
        screen.getByRole('button', {
          name: new RegExp(targetYear.name, 'i'),
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui tahun akademik/i,
      })
      await waitFor(() => expect(dialogEl).toBeVisible())

      const nameInput = within(dialogEl).getByLabelText(/nama tahun akademik/i)
      expect(nameInput).toHaveValue(targetYear.name)
      expect(within(dialogEl).getByLabelText('Tanggal Mulai')).toHaveValue(
        targetYear.startDate,
      )
      expect(within(dialogEl).getByLabelText('Tanggal Selesai')).toHaveValue(
        targetYear.endDate,
      )
      expect(
        within(dialogEl).queryByText('Semester (Opsional)'),
      ).not.toBeInTheDocument()

      await user.clear(nameInput)
      await user.type(nameInput, '2027/2028 Revisi')
      await user.click(
        within(dialogEl).getByRole('button', {
          name: /perbarui tahun akademik/i,
        }),
      )

      await waitFor(() =>
        expect(updateAcademicYearAction).toHaveBeenCalledExactlyOnceWith(
          targetYear.id,
          {
            name: '2027/2028 Revisi',
            startDate: targetYear.startDate,
            endDate: targetYear.endDate,
            status: targetYear.status,
          },
        ),
      )

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('2027/2028 Revisi berhasil diperbarui'),
        ).toBeVisible(),
      )
      expect(dialogEl).toBeVisible()
    })

    it('should calls deleteAcademicYearAction when a planned academic year is deleted', async () => {
      const { user } = render(
        <AcademicYearsTable academicYears={academicYears} />,
      )

      await deleteAcademicYear(user, academicYears[0]!)

      await waitFor(() =>
        expect(deleteAcademicYearAction).toHaveBeenCalledExactlyOnceWith(
          academicYears[0]!.id,
        ),
      )
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when an academic year is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteAcademicYearAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <AcademicYearsTable academicYears={academicYears} />,
      )

      await deleteAcademicYear(user, academicYears[0]!)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${academicYears[0]!.name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${academicYears[0]!.name}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when an academic year is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteAcademicYearAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <AcademicYearsTable academicYears={academicYears} />,
      )

      await deleteAcademicYear(user, academicYears[0]!)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${academicYears[0]!.name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(
            `${academicYears[0]!.name} berhasil dihapus`,
          ),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when an academic year fails to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteAcademicYearAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <AcademicYearsTable academicYears={academicYears} />,
      )

      await deleteAcademicYear(user, academicYears[0]!)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${academicYears[0]!.name}...`),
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

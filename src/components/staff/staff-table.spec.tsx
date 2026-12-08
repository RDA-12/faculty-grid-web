import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import StaffTable from './staff-table'
import type { Staff } from '@/lib/staff/staff.types'
import { deleteStaffAction, updateStaffAction } from '@/lib/staff/staff.action'
import type { ActionState } from '@/lib/common/types'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/staff/staff.action', () => ({
  createStaffAction: vi.fn(),
  deleteStaffAction: vi.fn().mockResolvedValue({ data: true }),
  updateStaffAction: vi.fn(),
}))

vi.mock('@/lib/faculties/faculties.hook', () => ({
  useFaculties: vi.fn().mockReturnValue({
    faculties: {
      data: [{ id: 'faculty-1', name: 'Fakultas Teknik' }],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useFaculty: vi.fn().mockReturnValue({
    faculty: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn().mockReturnValue({
    programs: {
      data: [
        {
          id: 'program-1',
          name: 'Sistem Informasi',
          facultyId: 'faculty-1',
          degreeLevel: 'bachelor',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useProgram: vi.fn().mockReturnValue({
    program: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/rank/rank.hook', () => ({
  useRanks: vi.fn().mockReturnValue({
    ranks: {
      data: [
        { id: 'rank-1', name: 'Penata Muda', shortName: 'III/a', type: 'asn' },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useRank: vi.fn().mockReturnValue({
    rank: {
      id: 'rank-1',
      name: 'Penata Muda',
      shortName: 'III/a',
      type: 'asn',
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/functional-titles/functional-titles.hook', () => ({
  useFunctionalTitles: vi.fn().mockReturnValue({
    functionalTitles: {
      data: [{ id: 'ft-1', name: 'Pranata Komputer' }],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useFunctionalTitle: vi.fn().mockReturnValue({
    functionalTitle: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('StaffTable', () => {
  const staff: Staff[] = [
    {
      id: 'staff-1',
      name: 'Siti Rahayu',
      displayName: 'Siti Rahayu, S.Kom.',
      facultyId: null,
      programId: null,
      employmentStatus: EmploymentStatus.asn,
      rankId: 'rank-1',
      functionalTitleId: null,
      academicDegree: AcademicDegree.bachelor,
    },
    {
      id: 'staff-2',
      name: 'Ahmad Fauzi',
      displayName: 'Ahmad Fauzi, M.T.',
      facultyId: 'faculty-1',
      programId: null,
      employmentStatus: EmploymentStatus.military,
      rankId: 'rank-2',
      functionalTitleId: 'ft-1',
      academicDegree: AcademicDegree.master,
    },
    {
      id: 'staff-3',
      name: 'Dewi Lestari',
      displayName: 'Dr. Dewi Lestari, M.Kom.',
      facultyId: null,
      programId: 'program-1',
      employmentStatus: EmploymentStatus.contract,
      rankId: null,
      functionalTitleId: null,
      academicDegree: AcademicDegree.doctorate,
    },
  ]

  async function openDeleteDialog(user: UserEvent, staffMember: Staff) {
    await user.click(
      screen.getByRole('button', {
        name: `Aksi ${staffMember.displayName}`,
      }),
    )
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus tenaga kependidikan/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())
    expect(
      within(dialogEl).getByText(
        `Seluruh data ${staffMember.displayName} akan dipindahkan ke sampah, termasuk seluruh data yang berhubungan dengan tenaga kependidikan ini.`,
      ),
    ).toBeVisible()
    return dialogEl
  }

  async function deleteStaff(user: UserEvent, staffMember: Staff) {
    const dialogEl = await openDeleteDialog(user, staffMember)
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should show correct headers', () => {
      render(<StaffTable staff={staff} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /^nama$/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /unit kerja/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /status kepegawaian/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /pendidikan terakhir/i }),
      ).toBeVisible()
    })

    it('should show correct data for university, faculty, and program staff', () => {
      render(<StaffTable staff={staff} />)

      const rows = screen.getAllByRole('row').slice(1)
      expect(rows).toHaveLength(3)

      const firstRow = rows[0]!
      expect(within(firstRow).getByRole('cell', { name: '1' })).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Siti Rahayu, S.Kom.' }),
      ).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Universitas' }),
      ).toBeVisible()
      expect(within(firstRow).getByRole('cell', { name: 'ASN' })).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'S1 - Sarjana' }),
      ).toBeVisible()

      const secondRow = rows[1]!
      expect(within(secondRow).getByRole('cell', { name: '2' })).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Ahmad Fauzi, M.T.' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Fakultas' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Militer' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'S2 - Magister' }),
      ).toBeVisible()

      const thirdRow = rows[2]!
      expect(within(thirdRow).getByRole('cell', { name: '3' })).toBeVisible()
      expect(
        within(thirdRow).getByRole('cell', {
          name: 'Dr. Dewi Lestari, M.Kom.',
        }),
      ).toBeVisible()
      expect(
        within(thirdRow).getByRole('cell', { name: 'Program Studi' }),
      ).toBeVisible()
      expect(
        within(thirdRow).getByRole('cell', { name: 'Kontrak' }),
      ).toBeVisible()
      expect(
        within(thirdRow).getByRole('cell', { name: 'S3 - Doktor' }),
      ).toBeVisible()
    })

    it('should show empty state when no staff', () => {
      render(<StaffTable staff={[]} />)

      expect(
        screen.getByText('Belum ada tenaga kependidikan yang ditambahkan'),
      ).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show Lihat detail link pointing to staff detail page', async () => {
      const { user } = render(<StaffTable staff={staff} />)

      await user.click(
        screen.getByRole('button', {
          name: 'Aksi Siti Rahayu, S.Kom.',
        }),
      )

      const detailLink = screen.getByRole('menuitem', {
        name: /lihat detail/i,
      })
      expect(detailLink).toHaveAttribute('href', '/dashboard/staff/staff-1')
    })

    it('should open quick update dialog and call updateStaffAction keeping dialog open', async () => {
      const targetStaff = staff[0]!
      const updatedStaff: Staff = {
        ...targetStaff,
        name: 'Siti Rahayu Revisi',
      }
      vi.mocked(updateStaffAction).mockResolvedValueOnce({
        data: updatedStaff,
      })

      const { user } = render(<StaffTable staff={staff} />)

      await user.click(
        screen.getByRole('button', {
          name: `Aksi ${targetStaff.displayName}`,
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui tenaga kependidikan/i,
      })
      await waitFor(() => expect(dialogEl).toBeVisible())

      const nameInput = within(dialogEl).getByLabelText(/nama lengkap/i)
      expect(nameInput).toHaveValue(targetStaff.name)
      expect(within(dialogEl).getByLabelText(/nama dengan gelar/i)).toHaveValue(
        targetStaff.displayName,
      )
      expect(
        within(dialogEl).getByRole('combobox', { name: /unit kerja/i }),
      ).toHaveTextContent('Universitas')

      await user.clear(nameInput)
      await user.type(nameInput, 'Siti Rahayu Revisi')
      await user.click(
        within(dialogEl).getByRole('button', {
          name: /perbarui tenaga kependidikan/i,
        }),
      )

      await waitFor(() =>
        expect(updateStaffAction).toHaveBeenCalledExactlyOnceWith(
          targetStaff.id,
          {
            name: 'Siti Rahayu Revisi',
            displayName: targetStaff.displayName,
            facultyId: targetStaff.facultyId,
            programId: targetStaff.programId,
            employmentStatus: targetStaff.employmentStatus,
            rankId: targetStaff.rankId,
            functionalTitleId: targetStaff.functionalTitleId,
            academicDegree: targetStaff.academicDegree,
          },
        ),
      )

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Siti Rahayu Revisi berhasil diperbarui'),
        ).toBeVisible(),
      )
      expect(dialogEl).toBeVisible()
    })

    it('should call deleteStaffAction when a staff member is deleted', async () => {
      const { user } = render(<StaffTable staff={staff} />)

      await deleteStaff(user, staff[0]!)

      await waitFor(() =>
        expect(deleteStaffAction).toHaveBeenCalledExactlyOnceWith(staff[0]!.id),
      )
    })

    it('should close dialog without calling deleteStaffAction when cancelled', async () => {
      const { user } = render(<StaffTable staff={staff} />)

      const dialogEl = await openDeleteDialog(user, staff[0]!)
      await user.click(
        within(dialogEl).getByRole('button', { name: /batalkan/i }),
      )

      await waitFor(() =>
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
      )
      expect(deleteStaffAction).not.toHaveBeenCalled()
    })
  })

  describe('Side Effects', () => {
    it('should show loading toast and disable row action while staff deletion is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteStaffAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<StaffTable staff={staff} />)
      const target = staff[0]!

      await deleteStaff(user, target)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${target.displayName}...`),
        ).toBeVisible(),
      )
      const actionBtn = screen.getByRole('button', {
        name: `Aksi ${target.displayName}`,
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
          ).queryByText(`Menghapus ${target.displayName}...`),
        ).not.toBeInTheDocument(),
      )
      await waitFor(() => {
        const resolvedActionBtn = screen.getByRole('button', {
          name: `Aksi ${target.displayName}`,
        })
        expect(resolvedActionBtn).not.toBeDisabled()
        expect(resolvedActionBtn).not.toHaveTextContent('Menghapus...')
      })
    })

    it('should show success toast when staff deletion succeeds', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteStaffAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<StaffTable staff={staff} />)
      const target = staff[0]!

      await deleteStaff(user, target)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${target.displayName}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(`${target.displayName} berhasil dihapus`),
        ).toBeVisible(),
      )
    })

    it('should show error toast when staff deletion fails', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteStaffAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<StaffTable staff={staff} />)
      const target = staff[0]!

      await deleteStaff(user, target)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${target.displayName}...`),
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

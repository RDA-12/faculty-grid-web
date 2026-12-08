import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import LecturersTable from './lecturers-table'
import { LecturerType, type Lecturer } from '@/lib/lecturers/lecturer.types'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import {
  deleteLecturerAction,
  updateLecturerAction,
} from '@/lib/lecturers/lecturers.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/lecturers/lecturers.action', () => ({
  createLecturerAction: vi.fn(),
  updateLecturerAction: vi.fn(),
  deleteLecturerAction: vi.fn(),
}))

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn().mockReturnValue({
    programs: {
      data: [
        {
          id: 'program-0',
          name: 'Sistem Informasi',
          facultyId: 'faculty-1',
          degreeLevel: 'bachelor',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useProgram: vi.fn().mockReturnValue({
    program: {
      id: 'program-0',
      name: 'Sistem Informasi',
      facultyId: 'faculty-1',
      degreeLevel: 'bachelor',
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/rank/rank.hook', () => ({
  useRanks: vi.fn().mockReturnValue({
    ranks: {
      data: [
        {
          id: 'rank-0',
          name: 'Penata Muda (III/a)',
          shortName: 'Penda Tk. 1 III/a',
          type: 'asn',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useRank: vi.fn().mockReturnValue({
    rank: {
      id: 'rank-0',
      name: 'Penata Muda (III/a)',
      shortName: 'Penda Tk. 1 III/a',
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
      data: [],
      pagination: { page: 1, pageSize: 5, total: 0 },
    },
  }),
  useFunctionalTitle: vi.fn().mockReturnValue({
    functionalTitle: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

const EMPLOYMENT_STATUS_LABELS: Record<EmploymentStatus, string> = {
  [EmploymentStatus.asn]: 'ASN',
  [EmploymentStatus.military]: 'Militer',
  [EmploymentStatus.contract]: 'Kontrak',
}

const ACADEMIC_DEGREE_LABELS: Record<AcademicDegree, string> = {
  [AcademicDegree.bachelor]: 'S1 - Sarjana',
  [AcademicDegree.master]: 'S2 - Magister',
  [AcademicDegree.doctorate]: 'S3 - Doktor',
}

describe('LecturersTable', () => {
  const statuses = [
    EmploymentStatus.asn,
    EmploymentStatus.military,
    EmploymentStatus.contract,
  ]
  const degrees = [
    AcademicDegree.bachelor,
    AcademicDegree.master,
    AcademicDegree.doctorate,
  ]
  const lecturers: Lecturer[] = Array.from({ length: 10 }, (_, index) => ({
    id: `${index}`,
    name: `Budi ${index}`,
    displayName: `Dr Budi ${index}`,
    type: LecturerType.internal,
    programId: `program-${index}`,
    employmentStatus: statuses[index % statuses.length],
    rankId:
      statuses[index % statuses.length] === EmploymentStatus.contract
        ? null
        : `rank-${index}`,
    functionalTitleId: null,
    academicDegree: degrees[index % degrees.length],
  }))

  async function deleteLecturer(user: UserEvent, l: Lecturer) {
    // open dropdown
    await user.click(
      screen.getByRole('button', {
        name: `Aksi ${l.displayName}`,
      }),
    )
    // click delete
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus dosen/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    // click delete on dialog
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<LecturersTable lecturers={lecturers} />)

      expect(
        screen.getByRole('columnheader', { name: /nama dosen/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /status kepegawaian/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /pendidikan terakhir/i }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<LecturersTable lecturers={lecturers} />)

      for (const l of lecturers) {
        const row = screen.getByRole('row', {
          name: new RegExp(l.displayName, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: l.displayName }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: l.employmentStatus
              ? EMPLOYMENT_STATUS_LABELS[l.employmentStatus]
              : '-',
          }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: ACADEMIC_DEGREE_LABELS[l.academicDegree],
          }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when lecturers is empty', () => {
      render(<LecturersTable lecturers={[]} />)

      expect(screen.getByText('Belum ada dosen yang ditambahkan')).toBeVisible()
    })

    it('should shows each lecturer actions', () => {
      render(<LecturersTable lecturers={lecturers} />)

      for (const l of lecturers) {
        expect(
          screen.getByRole('button', { name: `Aksi ${l.displayName}` }),
        ).toBeVisible()
      }
    })
  })

  describe('Interactions', () => {
    it('should open quick update dialog and call updateLecturerAction with unchanged fields keeping dialog open', async () => {
      vi.mocked(updateLecturerAction).mockResolvedValueOnce({
        data: {
          ...lecturers[0],
          name: 'Updated Lecturer 0',
        },
      })
      const { user } = render(<LecturersTable lecturers={lecturers} />)

      await user.click(
        screen.getByRole('button', {
          name: `Aksi ${lecturers[0].displayName}`,
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui dosen/i,
      })
      await waitFor(() => expect(dialogEl).toBeVisible())

      expect(
        within(dialogEl).getByRole('combobox', { name: 'Pilih program studi' }),
      ).toHaveValue('Sistem Informasi')
      expect(
        within(dialogEl).getByRole('combobox', {
          name: 'Pilih pangkat/golongan',
        }),
      ).toHaveValue('Penata Muda (III/a)')
      const inputEl = within(dialogEl).getByLabelText(/nama lengkap/i)
      expect(inputEl).toHaveValue(lecturers[0].name)

      await user.clear(inputEl)
      await user.type(inputEl, 'Updated Lecturer 0')
      await user.click(
        within(dialogEl).getByRole('button', { name: /perbarui dosen/i }),
      )

      await waitFor(() =>
        expect(updateLecturerAction).toHaveBeenCalledExactlyOnceWith(
          lecturers[0].id,
          {
            name: 'Updated Lecturer 0',
            displayName: lecturers[0].displayName,
            type: lecturers[0].type,
            programId: lecturers[0].programId,
            employmentStatus: lecturers[0].employmentStatus,
            rankId: lecturers[0].rankId,
            functionalTitleId: lecturers[0].functionalTitleId,
            academicDegree: lecturers[0].academicDegree,
          },
        ),
      )

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Updated Lecturer 0 berhasil diperbarui'),
        ).toBeVisible(),
      )
      expect(dialogEl).toBeVisible()
    })

    it('should calls deleteLecturerAction when a lecturer is deleted', async () => {
      const { user } = render(<LecturersTable lecturers={lecturers} />)

      await deleteLecturer(user, lecturers[0])

      await waitFor(() =>
        expect(deleteLecturerAction).toHaveBeenCalledExactlyOnceWith(
          lecturers[0].id,
        ),
      )
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when one of lecturers is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteLecturerAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<LecturersTable lecturers={lecturers} />)

      await deleteLecturer(user, lecturers[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${lecturers[0].displayName}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${lecturers[0].displayName}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when one of lecturers is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteLecturerAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<LecturersTable lecturers={lecturers} />)

      await deleteLecturer(user, lecturers[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${lecturers[0].displayName}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(
            `${lecturers[0].displayName} berhasil dihapus`,
          ),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when one of lecturers is failed to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteLecturerAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<LecturersTable lecturers={lecturers} />)

      await deleteLecturer(user, lecturers[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${lecturers[0].displayName}...`),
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

  describe('Guest mode', () => {
    const guestLecturers: Lecturer[] = [
      {
        id: 'guest-1',
        name: 'Andi Wijaya',
        displayName: 'Dr. Andi Wijaya, M.Sc.',
        type: LecturerType.guest,
        programId: null,
        employmentStatus: null,
        rankId: null,
        functionalTitleId: null,
        academicDegree: AcademicDegree.doctorate,
      },
    ]

    it('should omit Status Kepegawaian column and show guest empty message when lecturerType is guest', () => {
      render(
        <LecturersTable lecturers={[]} lecturerType={LecturerType.guest} />,
      )

      expect(
        screen.queryByRole('columnheader', { name: 'Status Kepegawaian' }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByText('Belum ada dosen tamu yang ditambahkan'),
      ).toBeVisible()
    })

    it('should link detail page to /dashboard/guest-lecturers/[id] and open guest update dialog', async () => {
      const { user } = render(
        <LecturersTable
          lecturers={guestLecturers}
          lecturerType={LecturerType.guest}
        />,
      )

      await user.click(
        screen.getByRole('button', {
          name: `Aksi ${guestLecturers[0].displayName}`,
        }),
      )
      expect(
        screen.getByRole('menuitem', {
          name: `Lihat detail ${guestLecturers[0].displayName}`,
        }),
      ).toHaveAttribute(
        'href',
        `/dashboard/guest-lecturers/${guestLecturers[0].id}`,
      )

      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog')
      expect(within(dialogEl).getByText('Perbarui Dosen Tamu')).toBeVisible()
      expect(
        within(dialogEl).getByRole('button', { name: /perbarui dosen tamu/i }),
      ).toBeVisible()
    })
  })
})

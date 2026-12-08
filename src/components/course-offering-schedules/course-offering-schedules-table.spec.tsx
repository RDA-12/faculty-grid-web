import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import CourseOfferingSchedulesTable from './course-offering-schedules-table'
import type { CourseOfferingSchedule } from '@/lib/course-offering-schedules/course-offering-schedule.types'
import {
  deleteCourseOfferingScheduleAction,
  updateCourseOfferingScheduleAction,
} from '@/lib/course-offering-schedules/course-offering-schedules.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock(
  '@/lib/course-offering-schedules/course-offering-schedules.action',
  () => ({
    createCourseOfferingScheduleAction: vi.fn(),
    deleteCourseOfferingScheduleAction: vi
      .fn()
      .mockResolvedValue({ data: true }),
    updateCourseOfferingScheduleAction: vi.fn(),
  }),
)

vi.mock('@/lib/course-offerings/course-offerings.hook', () => ({
  useCourseOfferings: vi.fn().mockReturnValue({
    courseOfferings: {
      data: [
        {
          id: 'offering-1',
          name: 'Kelas A',
          termId: 'term-1',
          course: {
            id: 'course-1',
            name: 'Algoritma dan Pemrograman',
          },
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
}))

vi.mock('@/lib/lecturers/lecturers.hook', () => ({
  useLecturers: vi.fn().mockReturnValue({
    lecturers: {
      data: [
        {
          id: 'lecturer-1',
          name: 'Budi Santoso',
          displayName: 'Dr. Budi Santoso, M.T.',
          type: 'internal',
          programId: 'program-1',
          employmentStatus: 'asn',
          rankId: 'rank-1',
          functionalTitleId: 'ft-1',
          academicDegree: 'doctorate',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
}))

vi.mock('@/lib/rooms/rooms.hook', () => ({
  useRooms: vi.fn().mockReturnValue({
    rooms: {
      data: [
        {
          id: 'room-1',
          name: 'Ruang 101',
          buildingId: 'building-1',
          type: 'classroom',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
}))

vi.mock('@/lib/courses/courses.hook', () => ({
  useCourses: vi.fn().mockReturnValue({
    courses: {
      data: [],
      pagination: { page: 1, pageSize: 5, total: 0 },
    },
  }),
  useCourse: vi.fn().mockReturnValue({
    course: {
      id: 'course-1',
      code: 'IF101',
      name: 'Algoritma dan Pemrograman',
      credits: 3,
      semester: 1,
      courseType: 'mandatory',
      deliveryType: 'theory',
      programId: 'program-1',
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('CourseOfferingSchedulesTable', () => {
  const schedules: CourseOfferingSchedule[] = [
    {
      id: 'schedule-1',
      courseOffering: {
        id: 'offering-1',
        name: 'Kelas A',
        courseId: 'course-1',
        courseName: 'Algoritma dan Pemrograman',
      },
      weekNumber: 1,
      date: '2026-12-08',
      startTime: '08:30',
      endTime: '10:00',
      lecturer: {
        id: 'lecturer-1',
        displayName: 'Dr. Budi Santoso, M.T.',
      },
      room: {
        id: 'room-1',
        name: 'Ruang 101',
      },
    },
    {
      id: 'schedule-2',
      courseOffering: {
        id: 'offering-2',
        name: 'Kelas B',
        courseId: 'course-2',
        courseName: 'Struktur Data',
      },
      weekNumber: 2,
      date: '2026-12-15',
      startTime: '13:00',
      endTime: '15:00',
      lecturer: {
        id: 'lecturer-2',
        displayName: 'Dr. Siti Aminah, M.Kom.',
      },
      room: null,
    },
  ]

  function getScheduleLabel(schedule: CourseOfferingSchedule) {
    return `${schedule.courseOffering.courseName} - ${schedule.courseOffering.name} (Pertemuan ${schedule.weekNumber})`
  }

  async function openDeleteDialog(
    user: UserEvent,
    schedule: CourseOfferingSchedule,
  ) {
    const label = getScheduleLabel(schedule)
    await user.click(
      screen.getByRole('button', {
        name: `Aksi ${label}`,
      }),
    )
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus jadwal perkuliahan/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())
    expect(
      within(dialogEl).getByText(
        `Seluruh data ${label} akan dipindahkan ke sampah, termasuk seluruh data yang berhubungan dengan jadwal perkuliahan ini.`,
      ),
    ).toBeVisible()
    return dialogEl
  }

  async function deleteSchedule(
    user: UserEvent,
    schedule: CourseOfferingSchedule,
  ) {
    const dialogEl = await openDeleteDialog(user, schedule)
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct headers', () => {
      render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /mata kuliah & kelas/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /jadwal/i }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /dosen/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /ruangan/i }),
      ).toBeVisible()
    })

    it('should shows correct data including Dimana saja when room is null', () => {
      render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )

      const rows = screen.getAllByRole('row').slice(1)
      expect(rows).toHaveLength(2)

      const firstRow = rows[0]
      expect(within(firstRow).getByRole('cell', { name: '1' })).toBeVisible()
      expect(
        within(firstRow).getByText('Algoritma dan Pemrograman'),
      ).toBeVisible()
      expect(within(firstRow).getByText('Kelas A')).toBeVisible()
      expect(within(firstRow).getByText('Pertemuan 1')).toBeVisible()
      expect(
        within(firstRow).getByText('8 Des 2026, 08:30 - 10:00'),
      ).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Dr. Budi Santoso, M.T.' }),
      ).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Ruang 101' }),
      ).toBeVisible()

      const secondRow = rows[1]
      expect(within(secondRow).getByRole('cell', { name: '2' })).toBeVisible()
      expect(within(secondRow).getByText('Struktur Data')).toBeVisible()
      expect(within(secondRow).getByText('Kelas B')).toBeVisible()
      expect(within(secondRow).getByText('Pertemuan 2')).toBeVisible()
      expect(
        within(secondRow).getByText('15 Des 2026, 13:00 - 15:00'),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', {
          name: 'Dr. Siti Aminah, M.Kom.',
        }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Dimana saja' }),
      ).toBeVisible()
    })

    it('should shows empty state when no schedules', () => {
      render(<CourseOfferingSchedulesTable courseOfferingSchedules={[]} />)

      expect(
        screen.getByText('Belum ada jadwal perkuliahan yang ditambahkan'),
      ).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show Lihat detail link pointing to schedule detail page', async () => {
      const { user } = render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )

      await user.click(
        screen.getByRole('button', {
          name: 'Aksi Algoritma dan Pemrograman - Kelas A (Pertemuan 1)',
        }),
      )

      const detailLink = screen.getByRole('menuitem', {
        name: /lihat detail/i,
      })
      expect(detailLink).toHaveAttribute(
        'href',
        '/dashboard/course-offering-schedules/schedule-1',
      )
    })

    it('should call deleteCourseOfferingScheduleAction when a schedule is deleted', async () => {
      const { user } = render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )

      await deleteSchedule(user, schedules[0])

      await waitFor(() =>
        expect(
          deleteCourseOfferingScheduleAction,
        ).toHaveBeenCalledExactlyOnceWith(schedules[0].id),
      )
    })

    it('should close dialog without calling deleteCourseOfferingScheduleAction when cancelled', async () => {
      const { user } = render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )

      const dialogEl = await openDeleteDialog(user, schedules[0])
      await user.click(
        within(dialogEl).getByRole('button', { name: /batalkan/i }),
      )

      await waitFor(() =>
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
      )
      expect(deleteCourseOfferingScheduleAction).not.toHaveBeenCalled()
    })

    it('should open quick update dialog and call updateCourseOfferingScheduleAction keeping dialog open', async () => {
      vi.mocked(updateCourseOfferingScheduleAction).mockResolvedValueOnce({
        data: {
          ...schedules[0],
          weekNumber: 3,
        },
      })
      const { user } = render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )
      const label = getScheduleLabel(schedules[0])

      await user.click(
        screen.getByRole('button', {
          name: `Aksi ${label}`,
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui jadwal perkuliahan/i,
      })
      expect(dialogEl).toBeVisible()
      expect(
        within(dialogEl).getByRole('combobox', {
          name: 'Pilih kelas perkuliahan',
        }),
      ).toHaveValue('Algoritma dan Pemrograman - Kelas A')

      const weekNumberEl = within(dialogEl).getByLabelText(/pertemuan ke-/i)
      await user.clear(weekNumberEl)
      await user.type(weekNumberEl, '3')
      await user.click(
        within(dialogEl).getByRole('button', { name: /perbarui jadwal/i }),
      )

      await waitFor(() =>
        expect(
          updateCourseOfferingScheduleAction,
        ).toHaveBeenCalledExactlyOnceWith(schedules[0].id, {
          courseOfferingId: schedules[0].courseOffering.id,
          weekNumber: 3,
          date: schedules[0].date,
          startTime: schedules[0].startTime,
          endTime: '11:00',
          lecturerId: schedules[0].lecturer.id,
          roomId: schedules[0].room!.id,
        }),
      )
      expect(dialogEl).toBeVisible()
    })
  })

  describe('Side Effects', () => {
    it('should show loading toast and disable row action while schedule deletion is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingScheduleAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )
      const label = getScheduleLabel(schedules[0])

      await deleteSchedule(user, schedules[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${label}...`),
        ).toBeVisible(),
      )
      const actionBtn = screen.getByRole('button', { name: `Aksi ${label}` })
      expect(actionBtn).toBeDisabled()
      expect(actionBtn).toHaveTextContent('Menghapus...')

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${label}...`),
        ).not.toBeInTheDocument(),
      )
      await waitFor(() => {
        const resolvedActionBtn = screen.getByRole('button', {
          name: `Aksi ${label}`,
        })
        expect(resolvedActionBtn).not.toBeDisabled()
        expect(resolvedActionBtn).not.toHaveTextContent('Menghapus...')
      })
    })

    it('should show success toast when schedule deletion succeeds', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingScheduleAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )
      const label = getScheduleLabel(schedules[0])

      await deleteSchedule(user, schedules[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${label}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(`${label} berhasil dihapus`),
        ).toBeVisible(),
      )
    })

    it('should show error toast when schedule deletion fails', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingScheduleAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )
      const label = getScheduleLabel(schedules[0])

      await deleteSchedule(user, schedules[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${label}...`),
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

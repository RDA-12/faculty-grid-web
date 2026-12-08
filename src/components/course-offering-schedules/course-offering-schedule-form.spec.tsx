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
import {
  createCourseOfferingScheduleAction,
  updateCourseOfferingScheduleAction,
} from '@/lib/course-offering-schedules/course-offering-schedules.action'
import { createCourseOfferingAction } from '@/lib/course-offerings/course-offerings.action'
import type { ActionState } from '@/lib/common/types'
import { useQueryResultEffect } from '@/lib/common/use-query-result'
import { useCourse } from '@/lib/courses/courses.hook'
import type { CourseOfferingSchedule } from '@/lib/course-offering-schedules/course-offering-schedule.types'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import {
  CourseDeliveryType,
  CourseType,
  type Course,
} from '@/lib/courses/course.types'
import { type Lecturer } from '@/lib/lecturers/lecturer.types'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import { RoomType, type Room } from '@/lib/rooms/room.types'
import CourseOfferingScheduleForm from './course-offering-schedule-form'

vi.mock(
  '@/lib/course-offering-schedules/course-offering-schedules.action',
  () => ({
    createCourseOfferingScheduleAction: vi.fn(),
    updateCourseOfferingScheduleAction: vi.fn(),
  }),
)

vi.mock('@/lib/course-offerings/course-offerings.action', () => ({
  createCourseOfferingAction: vi.fn(),
}))

const courseOfferings: CourseOffering[] = [
  {
    id: 'offering-1',
    name: 'Kelas A',
    termId: 'term-1',
    course: {
      id: 'course-1',
      name: 'Algoritma dan Pemrograman',
    },
  },
  {
    id: 'offering-2',
    name: 'Kelas B',
    termId: 'term-1',
    course: {
      id: 'course-2',
      name: 'Struktur Data',
    },
  },
]

const terms: Term[] = [
  {
    id: 'term-1',
    academicYearId: 'ay-1',
    name: 'Semester Ganjil 2026/2027',
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    status: TermStatus.active,
  },
]

const courses: Course[] = [
  {
    id: 'course-1',
    code: 'IF101',
    name: 'Algoritma dan Pemrograman',
    credits: 3,
    semester: 1,
    courseType: CourseType.mandatory,
    deliveryType: CourseDeliveryType.theory,
    programId: 'program-1',
  },
  {
    id: 'course-2',
    code: 'IF102',
    name: 'Praktikum Struktur Data',
    credits: 2,
    semester: 2,
    courseType: CourseType.mandatory,
    deliveryType: CourseDeliveryType.labwork,
    programId: 'program-1',
  },
]

const lecturers: Lecturer[] = [
  {
    id: 'lecturer-1',
    name: 'Budi Santoso',
    displayName: 'Dr. Budi Santoso, M.T.',
    type: 'internal' as Lecturer['type'],
    programId: 'program-1',
    employmentStatus: EmploymentStatus.asn,
    rankId: 'rank-1',
    functionalTitleId: 'ft-1',
    academicDegree: AcademicDegree.doctorate,
  },
]

const rooms: Room[] = [
  {
    id: 'room-1',
    name: 'Ruang 101',
    buildingId: 'building-1',
    type: RoomType.classroom,
  },
]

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
        {
          id: 'offering-2',
          name: 'Kelas B',
          termId: 'term-1',
          course: {
            id: 'course-2',
            name: 'Struktur Data',
          },
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 2 },
    },
  }),
}))

vi.mock('@/lib/terms/terms.hook', () => ({
  useTerms: vi.fn().mockReturnValue({
    terms: {
      data: [
        {
          id: 'term-1',
          academicYearId: 'ay-1',
          name: 'Semester Ganjil 2026/2027',
          startDate: '2026-08-01',
          endDate: '2026-12-31',
          status: 'active',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
}))

vi.mock('@/lib/courses/courses.hook', () => ({
  useCourses: vi.fn().mockReturnValue({
    courses: {
      data: [
        {
          id: 'course-1',
          code: 'IF101',
          name: 'Algoritma dan Pemrograman',
          credits: 3,
          semester: 1,
          courseType: 'mandatory',
          deliveryType: 'theory',
          programId: 'program-1',
        },
        {
          id: 'course-2',
          code: 'IF102',
          name: 'Praktikum Struktur Data',
          credits: 2,
          semester: 2,
          courseType: 'mandatory',
          deliveryType: 'labwork',
          programId: 'program-1',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 2 },
    },
  }),
  useCourse: vi.fn().mockReturnValue({
    course: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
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

describe('CourseOfferingScheduleForm', () => {
  beforeEach(() => {
    vi.mocked(useCourse).mockImplementation((id) => ({
      course: courses.find((c) => c.id === id) ?? null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    }))
  })

  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat jadwal/i }))
  }

  async function toggleCreateNewOffering(user: UserEvent) {
    await user.click(
      screen.getByRole('checkbox', { name: /buat kelas perkuliahan baru/i }),
    )
  }

  async function selectCourseOffering(
    user: UserEvent,
    courseOffering: CourseOffering,
  ) {
    await user.click(
      screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
    )
    await user.click(
      screen.getByRole('option', {
        name: `${courseOffering.course.name} - ${courseOffering.name}`,
      }),
    )
  }

  async function fillNewCourseOfferingFields(user: UserEvent) {
    await user.click(screen.getByRole('combobox', { name: 'Pilih semester' }))
    await user.click(screen.getByRole('option', { name: terms[0].name }))

    await user.click(
      screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
    )
    await user.click(
      screen.getByRole('option', {
        name: `${courses[0].code} - ${courses[0].name}`,
      }),
    )

    await user.type(screen.getByLabelText(/nama kelas/i), 'Kelas A')
  }

  async function fillScheduleDetails(
    user: UserEvent,
    overrides?: {
      weekNumber?: string
      date?: string
      startTime?: string
    },
  ) {
    const weekNumberInput = screen.getByLabelText(/pertemuan ke-/i)
    await user.clear(weekNumberInput)
    await user.type(weekNumberInput, overrides?.weekNumber ?? '1')

    fireEvent.change(screen.getByLabelText(/tanggal/i), {
      target: { value: overrides?.date ?? '2026-12-08' },
    })
    fireEvent.change(screen.getByLabelText(/waktu mulai/i), {
      target: { value: overrides?.startTime ?? '08:30' },
    })

    await user.click(screen.getByRole('combobox', { name: 'Pilih dosen' }))
    await user.click(
      screen.getByRole('option', { name: lecturers[0].displayName }),
    )

    await user.click(screen.getByRole('combobox', { name: 'Pilih ruangan' }))
    await user.click(screen.getByRole('option', { name: rooms[0].name }))
  }

  describe('Render', () => {
    it('should show both sections and select-mode fields in order', () => {
      render(<CourseOfferingScheduleForm />)

      const offeringLegend = screen.getByText('Kelas Perkuliahan', {
        selector: 'legend',
      })
      const checkboxEl = screen.getByRole('checkbox', {
        name: /buat kelas perkuliahan baru/i,
      })
      const offeringCombobox = screen.getByRole('combobox', {
        name: 'Pilih kelas perkuliahan',
      })
      const scheduleLegend = screen.getByText('Detail Jadwal', {
        selector: 'legend',
      })
      const weekNumberEl = screen.getByLabelText(/pertemuan ke-/i)
      const dateEl = screen.getByLabelText(/tanggal/i)
      const startTimeEl = screen.getByLabelText(/waktu mulai/i)
      const endTimeEl = screen.getByLabelText(/waktu selesai/i)
      const lecturerEl = screen.getByRole('combobox', { name: 'Pilih dosen' })
      const roomEl = screen.getByRole('combobox', { name: 'Pilih ruangan' })
      const submitBtn = screen.getByRole('button', { name: /buat jadwal/i })

      expect(offeringLegend).toBeVisible()
      expect(checkboxEl).not.toBeChecked()
      expect(offeringCombobox).toBeVisible()
      expect(scheduleLegend).toBeVisible()
      expect(weekNumberEl).toBeVisible()
      expect(dateEl).toBeVisible()
      expect(startTimeEl).toBeVisible()
      expect(endTimeEl).toBeVisible()
      expect(endTimeEl).toHaveAttribute('readonly')
      expect(lecturerEl).toBeVisible()
      expect(roomEl).toBeVisible()
      expect(submitBtn).toBeVisible()

      expect(
        offeringCombobox.compareDocumentPosition(scheduleLegend) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(
        weekNumberEl.compareDocumentPosition(dateEl) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(
        dateEl.compareDocumentPosition(startTimeEl) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(
        startTimeEl.compareDocumentPosition(endTimeEl) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(
        endTimeEl.compareDocumentPosition(lecturerEl) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(
        lecturerEl.compareDocumentPosition(roomEl) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(
        roomEl.compareDocumentPosition(submitBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('should toggle between selecting and creating course offering when checkbox is clicked', async () => {
      const { user } = render(<CourseOfferingScheduleForm />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).toBeVisible()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih semester' }),
      ).not.toBeInTheDocument()

      await toggleCreateNewOffering(user)

      expect(
        screen.queryByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).toBeVisible()
      expect(screen.getByLabelText(/nama kelas/i)).toBeVisible()

      await toggleCreateNewOffering(user)

      expect(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).toBeVisible()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih semester' }),
      ).not.toBeInTheDocument()
    })

    it('should disable submit button and show spinner when pending', async () => {
      let resolveAction!: (
        v: ActionState<unknown, CourseOfferingSchedule>,
      ) => void
      vi.mocked(createCourseOfferingScheduleAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<CourseOfferingScheduleForm />)

      await selectCourseOffering(user, courseOfferings[0])
      await fillScheduleDetails(user)
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat jadwal/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'schedule-1',
            courseOffering: {
              id: courseOfferings[0].id,
              name: courseOfferings[0].name,
              courseId: courseOfferings[0].course.id,
              courseName: courseOfferings[0].course.name,
            },
            weekNumber: 1,
            date: '2026-12-08',
            startTime: '08:30',
            endTime: '10:00',
            lecturer: {
              id: lecturers[0].id,
              displayName: lecturers[0].displayName,
            },
            room: {
              id: rooms[0].id,
              name: rooms[0].name,
            },
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat jadwal/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation errors when submitting empty form in select mode', async () => {
      const { user } = render(<CourseOfferingScheduleForm />)

      await clickSubmit(user)

      expect(screen.getAllByText('Wajib diisi')).toHaveLength(7)
      expect(createCourseOfferingScheduleAction).not.toHaveBeenCalled()
      expect(createCourseOfferingAction).not.toHaveBeenCalled()
    })

    it('should show validation errors when submitting empty form in create-new-offering mode', async () => {
      const { user } = render(<CourseOfferingScheduleForm />)

      await toggleCreateNewOffering(user)
      await clickSubmit(user)

      expect(screen.getAllByText('Wajib diisi')).toHaveLength(9)
      expect(createCourseOfferingScheduleAction).not.toHaveBeenCalled()
      expect(createCourseOfferingAction).not.toHaveBeenCalled()
    })

    it('should auto-calculate endTime for theory and labwork courses in select and create-new-offering modes', async () => {
      const { user } = render(<CourseOfferingScheduleForm />)

      // Select mode: offering-1 -> course-1 (3 credits, theory = 150 min)
      await selectCourseOffering(user, courseOfferings[0])
      fireEvent.change(screen.getByLabelText(/waktu mulai/i), {
        target: { value: '08:30' },
      })
      await waitFor(() =>
        expect(screen.getByLabelText(/waktu selesai/i)).toHaveValue('11:00'),
      )

      // Switch to offering-2 -> course-2 (2 credits, labwork = 300 min)
      await selectCourseOffering(user, courseOfferings[1])
      await waitFor(() =>
        expect(screen.getByLabelText(/waktu selesai/i)).toHaveValue('13:30'),
      )

      // Create-new-offering mode: select course-2 (labwork) and update startTime
      await toggleCreateNewOffering(user)
      await user.click(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      )
      await user.click(
        screen.getByRole('option', {
          name: `${courses[1].code} - ${courses[1].name}`,
        }),
      )
      fireEvent.change(screen.getByLabelText(/waktu mulai/i), {
        target: { value: '10:00' },
      })
      await waitFor(() =>
        expect(screen.getByLabelText(/waktu selesai/i)).toHaveValue('15:00'),
      )
    })

    it('should show overflow error and disable submit when calculated endTime exceeds 23:59', async () => {
      const { user } = render(<CourseOfferingScheduleForm />)

      await selectCourseOffering(user, courseOfferings[0])
      fireEvent.change(screen.getByLabelText(/waktu mulai/i), {
        target: { value: '22:00' },
      })

      await waitFor(() =>
        expect(
          screen.getByText('Waktu selesai tidak boleh melewati 23:59'),
        ).toBeVisible(),
      )
      expect(screen.getByLabelText(/waktu selesai/i)).toHaveValue('')
      expect(
        screen.getByRole('button', { name: /buat jadwal/i }),
      ).toBeDisabled()
      expect(createCourseOfferingScheduleAction).not.toHaveBeenCalled()
    })

    it('should disable submit button while course metadata is loading', async () => {
      vi.mocked(useCourse).mockReturnValue({
        course: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })

      const { user } = render(<CourseOfferingScheduleForm />)
      await selectCourseOffering(user, courseOfferings[0])

      expect(
        screen.getByRole('button', { name: /buat jadwal/i }),
      ).toBeDisabled()
    })

    it('should show retryable error toast and disable submit when loading course fails', async () => {
      const refreshMock = vi.fn()
      const courseErrorResult: ActionState<null, Course> = {
        error: {
          status: 500,
          title: 'Internal error',
          detail: 'Failed to load course',
        },
      }
      vi.mocked(useCourse).mockImplementation((id, options) => {
        useQueryResultEffect(
          id ? courseErrorResult : undefined,
          false,
          refreshMock,
          options?.onResult,
        )
        return {
          course: null,
          error: id ? courseErrorResult.error! : null,
          isLoading: false,
          refresh: refreshMock,
        }
      })

      const { user } = render(<CourseOfferingScheduleForm />)
      await selectCourseOffering(user, courseOfferings[0])

      expect(
        screen.getByRole('button', { name: /buat jadwal/i }),
      ).toBeDisabled()

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Internal error')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Failed to load course')).toBeVisible()

      fireEvent.click(
        within(regionEl).getByRole('button', { name: /coba lagi/i }),
      )
      expect(refreshMock).toHaveBeenCalledOnce()
    })
  })

  describe('Interactions', () => {
    it('should call createCourseOfferingScheduleAction with selected offering and schedule fields', async () => {
      vi.mocked(createCourseOfferingScheduleAction).mockResolvedValue({
        data: {
          id: 'schedule-1',
          courseOffering: {
            id: courseOfferings[0].id,
            name: courseOfferings[0].name,
            courseId: courseOfferings[0].course.id,
            courseName: courseOfferings[0].course.name,
          },
          weekNumber: 1,
          date: '2026-12-08',
          startTime: '08:30',
          endTime: '10:00',
          lecturer: {
            id: lecturers[0].id,
            displayName: lecturers[0].displayName,
          },
          room: {
            id: rooms[0].id,
            name: rooms[0].name,
          },
        },
      })

      const { user } = render(<CourseOfferingScheduleForm />)

      await selectCourseOffering(user, courseOfferings[0])
      await fillScheduleDetails(user)
      await clickSubmit(user)

      expect(createCourseOfferingAction).not.toHaveBeenCalled()
      expect(
        createCourseOfferingScheduleAction,
      ).toHaveBeenCalledExactlyOnceWith({
        courseOfferingId: courseOfferings[0].id,
        weekNumber: 1,
        date: '2026-12-08',
        startTime: '08:30',
        endTime: '11:00',
        lecturerId: lecturers[0].id,
        roomId: rooms[0].id,
      })
    })

    it('should create course offering first then create schedule when checkbox is checked', async () => {
      vi.mocked(createCourseOfferingAction).mockResolvedValue({
        data: courseOfferings[0],
      })
      vi.mocked(createCourseOfferingScheduleAction).mockResolvedValue({
        data: {
          id: 'schedule-1',
          courseOffering: {
            id: courseOfferings[0].id,
            name: courseOfferings[0].name,
            courseId: courseOfferings[0].course.id,
            courseName: courseOfferings[0].course.name,
          },
          weekNumber: 2,
          date: '2026-12-15',
          startTime: '09:00',
          endTime: '11:30',
          lecturer: {
            id: lecturers[0].id,
            displayName: lecturers[0].displayName,
          },
          room: {
            id: rooms[0].id,
            name: rooms[0].name,
          },
        },
      })

      const { user } = render(<CourseOfferingScheduleForm />)

      await toggleCreateNewOffering(user)
      await fillNewCourseOfferingFields(user)
      await fillScheduleDetails(user, {
        weekNumber: '2',
        date: '2026-12-15',
        startTime: '09:00',
      })
      await clickSubmit(user)

      await waitFor(() =>
        expect(createCourseOfferingAction).toHaveBeenCalledExactlyOnceWith({
          termId: terms[0].id,
          courseId: courses[0].id,
          name: 'Kelas A',
        }),
      )
      expect(
        createCourseOfferingScheduleAction,
      ).toHaveBeenCalledExactlyOnceWith({
        courseOfferingId: courseOfferings[0].id,
        weekNumber: 2,
        date: '2026-12-15',
        startTime: '09:00',
        endTime: '11:30',
        lecturerId: lecturers[0].id,
        roomId: rooms[0].id,
      })
    })
  })

  describe('Side Effects', () => {
    it('should show success toast when schedule creation succeeds', async () => {
      vi.mocked(createCourseOfferingScheduleAction).mockResolvedValue({
        data: {
          id: 'schedule-1',
          courseOffering: {
            id: courseOfferings[0].id,
            name: courseOfferings[0].name,
            courseId: courseOfferings[0].course.id,
            courseName: courseOfferings[0].course.name,
          },
          weekNumber: 1,
          date: '2026-12-08',
          startTime: '08:30',
          endTime: '10:00',
          lecturer: {
            id: lecturers[0].id,
            displayName: lecturers[0].displayName,
          },
          room: {
            id: rooms[0].id,
            name: rooms[0].name,
          },
        },
      })

      const { user } = render(<CourseOfferingScheduleForm />)

      await selectCourseOffering(user, courseOfferings[0])
      await fillScheduleDetails(user)
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText('Jadwal perkuliahan berhasil dibuat'),
        ).toBeVisible(),
      )
    })

    it('should show error toast when schedule creation fails', async () => {
      vi.mocked(createCourseOfferingScheduleAction).mockResolvedValue({
        error: {
          status: 409,
          title: 'Conflict',
          detail: 'Ruangan sudah dipakai',
        },
      })

      const { user } = render(<CourseOfferingScheduleForm />)

      await selectCourseOffering(user, courseOfferings[0])
      await fillScheduleDetails(user)
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Conflict')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Ruangan sudah dipakai')).toBeVisible()
    })

    it('should show error toast and skip schedule creation when offering creation fails', async () => {
      vi.mocked(createCourseOfferingAction).mockResolvedValue({
        error: {
          status: 409,
          title: 'Offering Conflict',
          detail: 'Kelas sudah ada',
        },
      })

      const { user } = render(<CourseOfferingScheduleForm />)

      await toggleCreateNewOffering(user)
      await fillNewCourseOfferingFields(user)
      await fillScheduleDetails(user)
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Offering Conflict')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Kelas sudah ada')).toBeVisible()
      expect(createCourseOfferingScheduleAction).not.toHaveBeenCalled()
    })

    it('should switch to select mode with created offering pre-selected when offering succeeds but schedule fails', async () => {
      const createdOffering: CourseOffering = {
        id: 'created-offering-1',
        name: 'Kelas Baru',
        termId: terms[0].id,
        course: {
          id: courses[0].id,
          name: courses[0].name,
        },
      }
      vi.mocked(createCourseOfferingAction).mockResolvedValueOnce({
        data: createdOffering,
      })
      vi.mocked(createCourseOfferingScheduleAction)
        .mockResolvedValueOnce({
          error: {
            status: 409,
            title: 'Schedule Conflict',
            detail: 'Bentrok jadwal ruangan',
          },
        })
        .mockResolvedValueOnce({
          data: {
            id: 'schedule-1',
            courseOffering: {
              id: createdOffering.id,
              name: createdOffering.name,
              courseId: createdOffering.course.id,
              courseName: createdOffering.course.name,
            },
            weekNumber: 1,
            date: '2026-12-08',
            startTime: '08:30',
            endTime: '10:00',
            lecturer: {
              id: lecturers[0].id,
              displayName: lecturers[0].displayName,
            },
            room: {
              id: rooms[0].id,
              name: rooms[0].name,
            },
          },
        })

      const { user } = render(<CourseOfferingScheduleForm />)

      await toggleCreateNewOffering(user)
      await fillNewCourseOfferingFields(user)
      await fillScheduleDetails(user)
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText(`${createdOffering.name} berhasil dibuat`),
        ).toBeInTheDocument(),
      )
      expect(within(regionEl).getByText('Schedule Conflict')).toBeVisible()
      expect(within(regionEl).getByText('Bentrok jadwal ruangan')).toBeVisible()

      expect(
        screen.getByRole('checkbox', { name: /buat kelas perkuliahan baru/i }),
      ).not.toBeChecked()
      expect(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).toHaveValue(`${createdOffering.course.name} - ${createdOffering.name}`)

      // Retrying submit should only create the schedule using the created offering
      await clickSubmit(user)

      await waitFor(() =>
        expect(createCourseOfferingScheduleAction).toHaveBeenCalledTimes(2),
      )
      expect(createCourseOfferingAction).toHaveBeenCalledTimes(1)
      expect(createCourseOfferingScheduleAction).toHaveBeenLastCalledWith({
        courseOfferingId: createdOffering.id,
        weekNumber: 1,
        date: '2026-12-08',
        startTime: '08:30',
        endTime: '11:00',
        lecturerId: lecturers[0].id,
        roomId: rooms[0].id,
      })
    })
  })

  describe('Update mode', () => {
    const initialSchedule: CourseOfferingSchedule = {
      id: 'schedule-1',
      courseOffering: {
        id: courseOfferings[0].id,
        name: courseOfferings[0].name,
        courseId: courseOfferings[0].course.id,
        courseName: courseOfferings[0].course.name,
      },
      weekNumber: 1,
      date: '2026-12-08',
      startTime: '08:30',
      endTime: '10:00',
      lecturer: {
        id: lecturers[0].id,
        displayName: lecturers[0].displayName,
      },
      room: {
        id: rooms[0].id,
        name: rooms[0].name,
      },
    }

    it('should prefill fields, hide create new course offering checkbox, and show update submit label', () => {
      render(<CourseOfferingScheduleForm initialData={initialSchedule} />)

      expect(
        screen.queryByRole('checkbox', {
          name: /buat kelas perkuliahan baru/i,
        }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).toHaveValue(
        `${courseOfferings[0].course.name} - ${courseOfferings[0].name}`,
      )
      expect(screen.getByLabelText(/pertemuan ke-/i)).toHaveValue(1)
      expect(screen.getByLabelText(/tanggal/i)).toHaveValue('2026-12-08')
      expect(screen.getByLabelText(/waktu mulai/i)).toHaveValue('08:30')
      expect(screen.getByLabelText(/waktu selesai/i)).toHaveValue('11:00')
      expect(screen.getByLabelText(/waktu selesai/i)).toHaveAttribute(
        'readonly',
      )
      expect(screen.getByRole('combobox', { name: 'Pilih dosen' })).toHaveValue(
        lecturers[0].displayName,
      )
      expect(
        screen.getByRole('combobox', { name: 'Pilih ruangan' }),
      ).toHaveValue(rooms[0].name)
      expect(
        screen.getByRole('button', { name: /perbarui jadwal/i }),
      ).toBeVisible()
    })

    it('should prefill empty room when initialData.room is null and require room on submit', async () => {
      const { user } = render(
        <CourseOfferingScheduleForm
          initialData={{ ...initialSchedule, room: null }}
        />,
      )

      expect(
        screen.getByRole('combobox', { name: 'Pilih ruangan' }),
      ).toHaveValue('')

      await user.click(screen.getByRole('button', { name: /perbarui jadwal/i }))

      await waitFor(() => expect(screen.getByText('Wajib diisi')).toBeVisible())
      expect(updateCourseOfferingScheduleAction).not.toHaveBeenCalled()
    })

    it('should call updateCourseOfferingScheduleAction with edited fields on submit', async () => {
      vi.mocked(updateCourseOfferingScheduleAction).mockResolvedValueOnce({
        data: {
          ...initialSchedule,
          courseOffering: {
            id: courseOfferings[1].id,
            name: courseOfferings[1].name,
            courseId: courseOfferings[1].course.id,
            courseName: courseOfferings[1].course.name,
          },
          weekNumber: 3,
          date: '2026-12-22',
          startTime: '13:00',
          endTime: '15:00',
        },
      })

      const { user } = render(
        <CourseOfferingScheduleForm initialData={initialSchedule} />,
      )

      await selectCourseOffering(user, courseOfferings[1])
      const weekNumberInput = screen.getByLabelText(/pertemuan ke-/i)
      await user.clear(weekNumberInput)
      await user.type(weekNumberInput, '3')
      fireEvent.change(screen.getByLabelText(/tanggal/i), {
        target: { value: '2026-12-22' },
      })
      fireEvent.change(screen.getByLabelText(/waktu mulai/i), {
        target: { value: '13:00' },
      })

      await waitFor(() =>
        expect(screen.getByLabelText(/waktu selesai/i)).toHaveValue('18:00'),
      )

      await user.click(screen.getByRole('button', { name: /perbarui jadwal/i }))

      await waitFor(() =>
        expect(
          updateCourseOfferingScheduleAction,
        ).toHaveBeenCalledExactlyOnceWith(initialSchedule.id, {
          courseOfferingId: courseOfferings[1].id,
          weekNumber: 3,
          date: '2026-12-22',
          startTime: '13:00',
          endTime: '18:00',
          lecturerId: lecturers[0].id,
          roomId: rooms[0].id,
        }),
      )
      expect(createCourseOfferingScheduleAction).not.toHaveBeenCalled()
    })

    it('should disable submit button and show spinner when update is pending', async () => {
      let resolve!: (
        v: ActionState<
          Parameters<typeof updateCourseOfferingScheduleAction>[1],
          CourseOfferingSchedule
        >,
      ) => void
      vi.mocked(updateCourseOfferingScheduleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { user } = render(
        <CourseOfferingScheduleForm initialData={initialSchedule} />,
      )

      const submitBtn = screen.getByRole('button', { name: /perbarui jadwal/i })
      await user.click(submitBtn)

      await waitFor(() => expect(submitBtn).toBeDisabled())
      expect(within(submitBtn).getByRole('status')).toBeVisible()

      await act(async () => {
        resolve({ data: initialSchedule })
      })

      await waitFor(() => expect(submitBtn).not.toBeDisabled())
    })

    it('should show success toast when schedule update succeeds', async () => {
      vi.mocked(updateCourseOfferingScheduleAction).mockResolvedValueOnce({
        data: initialSchedule,
      })

      const { user } = render(
        <CourseOfferingScheduleForm initialData={initialSchedule} />,
      )

      await user.click(screen.getByRole('button', { name: /perbarui jadwal/i }))

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(regionEl).getByText('Jadwal perkuliahan berhasil diperbarui'),
        ).toBeVisible(),
      )
    })

    it('should show error toast when schedule update fails', async () => {
      vi.mocked(updateCourseOfferingScheduleAction).mockResolvedValueOnce({
        error: {
          status: 409,
          title: 'Conflict',
          detail: 'Bentrok jadwal dosen',
        },
      })

      const { user } = render(
        <CourseOfferingScheduleForm initialData={initialSchedule} />,
      )

      await user.click(screen.getByRole('button', { name: /perbarui jadwal/i }))

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Conflict')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Bentrok jadwal dosen')).toBeVisible()
    })
  })
})

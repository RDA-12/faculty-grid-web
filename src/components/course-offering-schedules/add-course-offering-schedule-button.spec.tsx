import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddCourseOfferingScheduleButton from './add-course-offering-schedule-button'

vi.mock(
  '@/lib/course-offering-schedules/course-offering-schedules.action',
  () => ({
    createCourseOfferingScheduleAction: vi.fn(),
  }),
)

vi.mock('@/lib/course-offerings/course-offerings.action', () => ({
  createCourseOfferingAction: vi.fn(),
}))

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
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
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

describe('AddCourseOfferingScheduleButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should shows add button', () => {
      render(<AddCourseOfferingScheduleButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should shows CourseOfferingScheduleForm when pressed', async () => {
      const { user } = render(<AddCourseOfferingScheduleButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah jadwal perkuliahan/i)).toBeVisible()
      expect(screen.getByTestId('CourseOfferingScheduleForm')).toBeVisible()
    })

    it('allows interaction with CourseOfferingScheduleForm', async () => {
      const { user } = render(<AddCourseOfferingScheduleButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const weekNumberInput = screen.getByLabelText(/pertemuan ke-/i)
      await user.type(weekNumberInput, '1')
      expect(weekNumberInput).toHaveValue(1)

      const checkboxEl = screen.getByRole('checkbox', {
        name: /buat kelas perkuliahan baru/i,
      })
      await user.click(checkboxEl)
      expect(checkboxEl).toBeChecked()
      expect(screen.getByLabelText(/nama kelas/i)).toBeVisible()
    })
  })
})

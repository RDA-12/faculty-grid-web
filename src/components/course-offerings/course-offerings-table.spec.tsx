import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import CourseOfferingsTable from './course-offerings-table'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import {
  deleteCourseOfferingAction,
  updateCourseOfferingAction,
} from '@/lib/course-offerings/course-offerings.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import {
  CourseDeliveryType,
  CourseType,
  type Course,
} from '@/lib/courses/course.types'

vi.mock('@/lib/course-offerings/course-offerings.action', () => ({
  createCourseOfferingAction: vi.fn(),
  deleteCourseOfferingAction: vi.fn(),
  updateCourseOfferingAction: vi.fn(),
}))

const term: Term = {
  id: 'term-0',
  academicYearId: 'ay-1',
  name: 'Semester Ganjil',
  startDate: '2026-08-01',
  endDate: '2026-12-31',
  status: TermStatus.active,
}

const course: Course = {
  id: 'course-0',
  code: 'IF101',
  name: 'Algoritma dan Pemrograman',
  credits: 3,
  semester: 1,
  courseType: CourseType.mandatory,
  deliveryType: CourseDeliveryType.theory,
  programId: 'program-1',
}

vi.mock('@/lib/terms/terms.hook', () => ({
  useTerms: vi.fn().mockReturnValue({
    terms: {
      data: [
        {
          id: 'term-0',
          academicYearId: 'ay-1',
          name: 'Semester Ganjil',
          startDate: '2026-08-01',
          endDate: '2026-12-31',
          status: 'active',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useTerm: vi.fn().mockReturnValue({
    term: {
      id: 'term-0',
      academicYearId: 'ay-1',
      name: 'Semester Ganjil',
      startDate: '2026-08-01',
      endDate: '2026-12-31',
      status: 'active',
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/courses/courses.hook', () => ({
  useCourses: vi.fn().mockReturnValue({
    courses: {
      data: [
        {
          id: 'course-0',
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
    course: {
      id: 'course-0',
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

describe('CourseOfferingsTable', () => {
  const courseOfferings: CourseOffering[] = Array.from(
    { length: 10 },
    (_, index) => ({
      id: `${index}`,
      name: `Kelas ${index}`,
      termId: `term-${index}`,
      course: {
        id: `course-${index}`,
        name: `Mata Kuliah ${index}`,
      },
    }),
  )

  async function deleteCourseOffering(
    user: UserEvent,
    courseOffering: CourseOffering,
  ) {
    // open dropdown
    await user.click(
      screen.getByRole('button', {
        name: new RegExp(courseOffering.name, 'i'),
      }),
    )
    // click delete
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus kelas perkuliahan/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    // click delete on dialog
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<CourseOfferingsTable courseOfferings={courseOfferings} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama kelas/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /mata kuliah/i }),
      ).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<CourseOfferingsTable courseOfferings={courseOfferings} />)

      for (const courseOffering of courseOfferings) {
        const row = screen.getByRole('row', {
          name: new RegExp(courseOffering.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: courseOffering.name }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: courseOffering.course.name }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when courseOfferings is empty', () => {
      render(<CourseOfferingsTable courseOfferings={[]} />)

      expect(
        screen.getByText('Belum ada kelas perkuliahan yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each course offering actions', () => {
      render(<CourseOfferingsTable courseOfferings={courseOfferings} />)

      for (const courseOffering of courseOfferings) {
        expect(
          screen.getByRole('button', {
            name: new RegExp(courseOffering.name, 'i'),
          }),
        ).toBeVisible()
      }
    })
  })

  describe('Interactions', () => {
    it('should calls deleteCourseOfferingAction when a course offering is deleted', async () => {
      const { user } = render(
        <CourseOfferingsTable courseOfferings={courseOfferings} />,
      )

      await deleteCourseOffering(user, courseOfferings[0])

      await waitFor(() =>
        expect(deleteCourseOfferingAction).toHaveBeenCalledExactlyOnceWith(
          courseOfferings[0].id,
        ),
      )
    })

    it('should open quick update dialog and call updateCourseOfferingAction keeping dialog open', async () => {
      vi.mocked(updateCourseOfferingAction).mockResolvedValue({
        data: {
          ...courseOfferings[0],
          name: 'Kelas Baru',
        },
      })
      const { user } = render(
        <CourseOfferingsTable courseOfferings={courseOfferings} />,
      )

      await user.click(
        screen.getByRole('button', {
          name: new RegExp(courseOfferings[0].name, 'i'),
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui kelas perkuliahan/i,
      })
      expect(dialogEl).toBeVisible()

      const nameEl = within(dialogEl).getByLabelText(/nama kelas/i)
      await user.clear(nameEl)
      await user.type(nameEl, 'Kelas Baru')
      await user.click(
        within(dialogEl).getByRole('button', { name: /perbarui kelas/i }),
      )

      await waitFor(() =>
        expect(updateCourseOfferingAction).toHaveBeenCalledExactlyOnceWith(
          courseOfferings[0].id,
          {
            termId: term.id,
            courseId: course.id,
            name: 'Kelas Baru',
          },
        ),
      )
      expect(dialogEl).toBeVisible()
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when one of course offerings is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <CourseOfferingsTable courseOfferings={courseOfferings} />,
      )

      await deleteCourseOffering(user, courseOfferings[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${courseOfferings[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${courseOfferings[0].name}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when one of course offerings is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <CourseOfferingsTable courseOfferings={courseOfferings} />,
      )

      await deleteCourseOffering(user, courseOfferings[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${courseOfferings[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(
            `${courseOfferings[0].name} berhasil dihapus`,
          ),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when one of course offerings is failed to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <CourseOfferingsTable courseOfferings={courseOfferings} />,
      )

      await deleteCourseOffering(user, courseOfferings[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${courseOfferings[0].name}...`),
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

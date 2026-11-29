import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import CoursesTable from './courses-table'
import { CourseType, type Course } from '@/lib/courses/course.types'
import { deleteCourseAction } from '@/lib/courses/courses.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/courses/courses.action', () => ({
  deleteCourseAction: vi.fn(),
}))

const COURSE_TYPE_LABELS: Record<CourseType, string> = {
  [CourseType.mandatory]: 'Wajib',
  [CourseType.elective]: 'Pilihan',
}

describe('CoursesTable', () => {
  const types = [CourseType.mandatory, CourseType.elective]
  const courses: Course[] = Array.from({ length: 10 }, (_, index) => ({
    id: `${index}`,
    code: `IF10${index}`,
    name: `Course ${index}`,
    credits: (index % 4) + 1,
    semester: (index % 8) + 1,
    courseType: types[index % types.length],
    programId: `program-${index}`,
  }))

  async function deleteCourse(user: UserEvent, c: Course) {
    // open dropdown
    await user.click(
      screen.getByRole('button', {
        name: `Aksi ${c.name}`,
      }),
    )
    // click delete
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus mata kuliah/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    // click delete on dialog
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<CoursesTable courses={courses} />)

      const numberHeader = screen.getByRole('columnheader', { name: /#/i })
      const codeHeader = screen.getByRole('columnheader', { name: /kode/i })
      const nameHeader = screen.getByRole('columnheader', {
        name: /nama mata kuliah/i,
      })
      const typeHeader = screen.getByRole('columnheader', { name: /jenis/i })
      const semesterCreditsHeader = screen.getByRole('columnheader', {
        name: /semester \(sks\)/i,
      })

      expect(numberHeader).toBeVisible()
      expect(codeHeader).toBeVisible()
      expect(nameHeader).toBeVisible()
      expect(typeHeader).toBeVisible()
      expect(semesterCreditsHeader).toBeVisible()

      expect(
        typeHeader.compareDocumentPosition(semesterCreditsHeader) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('should shows correct data', () => {
      render(<CoursesTable courses={courses} />)

      for (const c of courses) {
        const row = screen.getByRole('row', {
          name: new RegExp(c.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: c.code }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: c.name }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: COURSE_TYPE_LABELS[c.courseType],
          }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: `${c.semester} (${c.credits})`,
          }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when courses is empty', () => {
      render(<CoursesTable courses={[]} />)

      expect(
        screen.getByText('Belum ada mata kuliah yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each course actions', () => {
      render(<CoursesTable courses={courses} />)

      for (const c of courses) {
        expect(
          screen.getByRole('button', { name: `Aksi ${c.name}` }),
        ).toBeVisible()
      }
    })
  })

  describe('Interactions', () => {
    it('should calls deleteCourseAction when a course is deleted', async () => {
      const { user } = render(<CoursesTable courses={courses} />)

      await deleteCourse(user, courses[0])

      await waitFor(() =>
        expect(deleteCourseAction).toHaveBeenCalledExactlyOnceWith(
          courses[0].id,
        ),
      )
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when one of courses is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<CoursesTable courses={courses} />)

      await deleteCourse(user, courses[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${courses[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${courses[0].name}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when one of courses is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<CoursesTable courses={courses} />)

      await deleteCourse(user, courses[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${courses[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(`${courses[0].name} berhasil dihapus`),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when one of courses is failed to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<CoursesTable courses={courses} />)

      await deleteCourse(user, courses[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${courses[0].name}...`),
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

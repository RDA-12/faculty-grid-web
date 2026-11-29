import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import CoursesTable from './courses-table'
import { CourseType, type Course } from '@/lib/courses/course.types'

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
})

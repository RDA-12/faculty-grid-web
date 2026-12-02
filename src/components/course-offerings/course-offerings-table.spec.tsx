import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import CourseOfferingsTable from './course-offerings-table'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'

describe('CourseOfferingsTable', () => {
  const courseOfferings: CourseOffering[] = Array.from(
    { length: 10 },
    (_, index) => ({
      id: `${index}`,
      name: `Kelas ${index}`,
      termId: `term-${index}`,
      courseId: `course-${index}`,
    }),
  )

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<CourseOfferingsTable courseOfferings={courseOfferings} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama kelas/i }),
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
})

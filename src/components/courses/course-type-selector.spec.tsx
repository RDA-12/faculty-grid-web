import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import CourseTypeSelector from './course-type-selector'
import { CourseType } from '@/lib/courses/course.types'

describe('CourseTypeSelector', () => {
  const labels = ['Wajib', 'Pilihan']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<CourseTypeSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const v of labels) {
        expect(screen.getByRole('option', { name: v })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<CourseTypeSelector value={CourseType.elective} />)

      expect(screen.getByText('Pilihan')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when a course type is selected', async () => {
      let lastValue: CourseType | undefined
      const { user } = render(
        <CourseTypeSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(CourseType.mandatory)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(CourseType.elective)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<CourseType | undefined> = []
      const { user } = render(
        <CourseTypeSelector
          allowEmpty
          value={CourseType.mandatory}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(
        screen.getByRole('option', { name: 'Semua jenis mata kuliah' }),
      )

      expect(values).toEqual([undefined])
    })
  })
})

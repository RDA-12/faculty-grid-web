import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import CourseDeliveryTypeSelector from './course-delivery-type-selector'
import { CourseDeliveryType } from '@/lib/courses/course.types'

describe('CourseDeliveryTypeSelector', () => {
  const labels = ['Teori', 'Praktikum']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<CourseDeliveryTypeSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const v of labels) {
        expect(screen.getByRole('option', { name: v })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<CourseDeliveryTypeSelector value={CourseDeliveryType.labwork} />)

      expect(screen.getByText('Praktikum')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when a course delivery type is selected', async () => {
      let lastValue: CourseDeliveryType | undefined
      const { user } = render(
        <CourseDeliveryTypeSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(CourseDeliveryType.theory)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(CourseDeliveryType.labwork)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<CourseDeliveryType | undefined> = []
      const { user } = render(
        <CourseDeliveryTypeSelector
          allowEmpty
          value={CourseDeliveryType.theory}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(
        screen.getByRole('option', { name: 'Semua metode perkuliahan' }),
      )

      expect(values).toEqual([undefined])
    })
  })
})

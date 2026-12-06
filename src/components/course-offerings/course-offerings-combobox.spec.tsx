import { useCourseOfferings } from '@/lib/course-offerings/course-offerings.hook'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import CourseOfferingsCombobox from './course-offerings-combobox'

vi.mock('@/lib/course-offerings/course-offerings.hook', () => ({
  useCourseOfferings: vi.fn(),
}))

describe('CourseOfferingsCombobox', () => {
  const courseOfferings: CourseOffering[] = Array.from(
    { length: 5 },
    (_, index) => ({
      id: `${index}`,
      name: `Kelas ${index}`,
      termId: 'term-1',
      course: {
        id: `course-${index}`,
        name: `Mata Kuliah ${index}`,
      },
    }),
  )
  const useCourseOfferingsMock = vi.fn().mockReturnValue({
    courseOfferings: {
      data: courseOfferings,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(useCourseOfferings).mockImplementation(useCourseOfferingsMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<CourseOfferingsCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<CourseOfferingsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih kelas perkuliahan',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', {
          name: `${courseOfferings[0].course.name} - ${courseOfferings[0].name}`,
        }),
      )

      await waitFor(() =>
        expect(comboboxEl).toHaveValue(
          `${courseOfferings[0].course.name} - ${courseOfferings[0].name}`,
        ),
      )
    })

    it('should show controlled value when provided', () => {
      render(<CourseOfferingsCombobox value={courseOfferings[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih kelas perkuliahan',
      })
      expect(comboboxEl).toHaveValue(
        `${courseOfferings[2].course.name} - ${courseOfferings[2].name}`,
      )
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: CourseOffering = {
        id: 'outside-id',
        name: 'Kelas Luar Halaman',
        termId: 'term-1',
        course: {
          id: 'course-outside',
          name: 'Mata Kuliah Luar Halaman',
        },
      }
      render(<CourseOfferingsCombobox value={outsideValue} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).toHaveValue(`${outsideValue.course.name} - ${outsideValue.name}`)
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<CourseOfferingsCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should calls useCourseOfferings with correct search', async () => {
      const { user } = render(<CourseOfferingsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih kelas perkuliahan',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useCourseOfferingsMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
        }),
      )
    })

    it('should calls onValueChange when selected course offering is changed', async () => {
      let changedOffering: CourseOffering | null | undefined
      const { user } = render(
        <CourseOfferingsCombobox
          onValueChange={(courseOffering) => {
            changedOffering = courseOffering
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih kelas perkuliahan',
      })
      await user.click(comboboxEl)

      await user.click(
        screen.getByRole('option', {
          name: `${courseOfferings[0].course.name} - ${courseOfferings[0].name}`,
        }),
      )
      await waitFor(() =>
        expect(changedOffering).toStrictEqual(courseOfferings[0]),
      )

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', {
          name: `${courseOfferings[1].course.name} - ${courseOfferings[1].name}`,
        }),
      )
      await waitFor(() =>
        expect(changedOffering).toStrictEqual(courseOfferings[1]),
      )

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedOffering).toBeNull())
    })
  })
})

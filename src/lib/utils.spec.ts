import { describe, expect, it } from 'vitest'
import { ReadonlyURLSearchParams } from 'next/navigation'
import { CourseDeliveryType } from './courses/course.types'
import { calculateCourseEndTime, createQueryString } from './utils'

describe('createQueryString', () => {
  it('should add new params and update existing params', () => {
    const searchParams = new ReadonlyURLSearchParams({
      page: '2',
      pageSize: '10',
    })

    const result = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'search', value: 'informatika' },
    ])

    expect(result).toBe('page=1&pageSize=10&search=informatika')
  })

  it('should delete params when value is undefined or null', () => {
    const searchParams = new ReadonlyURLSearchParams({
      page: '2',
      search: 'sistem',
      facultyId: 'faculty-1',
      degreeLevel: 'bachelor',
    })

    const result = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'search', value: undefined },
      { key: 'facultyId', value: null },
    ])

    expect(result).toBe('page=1&degreeLevel=bachelor')
  })

  it('should keep empty string values when explicitly passed', () => {
    const searchParams = new ReadonlyURLSearchParams({ pageSize: '10' })

    const result = createQueryString(searchParams, [
      { key: 'search', value: '' },
    ])

    expect(result).toBe('pageSize=10&search=')
  })
})

describe('calculateCourseEndTime', () => {
  it('should add 50 minutes per credit for theory courses', () => {
    expect(calculateCourseEndTime('08:30', 3, CourseDeliveryType.theory)).toBe(
      '11:00',
    )
    expect(calculateCourseEndTime('08:00', 2, CourseDeliveryType.theory)).toBe(
      '09:40',
    )
  })

  it('should add 150 minutes per credit for labwork courses', () => {
    expect(calculateCourseEndTime('08:00', 1, CourseDeliveryType.labwork)).toBe(
      '10:30',
    )
    expect(calculateCourseEndTime('08:00', 2, CourseDeliveryType.labwork)).toBe(
      '13:00',
    )
  })

  it('should return null when calculated end time reaches or exceeds 24:00', () => {
    expect(
      calculateCourseEndTime('22:00', 3, CourseDeliveryType.theory),
    ).toBeNull()
    expect(
      calculateCourseEndTime('21:30', 1, CourseDeliveryType.labwork),
    ).toBeNull()
    expect(calculateCourseEndTime('23:09', 1, CourseDeliveryType.theory)).toBe(
      '23:59',
    )
  })

  it('should return null for invalid startTime or non-positive credits', () => {
    expect(calculateCourseEndTime('', 3, CourseDeliveryType.theory)).toBeNull()
    expect(
      calculateCourseEndTime('25:00', 3, CourseDeliveryType.theory),
    ).toBeNull()
    expect(
      calculateCourseEndTime('invalid', 3, CourseDeliveryType.theory),
    ).toBeNull()
    expect(
      calculateCourseEndTime('08:00', 0, CourseDeliveryType.theory),
    ).toBeNull()
    expect(
      calculateCourseEndTime('08:00', -1, CourseDeliveryType.labwork),
    ).toBeNull()
  })
})

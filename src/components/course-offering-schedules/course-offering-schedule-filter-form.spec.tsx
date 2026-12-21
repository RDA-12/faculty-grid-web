import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { AcademicYearStatus } from '@/lib/academic-years/academic-year.types'
import {
  useAcademicYear,
  useAcademicYears,
} from '@/lib/academic-years/academic-years.hook'
import { useCourseOfferings } from '@/lib/course-offerings/course-offerings.hook'
import { LecturerType } from '@/lib/lecturers/lecturer.types'
import { useLecturers } from '@/lib/lecturers/lecturers.hook'
import { RoomType } from '@/lib/rooms/room.types'
import { useRooms } from '@/lib/rooms/rooms.hook'
import { TermStatus } from '@/lib/terms/term.types'
import { useTerm, useTerms } from '@/lib/terms/terms.hook'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import CourseOfferingScheduleFilterForm from './course-offering-schedule-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/academic-years/academic-years.hook', () => ({
  useAcademicYears: vi.fn(),
  useAcademicYear: vi.fn(),
}))

vi.mock('@/lib/terms/terms.hook', () => ({
  useTerms: vi.fn(),
  useTerm: vi.fn(),
}))

vi.mock('@/lib/course-offerings/course-offerings.hook', () => ({
  useCourseOfferings: vi.fn(),
}))

vi.mock('@/lib/lecturers/lecturers.hook', () => ({
  useLecturers: vi.fn(),
}))

vi.mock('@/lib/rooms/rooms.hook', () => ({
  useRooms: vi.fn(),
}))

describe('CourseOfferingScheduleFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const year1 = {
    id: 'year-1',
    name: '2026/2027',
    startDate: '2026-08-01',
    endDate: '2027-07-31',
    status: AcademicYearStatus.active,
  }
  const year2 = {
    id: 'year-2',
    name: '2027/2028',
    startDate: '2027-08-01',
    endDate: '2028-07-31',
    status: AcademicYearStatus.planned,
  }
  const term1 = {
    id: 'term-1',
    academicYearId: 'year-1',
    name: 'Semester Ganjil',
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    status: TermStatus.active,
  }
  const term2 = {
    id: 'term-2',
    academicYearId: 'year-2',
    name: 'Semester Genap',
    startDate: '2028-01-01',
    endDate: '2028-06-30',
    status: TermStatus.planned,
  }
  const courseOffering1 = {
    id: 'offering-1',
    termId: 'term-1',
    name: 'Kelas A',
    course: { id: 'course-1', name: 'Algoritma dan Pemrograman' },
  }
  const lecturer1 = {
    id: 'lecturer-1',
    name: 'Budi Santoso',
    displayName: 'Dr. Budi Santoso, M.T.',
    type: LecturerType.internal,
    programId: 'program-1',
    employmentStatus: EmploymentStatus.asn,
    rankId: 'rank-1',
    functionalTitleId: 'ft-1',
    academicDegree: AcademicDegree.doctorate,
  }
  const room1 = {
    id: 'room-1',
    buildingId: 'building-1',
    name: 'Ruang 101',
    type: RoomType.classroom,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
    vi.mocked(useAcademicYears).mockReturnValue({
      academicYears: {
        data: [year1, year2],
        pagination: { page: 1, pageSize: 10, total: 2 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useAcademicYear).mockReturnValue({
      academicYear: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useTerms).mockImplementation((_initial, params) => {
      const allTerms = [term1, term2]
      const filtered = params?.academicYearId
        ? allTerms.filter((t) => t.academicYearId === params.academicYearId)
        : allTerms
      return {
        terms: {
          data: filtered,
          pagination: { page: 1, pageSize: 10, total: filtered.length },
        },
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      }
    })
    vi.mocked(useTerm).mockReturnValue({
      term: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useCourseOfferings).mockReturnValue({
      courseOfferings: {
        data: [courseOffering1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useLecturers).mockReturnValue({
      lecturers: {
        data: [lecturer1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useRooms).mockReturnValue({
      rooms: {
        data: [room1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  describe('Render', () => {
    it('should render all schedule filter fields and action buttons', () => {
      render(<CourseOfferingScheduleFilterForm />)

      expect(
        screen.getByTestId('CourseOfferingScheduleFilterForm'),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih dosen' }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih ruangan' }),
      ).toBeVisible()
      expect(screen.getByLabelText('Dari Tanggal')).toBeVisible()
      expect(screen.getByLabelText('Sampai Tanggal')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should prefill active filter values from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          termId: 'term-1',
          courseOfferingId: 'offering-1',
          lecturerId: 'lecturer-1',
          roomId: 'room-1',
          dateFrom: '2026-09-01',
          dateTo: '2026-09-30',
        }),
      )
      vi.mocked(useTerm).mockReturnValue({
        term: term1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useAcademicYear).mockReturnValue({
        academicYear: year1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<CourseOfferingScheduleFilterForm />)

      expect(useTerm).toHaveBeenCalledWith('term-1')
      expect(useAcademicYear).toHaveBeenCalledWith('year-1')
      expect(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      ).toHaveValue('2026/2027')
      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toHaveValue('Semester Ganjil')
      expect(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      ).toHaveValue('Algoritma dan Pemrograman - Kelas A')
      expect(screen.getByRole('combobox', { name: 'Pilih dosen' })).toHaveValue(
        'Dr. Budi Santoso, M.T.',
      )
      expect(
        screen.getByRole('combobox', { name: 'Pilih ruangan' }),
      ).toHaveValue('Ruang 101')
      expect(screen.getByLabelText('Dari Tanggal')).toHaveValue('2026-09-01')
      expect(screen.getByLabelText('Sampai Tanggal')).toHaveValue('2026-09-30')
    })
  })

  describe('Interactions', () => {
    it('should show validation error when dateTo is before dateFrom', async () => {
      const onComplete = vi.fn()
      const { user } = render(
        <CourseOfferingScheduleFilterForm onComplete={onComplete} />,
      )

      await user.type(screen.getByLabelText('Dari Tanggal'), '2026-09-20')
      await user.type(screen.getByLabelText('Sampai Tanggal'), '2026-09-10')
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(
        screen.getByText('Tanggal selesai tidak boleh sebelum tanggal mulai'),
      ).toBeVisible()
      expect(pushMock).not.toHaveBeenCalled()
      expect(onComplete).not.toHaveBeenCalled()
    })

    it('should update URL with selected filters, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'algoritma',
        }),
      )

      const { user } = render(
        <CourseOfferingScheduleFilterForm onComplete={onComplete} />,
      )

      await user.click(screen.getByRole('combobox', { name: 'Pilih semester' }))
      await user.click(screen.getByRole('option', { name: 'Semester Ganjil' }))

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih kelas perkuliahan' }),
      )
      await user.click(
        screen.getByRole('option', {
          name: 'Algoritma dan Pemrograman - Kelas A',
        }),
      )

      await user.click(screen.getByRole('combobox', { name: 'Pilih dosen' }))
      await user.click(
        screen.getByRole('option', { name: 'Dr. Budi Santoso, M.T.' }),
      )

      await user.click(screen.getByRole('combobox', { name: 'Pilih ruangan' }))
      await user.click(screen.getByRole('option', { name: 'Ruang 101' }))

      await user.type(screen.getByLabelText('Dari Tanggal'), '2026-09-01')
      await user.type(screen.getByLabelText('Sampai Tanggal'), '2026-09-30')

      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offering-schedules?page=1&pageSize=25&search=algoritma&termId=term-1&courseOfferingId=offering-1&lecturerId=lecturer-1&roomId=room-1&dateFrom=2026-09-01&dateTo=2026-09-30',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear only filter params, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'algoritma',
          termId: 'term-1',
          dateFrom: '2026-09-01',
        }),
      )

      const { user } = render(
        <CourseOfferingScheduleFilterForm onComplete={onComplete} />,
      )

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offering-schedules?page=1&pageSize=25&search=algoritma',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should cascade academic year selection to terms and clear mismatched term when academic year changes', async () => {
      const { user } = render(<CourseOfferingScheduleFilterForm />)

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      )
      await user.click(screen.getByRole('option', { name: '2026/2027' }))

      expect(useTerms).toHaveBeenLastCalledWith(undefined, {
        search: undefined,
        academicYearId: 'year-1',
      })

      await user.click(screen.getByRole('combobox', { name: 'Pilih semester' }))
      expect(
        screen.queryByRole('option', { name: 'Semester Genap' }),
      ).not.toBeInTheDocument()
      await user.click(screen.getByRole('option', { name: 'Semester Ganjil' }))
      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toHaveValue('Semester Ganjil')

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      )
      await user.click(screen.getByRole('option', { name: '2027/2028' }))

      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toHaveValue('')
      expect(useTerms).toHaveBeenLastCalledWith(undefined, {
        search: undefined,
        academicYearId: 'year-2',
      })
    })
  })
})

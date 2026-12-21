import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { useProgram, usePrograms } from '@/lib/programs/programs.hook'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import CourseFilterForm from './course-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn(),
  useProgram: vi.fn(),
}))

describe('CourseFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const program1 = {
    id: 'program-1',
    facultyId: 'faculty-1',
    name: 'Sistem Informasi',
    degreeLevel: ProgramDegreeLevel.bachelor,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
    vi.mocked(usePrograms).mockReturnValue({
      programs: {
        data: [program1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useProgram).mockReturnValue({
      program: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  describe('Render', () => {
    it('should render all filter fields in university scope', () => {
      render(<CourseFilterForm />)

      expect(screen.getByTestId('CourseFilterForm')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeVisible()
      expect(screen.getByLabelText('Semester')).toBeVisible()
      expect(screen.getByLabelText('Jenis Mata Kuliah')).toBeVisible()
      expect(screen.getByLabelText('Metode Perkuliahan')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should hide Program Studi field in program scope', () => {
      render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: 'program-1' }}
        >
          <CourseFilterForm />
        </DashboardScopeProvider>,
      )

      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeNull()
      expect(screen.getByLabelText('Semester')).toBeVisible()
    })

    it('should prefill active filter values from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          programId: 'program-1',
          semester: '4',
          courseType: 'mandatory',
          deliveryType: 'labwork',
        }),
      )
      vi.mocked(useProgram).mockReturnValue({
        program: program1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<CourseFilterForm />)

      expect(useProgram).toHaveBeenCalledWith('program-1')
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toHaveValue('Sistem Informasi')
      expect(screen.getByLabelText('Semester')).toHaveValue(4)
      expect(screen.getByLabelText('Jenis Mata Kuliah')).toHaveTextContent(
        'Wajib',
      )
      expect(screen.getByLabelText('Metode Perkuliahan')).toHaveTextContent(
        'Praktikum',
      )
    })
  })

  describe('Interactions', () => {
    it('should show validation error when semester is out of bounds', async () => {
      const onComplete = vi.fn()
      const { user } = render(<CourseFilterForm onComplete={onComplete} />)

      await user.type(screen.getByLabelText('Semester'), '20')
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(screen.getByText('Maksimal 16')).toBeVisible()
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

      const { user } = render(<CourseFilterForm onComplete={onComplete} />)

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      )
      await user.click(screen.getByRole('option', { name: 'Sistem Informasi' }))
      await user.type(screen.getByLabelText('Semester'), '2')
      await user.click(screen.getByLabelText('Jenis Mata Kuliah'))
      await user.click(screen.getByRole('option', { name: 'Pilihan' }))
      await user.click(screen.getByLabelText('Metode Perkuliahan'))
      await user.click(screen.getByRole('option', { name: 'Teori' }))

      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/courses?page=1&pageSize=25&search=algoritma&programId=program-1&semester=2&courseType=elective&deliveryType=theory',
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
          programId: 'program-1',
          semester: '2',
          courseType: 'mandatory',
          deliveryType: 'theory',
        }),
      )
      vi.mocked(useProgram).mockReturnValue({
        program: program1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      const { user } = render(<CourseFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/courses?page=1&pageSize=25&search=algoritma',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { useFaculties, useFaculty } from '@/lib/faculties/faculties.hook'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import ProgramFilterForm from './program-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/faculties/faculties.hook', () => ({
  useFaculties: vi.fn(),
  useFaculty: vi.fn(),
}))

describe('ProgramFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const faculty1 = { id: 'faculty-1', name: 'Fakultas Ilmu Komputer' }
  const faculty2 = { id: 'faculty-2', name: 'Fakultas Teknik' }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
    vi.mocked(useFaculties).mockReturnValue({
      faculties: {
        data: [faculty1, faculty2],
        pagination: { page: 1, pageSize: 10, total: 2 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useFaculty).mockReturnValue({
      faculty: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  describe('Render', () => {
    it('should render Fakultas and Tingkat Pendidikan fields in university scope', () => {
      render(<ProgramFilterForm />)

      expect(screen.getByTestId('ProgramFilterForm')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeVisible()
      expect(screen.getByLabelText('Tingkat Pendidikan')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should hide Fakultas field in faculty scope', () => {
      render(
        <DashboardScopeProvider
          initialScope={{ type: 'faculty', facultyId: 'faculty-1' }}
        >
          <ProgramFilterForm />
        </DashboardScopeProvider>,
      )

      expect(
        screen.queryByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeNull()
      expect(screen.getByLabelText('Tingkat Pendidikan')).toBeVisible()
    })

    it('should prefill active filter values from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          facultyId: 'faculty-1',
          degreeLevel: 'master',
        }),
      )
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculty1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<ProgramFilterForm />)

      expect(useFaculty).toHaveBeenCalledWith('faculty-1')
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toHaveValue('Fakultas Ilmu Komputer')
      expect(screen.getByLabelText('Tingkat Pendidikan')).toHaveTextContent(
        'S2 - Magister',
      )
    })
  })

  describe('Interactions', () => {
    it('should update URL with selected filters, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'sistem',
        }),
      )

      const { user } = render(<ProgramFilterForm onComplete={onComplete} />)

      const facultyCombobox = screen.getByRole('combobox', {
        name: 'Pilih fakultas',
      })
      await user.click(facultyCombobox)
      await user.click(
        screen.getByRole('option', { name: 'Fakultas Ilmu Komputer' }),
      )

      const degreeSelect = screen.getByLabelText('Tingkat Pendidikan')
      await user.click(degreeSelect)
      await user.click(screen.getByRole('option', { name: 'S1 - Sarjana' }))

      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/programs?page=1&pageSize=25&search=sistem&facultyId=faculty-1&degreeLevel=bachelor',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear only filter params, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'sistem',
          facultyId: 'faculty-1',
          degreeLevel: 'bachelor',
        }),
      )
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculty1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      const { user } = render(<ProgramFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/programs?page=1&pageSize=25&search=sistem',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})

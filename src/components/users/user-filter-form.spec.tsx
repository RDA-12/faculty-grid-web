import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { useFaculties, useFaculty } from '@/lib/faculties/faculties.hook'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { useProgram, usePrograms } from '@/lib/programs/programs.hook'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import UserFilterForm from './user-filter-form'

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

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn(),
  useProgram: vi.fn(),
}))

describe('UserFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const faculty1 = { id: 'faculty-1', name: 'Fakultas Ilmu Komputer' }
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
    vi.mocked(useFaculties).mockReturnValue({
      faculties: {
        data: [faculty1],
        pagination: { page: 1, pageSize: 10, total: 1 },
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
    it('should render Role, Fakultas, and Program Studi fields in university scope', () => {
      render(<UserFilterForm />)

      expect(screen.getByTestId('UserFilterForm')).toBeVisible()
      expect(screen.getByLabelText('Role')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeVisible()
    })

    it('should hide Fakultas and Program Studi in faculty and program scopes', () => {
      const { rerender } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'faculty', facultyId: 'faculty-1' }}
        >
          <UserFilterForm />
        </DashboardScopeProvider>,
      )

      expect(screen.getByLabelText('Role')).toBeVisible()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeNull()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeNull()

      rerender(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: 'program-1' }}
        >
          <UserFilterForm />
        </DashboardScopeProvider>,
      )

      expect(
        screen.queryByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeNull()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeNull()
    })

    it('should prefill active filter values from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          role: 'admin-faculty',
          facultyId: 'faculty-1',
          programId: 'program-1',
        }),
      )
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculty1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useProgram).mockReturnValue({
        program: program1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<UserFilterForm />)

      expect(useFaculty).toHaveBeenCalledWith('faculty-1')
      expect(useProgram).toHaveBeenCalledWith('program-1')
      expect(screen.getByLabelText('Role')).toHaveTextContent('Admin Fakultas')
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toHaveValue('Fakultas Ilmu Komputer')
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toHaveValue('Sistem Informasi')
    })
  })

  describe('Interactions', () => {
    it('should update URL with selected filters, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'admin',
        }),
      )

      const { user } = render(<UserFilterForm onComplete={onComplete} />)

      await user.click(screen.getByLabelText('Role'))
      await user.click(screen.getByRole('option', { name: 'Admin Fakultas' }))

      await user.click(screen.getByRole('combobox', { name: 'Pilih fakultas' }))
      await user.click(
        screen.getByRole('option', { name: 'Fakultas Ilmu Komputer' }),
      )

      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/users?page=1&pageSize=25&search=admin&role=admin-faculty&facultyId=faculty-1',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear only filter params, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'admin',
          role: 'admin',
          facultyId: 'faculty-1',
        }),
      )

      const { user } = render(<UserFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/users?page=1&pageSize=25&search=admin',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})

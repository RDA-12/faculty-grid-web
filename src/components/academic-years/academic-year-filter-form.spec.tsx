import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import AcademicYearFilterForm from './academic-year-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

describe('AcademicYearFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
  })

  describe('Render', () => {
    it('should render Status Tahun Akademik field and action buttons', () => {
      render(<AcademicYearFilterForm />)

      expect(screen.getByTestId('AcademicYearFilterForm')).toBeVisible()
      expect(screen.getByLabelText('Status Tahun Akademik')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should prefill active status from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          status: 'active',
        }),
      )

      render(<AcademicYearFilterForm />)

      expect(screen.getByLabelText('Status Tahun Akademik')).toHaveTextContent(
        'Aktif',
      )
    })
  })

  describe('Interactions', () => {
    it('should update URL with selected status, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: '2026',
        }),
      )

      const { user } = render(
        <AcademicYearFilterForm onComplete={onComplete} />,
      )

      await user.click(screen.getByLabelText('Status Tahun Akademik'))
      await user.click(screen.getByRole('option', { name: 'Direncanakan' }))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/academic-years?page=1&pageSize=25&search=2026&status=planned',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear status filter, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: '2026',
          status: 'archived',
        }),
      )

      const { user } = render(
        <AcademicYearFilterForm onComplete={onComplete} />,
      )

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/academic-years?page=1&pageSize=25&search=2026',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})

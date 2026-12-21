import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AcademicYearsSearchBar from './academic-years-search-bar'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

describe('AcademicYearsSearchBar', () => {
  const pushMock = vi.fn().mockReturnValue({})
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
    it('should shows search input', () => {
      render(<AcademicYearsSearchBar />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(screen.getByPlaceholderText('2026/2027')).toBeVisible()
      expect(inputEl).toHaveValue('')
    })

    it('should shows search input with default value when provided', () => {
      render(<AcademicYearsSearchBar initialParams={{ search: '2026/2027' }} />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(inputEl).toHaveValue('2026/2027')
    })

    it('should shows clear search input button', () => {
      render(<AcademicYearsSearchBar initialParams={{ search: '2026/2027' }} />)

      expect(screen.getByRole('button', { name: /hapus/i })).toBeVisible()
    })

    it('should shows filter academic year button', () => {
      render(<AcademicYearsSearchBar />)

      expect(screen.getByTestId('FilterButton')).toBeVisible()
    })

    it('should shows add academic year button', () => {
      render(<AcademicYearsSearchBar />)

      expect(screen.getByTestId('AddAcademicYearButton')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should push to correct destination when searched', async () => {
      const { user } = render(<AcademicYearsSearchBar />)

      await user.type(screen.getByLabelText(/search/i), '2026/2027')
      await user.keyboard('{Enter}')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/academic-years?pageSize=10&page=1&search=2026%2F2027',
      )
    })

    it('should clear search input and push new route when clear search button is pressed', async () => {
      const { user } = render(<AcademicYearsSearchBar />)

      await user.type(screen.getByLabelText(/search/i), '2026/2027')

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('2026/2027')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/academic-years?pageSize=10&page=1',
      )
    })

    it('should clear prefilled search input and push new route when clear search button is pressed', async () => {
      const { user } = render(
        <AcademicYearsSearchBar initialParams={{ search: '2026/2027' }} />,
      )

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('2026/2027')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/academic-years?pageSize=10&page=1',
      )
    })

    it('should preserve active filters when clearing search input', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: '2026/2027',
          status: 'active',
        }),
      )

      const { user } = render(
        <AcademicYearsSearchBar initialParams={{ search: '2026/2027' }} />,
      )

      await user.click(screen.getByRole('button', { name: /hapus/i }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/academic-years?page=1&pageSize=25&status=active',
      )
    })
  })
})

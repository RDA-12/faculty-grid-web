import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import TermsSearchBar from './terms-search-bar'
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

describe('TermsSearchBar', () => {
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
      render(<TermsSearchBar />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(screen.getByPlaceholderText('Semester Ganjil')).toBeVisible()
      expect(inputEl).toHaveValue('')
    })

    it('should shows search input with default value when provided', () => {
      render(<TermsSearchBar initialParams={{ search: 'Semester Ganjil' }} />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(inputEl).toHaveValue('Semester Ganjil')
    })

    it('should shows clear search input button', () => {
      render(<TermsSearchBar initialParams={{ search: 'Semester Ganjil' }} />)

      expect(screen.getByRole('button', { name: /hapus/i })).toBeVisible()
    })

    it('should shows filter term button', () => {
      render(<TermsSearchBar />)

      expect(screen.getByTestId('FilterButton')).toBeVisible()
    })

    it('should shows add term button', () => {
      render(<TermsSearchBar />)

      expect(screen.getByTestId('AddTermButton')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should push to correct destination when searched', async () => {
      const { user } = render(<TermsSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'Semester Ganjil')
      await user.keyboard('{Enter}')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/terms?pageSize=10&page=1&search=Semester+Ganjil',
      )
    })

    it('should clear search input and push new route when clear search button is pressed', async () => {
      const { user } = render(<TermsSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'Semester Ganjil')

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('Semester Ganjil')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/terms?pageSize=10&page=1',
      )
    })

    it('should clear prefilled search input and push new route when clear search button is pressed', async () => {
      const { user } = render(
        <TermsSearchBar initialParams={{ search: 'Semester Ganjil' }} />,
      )

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('Semester Ganjil')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/terms?pageSize=10&page=1',
      )
    })

    it('should preserve active filters when clearing search input', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'Semester Ganjil',
          academicYearId: 'year-1',
          status: 'active',
        }),
      )

      const { user } = render(
        <TermsSearchBar initialParams={{ search: 'Semester Ganjil' }} />,
      )

      await user.click(screen.getByRole('button', { name: /hapus/i }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/terms?page=1&pageSize=25&academicYearId=year-1&status=active',
      )
    })
  })
})

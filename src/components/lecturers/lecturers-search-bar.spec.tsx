import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import LecturersSearchBar from './lecturers-search-bar'
import { LecturerType } from '@/lib/lecturers/lecturer.types'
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

describe('LecturersSearchBar', () => {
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
      render(<LecturersSearchBar />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(screen.getByPlaceholderText('Budi Santoso')).toBeVisible()
      expect(inputEl).toHaveValue('')
    })

    it('should shows search input with default value when provided', () => {
      render(<LecturersSearchBar initialParams={{ search: 'budi' }} />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(inputEl).toHaveValue('budi')
    })

    it('should shows clear search input button', () => {
      render(<LecturersSearchBar initialParams={{ search: 'budi' }} />)

      expect(screen.getByRole('button', { name: /hapus/i })).toBeVisible()
    })

    it('should shows filter lecturer button', () => {
      render(<LecturersSearchBar />)

      expect(screen.getByTestId('FilterButton')).toBeVisible()
    })

    it('should shows add lecturer button', () => {
      render(<LecturersSearchBar />)

      expect(screen.getByTestId('AddLecturerButton')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should push to correct destination when searched', async () => {
      const { user } = render(<LecturersSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'budi')
      await user.keyboard('{Enter}')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/lecturers?pageSize=10&page=1&search=budi',
      )
    })

    it('should clear search input and push new route when clear search button is pressed', async () => {
      const { user } = render(<LecturersSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'budi')

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('budi')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/lecturers?pageSize=10&page=1',
      )
    })

    it('should push to guest lecturers destination when lecturerType is guest', async () => {
      const { user } = render(
        <LecturersSearchBar lecturerType={LecturerType.guest} />,
      )

      await user.type(screen.getByLabelText(/search/i), 'andi')
      await user.keyboard('{Enter}')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/guest-lecturers?pageSize=10&page=1&search=andi',
      )
    })

    it('should clear prefilled search input and push new route when clear search button is pressed', async () => {
      const { user } = render(
        <LecturersSearchBar initialParams={{ search: 'budi' }} />,
      )

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('budi')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/lecturers?pageSize=10&page=1',
      )
    })

    it('should preserve active filters when clearing search input', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'budi',
          programId: 'program-1',
          academicDegree: 'doctorate',
        }),
      )

      const { user } = render(
        <LecturersSearchBar initialParams={{ search: 'budi' }} />,
      )

      await user.click(screen.getByRole('button', { name: /hapus/i }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/lecturers?page=1&pageSize=25&programId=program-1&academicDegree=doctorate',
      )
    })
  })
})

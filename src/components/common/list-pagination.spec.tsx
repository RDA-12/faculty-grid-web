import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import { ListPagination } from './list-pagination'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

vi.mock('next/navigation', async (importOriginal) => {
  const original: object = await importOriginal()
  return {
    ...original,
    useRouter: vi.fn(),
    useSearchParams: vi.fn(),
  }
})

describe('ListPagination', () => {
  const pushMock = vi.fn().mockReturnValue({})
  const useRouterMock: unknown = {
    push: pushMock,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockImplementation(
      () => new ReadonlyURLSearchParams({ page: '2', pageSize: '10' }),
    )
  })

  describe('Render', () => {
    it('should render page size combobox and enabled prev/next links preserving existing search params', () => {
      vi.mocked(useSearchParams).mockReturnValueOnce(
        new ReadonlyURLSearchParams({
          page: '2',
          pageSize: '10',
          search: 'foo',
        }),
      )

      render(
        <ListPagination
          pagination={{ page: 2, pageSize: 10, total: 50 }}
          basePath="/dashboard/faculties"
        />,
      )

      const combobox = screen.getByRole('combobox', {
        name: /data per halaman/i,
      })
      expect(combobox).toBeVisible()
      expect(combobox).toHaveTextContent('10')
      expect(
        screen.getByRole('navigation', { name: /pagination/i }),
      ).toBeVisible()

      const prevLink = screen.getByRole('link', { name: /sebelumnya/i })
      const nextLink = screen.getByRole('link', { name: /selanjutnya/i })
      expect(prevLink).toBeVisible()
      expect(nextLink).toBeVisible()
      expect(prevLink).toHaveAttribute(
        'href',
        '/dashboard/faculties?page=1&pageSize=10&search=foo',
      )
      expect(nextLink).toHaveAttribute(
        'href',
        '/dashboard/faculties?page=3&pageSize=10&search=foo',
      )
    })

    it('should disable previous button when on the first page', () => {
      render(
        <ListPagination
          pagination={{ page: 1, pageSize: 5, total: 100 }}
          basePath="/dashboard/faculties"
        />,
      )

      expect(screen.getByRole('button', { name: /sebelumnya/i })).toBeDisabled()
      expect(screen.getByRole('link', { name: /selanjutnya/i })).toBeVisible()
    })

    it('should disable next button when on the last page', () => {
      render(
        <ListPagination
          pagination={{ page: 2, pageSize: 5, total: 10 }}
          basePath="/dashboard/faculties"
        />,
      )

      expect(screen.getByRole('link', { name: /sebelumnya/i })).toBeVisible()
      expect(
        screen.getByRole('button', { name: /selanjutnya/i }),
      ).toBeDisabled()
    })

    it('should disable both previous and next buttons when total is 0 on page 1', () => {
      render(
        <ListPagination
          pagination={{ page: 1, pageSize: 10, total: 0 }}
          basePath="/dashboard/faculties"
        />,
      )

      expect(screen.getByRole('button', { name: /sebelumnya/i })).toBeDisabled()
      expect(
        screen.getByRole('button', { name: /selanjutnya/i }),
      ).toBeDisabled()
    })

    it('should render custom pageSizeOptions when provided', async () => {
      const { user } = render(
        <ListPagination
          pagination={{ page: 1, pageSize: 15, total: 30 }}
          basePath="/dashboard/faculties"
          pageSizeOptions={[15, 30, 60]}
        />,
      )

      const combobox = screen.getByRole('combobox', {
        name: /data per halaman/i,
      })
      expect(combobox).toHaveTextContent('15')

      await user.click(combobox)

      await waitFor(() => {
        expect(
          screen.getByRole('option', { name: '15', hidden: true }),
        ).toBeVisible()
        expect(
          screen.getByRole('option', { name: '30', hidden: true }),
        ).toBeVisible()
        expect(
          screen.getByRole('option', { name: '60', hidden: true }),
        ).toBeVisible()
      })
    })
  })

  describe('Interactions', () => {
    it('should reset page to 1 and preserve query params when changing page size', async () => {
      vi.mocked(useSearchParams).mockReturnValueOnce(
        new ReadonlyURLSearchParams({
          page: '2',
          pageSize: '10',
          search: 'teknik',
        }),
      )

      const { user } = render(
        <ListPagination
          pagination={{ page: 2, pageSize: 10, total: 50 }}
          basePath="/dashboard/faculties"
        />,
      )

      const combobox = screen.getByRole('combobox', {
        name: /data per halaman/i,
      })
      await user.click(combobox)
      const optionEl = screen.getByRole('option', { name: '25', hidden: true })
      await waitFor(() => expect(optionEl).toBeVisible())
      await user.click(optionEl)

      await waitFor(() =>
        expect(pushMock).toHaveBeenCalledExactlyOnceWith(
          '/dashboard/faculties?page=1&pageSize=25&search=teknik',
        ),
      )
    })
  })
})

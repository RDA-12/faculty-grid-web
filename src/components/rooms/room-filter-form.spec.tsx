import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { useBuilding, useBuildings } from '@/lib/buildings/buildings.hook'
import RoomFilterForm from './room-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/buildings/buildings.hook', () => ({
  useBuildings: vi.fn(),
  useBuilding: vi.fn(),
}))

describe('RoomFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const building1 = { id: 'building-1', name: 'Gedung A' }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
    vi.mocked(useBuildings).mockReturnValue({
      buildings: {
        data: [building1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useBuilding).mockReturnValue({
      building: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  describe('Render', () => {
    it('should render Gedung and Jenis Ruangan fields and action buttons', () => {
      render(<RoomFilterForm />)

      expect(screen.getByTestId('RoomFilterForm')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih gedung' }),
      ).toBeVisible()
      expect(screen.getByLabelText('Jenis Ruangan')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should prefill active filter values from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          buildingId: 'building-1',
          type: 'lab',
        }),
      )
      vi.mocked(useBuilding).mockReturnValue({
        building: building1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<RoomFilterForm />)

      expect(useBuilding).toHaveBeenCalledWith('building-1')
      expect(
        screen.getByRole('combobox', { name: 'Pilih gedung' }),
      ).toHaveValue('Gedung A')
      expect(screen.getByLabelText('Jenis Ruangan')).toHaveTextContent(
        'Laboratorium',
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
          search: 'ruang',
        }),
      )

      const { user } = render(<RoomFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('combobox', { name: 'Pilih gedung' }))
      await user.click(screen.getByRole('option', { name: 'Gedung A' }))

      await user.click(screen.getByLabelText('Jenis Ruangan'))
      await user.click(screen.getByRole('option', { name: 'Ruang Kelas' }))

      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/rooms?page=1&pageSize=25&search=ruang&buildingId=building-1&type=classroom',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear only filter params, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'ruang',
          buildingId: 'building-1',
          type: 'classroom',
        }),
      )
      vi.mocked(useBuilding).mockReturnValue({
        building: building1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      const { user } = render(<RoomFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/rooms?page=1&pageSize=25&search=ruang',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})

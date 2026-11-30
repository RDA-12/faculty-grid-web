import { useBuildings } from '@/lib/buildings/buildings.hook'
import type { Building } from '@/lib/buildings/building.types'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import BuildingsCombobox from './buildings-combobox'

vi.mock('@/lib/buildings/buildings.hook', () => ({
  useBuildings: vi.fn(),
}))

describe('BuildingsCombobox', () => {
  const buildings: Building[] = Array.from({ length: 5 }, (_, index) => ({
    id: `${index}`,
    name: `Gedung ${index}`,
  }))
  const useBuildingsMock = vi.fn().mockReturnValue({
    buildings: {
      data: buildings,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(useBuildings).mockImplementation(useBuildingsMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<BuildingsCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih gedung' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<BuildingsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih gedung',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(screen.getByRole('option', { name: buildings[0].name }))

      await waitFor(() => expect(comboboxEl).toHaveValue(buildings[0].name))
    })

    it('should show controlled value when provided', () => {
      render(<BuildingsCombobox value={buildings[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih gedung',
      })
      expect(comboboxEl).toHaveValue(buildings[2].name)
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: Building = {
        id: 'outside-id',
        name: 'Gedung Luar Halaman',
      }
      render(<BuildingsCombobox value={outsideValue} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih gedung' }),
      ).toHaveValue(outsideValue.name)
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<BuildingsCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih gedung' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should calls useBuildings with correct search', async () => {
      const { user } = render(<BuildingsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih gedung',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useBuildingsMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
        }),
      )
    })

    it('should calls onValueChange when selected building is changed', async () => {
      let changedBuilding: Building | null | undefined
      const { user } = render(
        <BuildingsCombobox
          onValueChange={(b) => {
            changedBuilding = b
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih gedung',
      })
      await user.click(comboboxEl)

      await user.click(screen.getByRole('option', { name: buildings[0].name }))
      await waitFor(() => expect(changedBuilding).toStrictEqual(buildings[0]))

      await user.click(comboboxEl)
      await user.click(screen.getByRole('option', { name: buildings[1].name }))
      await waitFor(() => expect(changedBuilding).toStrictEqual(buildings[1]))

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedBuilding).toBeNull())
    })
  })
})

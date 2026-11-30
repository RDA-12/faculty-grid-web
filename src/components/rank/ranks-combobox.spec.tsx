import { useRanks } from '@/lib/rank/rank.hook'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import RanksCombobox from './ranks-combobox'

vi.mock('@/lib/rank/rank.hook', () => ({
  useRanks: vi.fn(),
}))

describe('RanksCombobox', () => {
  const ranks: Rank[] = Array.from({ length: 5 }, (_, index) => ({
    id: `${index}`,
    name: `Rank ${index}`,
    shortName: `R${index}`,
    type: RankType.asn,
  }))
  const useRanksMock = vi.fn().mockReturnValue({
    ranks: {
      data: ranks,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(useRanks).mockImplementation(useRanksMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<RanksCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<RanksCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih pangkat/golongan',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(screen.getByRole('option', { name: ranks[0].name }))

      await waitFor(() => expect(comboboxEl).toHaveValue(ranks[0].name))
    })

    it('should show controlled value when provided', () => {
      render(<RanksCombobox value={ranks[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih pangkat/golongan',
      })
      expect(comboboxEl).toHaveValue(ranks[2].name)
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: Rank = {
        id: 'outside-id',
        name: 'Pembina Utama (IV/e)',
        shortName: 'Pembina Utama IV/e',
        type: RankType.asn,
      }
      render(<RanksCombobox value={outsideValue} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toHaveValue(outsideValue.name)
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<RanksCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should calls useRanks with correct search and type filter', async () => {
      const { user } = render(<RanksCombobox type={RankType.asn} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih pangkat/golongan',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useRanksMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
          type: RankType.asn,
        }),
      )
    })

    it('should calls onValueChange when selected rank is changed', async () => {
      let changedRank: Rank | null | undefined
      const { user } = render(
        <RanksCombobox
          onValueChange={(r) => {
            changedRank = r
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih pangkat/golongan',
      })
      await user.click(comboboxEl)

      await user.click(screen.getByRole('option', { name: ranks[0].name }))
      await waitFor(() => expect(changedRank).toStrictEqual(ranks[0]))

      await user.click(comboboxEl)
      await user.click(screen.getByRole('option', { name: ranks[1].name }))
      await waitFor(() => expect(changedRank).toStrictEqual(ranks[1]))

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedRank).toBeNull())
    })
  })
})

import { useFunctionalTitles } from '@/lib/functional-titles/functional-titles.hook'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import FunctionalTitlesCombobox from './functional-titles-combobox'

vi.mock('@/lib/functional-titles/functional-titles.hook', () => ({
  useFunctionalTitles: vi.fn(),
}))

describe('FunctionalTitlesCombobox', () => {
  const functionalTitles: FunctionalTitle[] = Array.from(
    { length: 5 },
    (_, index) => ({
      id: `${index}`,
      name: `Functional Title ${index}`,
    }),
  )
  const useFunctionalTitlesMock = vi.fn().mockReturnValue({
    functionalTitles: {
      data: functionalTitles,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(useFunctionalTitles).mockImplementation(useFunctionalTitlesMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<FunctionalTitlesCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<FunctionalTitlesCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih jabatan fungsional',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', { name: functionalTitles[0].name }),
      )

      await waitFor(() =>
        expect(comboboxEl).toHaveValue(functionalTitles[0].name),
      )
    })

    it('should show controlled value when provided', () => {
      render(<FunctionalTitlesCombobox value={functionalTitles[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih jabatan fungsional',
      })
      expect(comboboxEl).toHaveValue(functionalTitles[2].name)
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: FunctionalTitle = {
        id: 'outside-id',
        name: 'Guru Besar',
      }
      render(<FunctionalTitlesCombobox value={outsideValue} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toHaveValue(outsideValue.name)
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<FunctionalTitlesCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should calls useFunctionalTitles with correct search', async () => {
      const { user } = render(<FunctionalTitlesCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih jabatan fungsional',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useFunctionalTitlesMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
        }),
      )
    })

    it('should calls onValueChange when selected functional title is changed', async () => {
      let changedFunctionalTitle: FunctionalTitle | null | undefined
      const { user } = render(
        <FunctionalTitlesCombobox
          onValueChange={(ft) => {
            changedFunctionalTitle = ft
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih jabatan fungsional',
      })
      await user.click(comboboxEl)

      await user.click(
        screen.getByRole('option', { name: functionalTitles[0].name }),
      )
      await waitFor(() =>
        expect(changedFunctionalTitle).toStrictEqual(functionalTitles[0]),
      )

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', { name: functionalTitles[1].name }),
      )
      await waitFor(() =>
        expect(changedFunctionalTitle).toStrictEqual(functionalTitles[1]),
      )

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedFunctionalTitle).toBeNull())
    })
  })
})

import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import { FilterButton } from './filter-button'

describe('FilterButton', () => {
  describe('Render', () => {
    it('should render filter button without badge when activeFilterCount is 0', () => {
      render(
        <FilterButton activeFilterCount={0}>
          <div>Filter form</div>
        </FilterButton>,
      )

      const button = screen.getByRole('button', { name: 'Filter' })
      expect(button).toBeVisible()
      expect(screen.getByTestId('FilterButton')).toBe(button)
      expect(button.querySelector('[data-slot="badge"]')).toBeNull()
    })

    it('should render badge with activeFilterCount when greater than 0', () => {
      render(
        <FilterButton activeFilterCount={2}>
          <div>Filter form</div>
        </FilterButton>,
      )

      const button = screen.getByRole('button', { name: /filter/i })
      expect(button).toBeVisible()
      const badge = button.querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('2')
    })
  })

  describe('Interactions', () => {
    it('should open dialog with default title and children when clicked', async () => {
      const { user } = render(
        <FilterButton activeFilterCount={1}>
          <div>Isi form filter</div>
        </FilterButton>,
      )

      await user.click(screen.getByTestId('FilterButton'))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByRole('heading', { name: 'Filter' })).toBeVisible()
      expect(screen.getByText('Isi form filter')).toBeVisible()
    })

    it('should render custom title and description when provided', async () => {
      const { user } = render(
        <FilterButton
          activeFilterCount={0}
          title="Filter Program Studi"
          description="Saring daftar program studi berdasarkan kriteria berikut."
        >
          <div>Isi form filter</div>
        </FilterButton>,
      )

      await user.click(screen.getByTestId('FilterButton'))

      expect(
        screen.getByRole('heading', { name: 'Filter Program Studi' }),
      ).toBeVisible()
      expect(
        screen.getByText(
          'Saring daftar program studi berdasarkan kriteria berikut.',
        ),
      ).toBeVisible()
    })

    it('should support controlled open and onOpenChange', async () => {
      const onOpenChange = vi.fn()

      function ControlledExample() {
        const [open, setOpen] = useState(false)
        return (
          <FilterButton
            activeFilterCount={1}
            open={open}
            onOpenChange={(nextOpen) => {
              setOpen(nextOpen)
              onOpenChange(nextOpen)
            }}
          >
            <div>Controlled filter content</div>
          </FilterButton>
        )
      }

      const { user } = render(<ControlledExample />)

      expect(screen.queryByRole('dialog')).toBeNull()

      await user.click(screen.getByTestId('FilterButton'))
      expect(onOpenChange).toHaveBeenLastCalledWith(true)
      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText('Controlled filter content')).toBeVisible()

      await user.click(screen.getByRole('button', { name: /close/i }))
      expect(onOpenChange).toHaveBeenLastCalledWith(false)
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })
})

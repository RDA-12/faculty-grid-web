import { useTerms } from '@/lib/terms/terms.hook'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import TermsCombobox from './terms-combobox'

vi.mock('@/lib/terms/terms.hook', () => ({
  useTerms: vi.fn(),
}))

describe('TermsCombobox', () => {
  const terms: Term[] = Array.from({ length: 5 }, (_, index) => ({
    id: `${index}`,
    academicYearId: 'ay-1',
    name: `Semester ${index}`,
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    status: TermStatus.planned,
  }))
  const useTermsMock = vi.fn().mockReturnValue({
    terms: {
      data: terms,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(useTerms).mockImplementation(useTermsMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<TermsCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<TermsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih semester',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(screen.getByRole('option', { name: terms[0].name }))

      await waitFor(() => expect(comboboxEl).toHaveValue(terms[0].name))
    })

    it('should show controlled value when provided', () => {
      render(<TermsCombobox value={terms[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih semester',
      })
      expect(comboboxEl).toHaveValue(terms[2].name)
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: Term = {
        id: 'outside-id',
        academicYearId: 'ay-1',
        name: 'Semester Luar Halaman',
        startDate: '2026-08-01',
        endDate: '2026-12-31',
        status: TermStatus.active,
      }
      render(<TermsCombobox value={outsideValue} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toHaveValue(outsideValue.name)
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<TermsCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should calls useTerms with correct search', async () => {
      const { user } = render(<TermsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih semester',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useTermsMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
        }),
      )
    })

    it('should forward academicYearId to useTerms when provided', () => {
      render(<TermsCombobox academicYearId="ay-1" />)

      expect(useTermsMock).toHaveBeenLastCalledWith(undefined, {
        search: undefined,
        academicYearId: 'ay-1',
      })
    })

    it('should calls onValueChange when selected term is changed', async () => {
      let changedTerm: Term | null | undefined
      const { user } = render(
        <TermsCombobox
          onValueChange={(term) => {
            changedTerm = term
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih semester',
      })
      await user.click(comboboxEl)

      await user.click(screen.getByRole('option', { name: terms[0].name }))
      await waitFor(() => expect(changedTerm).toStrictEqual(terms[0]))

      await user.click(comboboxEl)
      await user.click(screen.getByRole('option', { name: terms[1].name }))
      await waitFor(() => expect(changedTerm).toStrictEqual(terms[1]))

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedTerm).toBeNull())
    })
  })
})

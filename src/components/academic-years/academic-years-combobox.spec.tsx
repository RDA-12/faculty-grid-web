import { useAcademicYears } from '@/lib/academic-years/academic-years.hook'
import {
  AcademicYearStatus,
  type AcademicYear,
} from '@/lib/academic-years/academic-year.types'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import AcademicYearsCombobox from './academic-years-combobox'

vi.mock('@/lib/academic-years/academic-years.hook', () => ({
  useAcademicYears: vi.fn(),
}))

describe('AcademicYearsCombobox', () => {
  const academicYears: AcademicYear[] = Array.from(
    { length: 5 },
    (_, index) => ({
      id: `${index}`,
      name: `${2025 + index}/${2026 + index}`,
      startDate: `${2025 + index}-08-01`,
      endDate: `${2026 + index}-07-31`,
      status: AcademicYearStatus.planned,
    }),
  )
  const useAcademicYearsMock = vi.fn().mockReturnValue({
    academicYears: {
      data: academicYears,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(useAcademicYears).mockImplementation(useAcademicYearsMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<AcademicYearsCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<AcademicYearsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih tahun akademik',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', { name: academicYears[0]!.name }),
      )

      await waitFor(() =>
        expect(comboboxEl).toHaveValue(academicYears[0]!.name),
      )
    })

    it('should show controlled value when provided', () => {
      render(<AcademicYearsCombobox value={academicYears[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih tahun akademik',
      })
      expect(comboboxEl).toHaveValue(academicYears[2]!.name)
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: AcademicYear = {
        id: 'outside-id',
        name: '2099/2100',
        startDate: '2099-08-01',
        endDate: '2100-07-31',
        status: AcademicYearStatus.planned,
      }
      render(<AcademicYearsCombobox value={outsideValue} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      ).toHaveValue(outsideValue.name)
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<AcademicYearsCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })

    it('should disable input when disabled is true', () => {
      render(<AcademicYearsCombobox disabled={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      ).toBeDisabled()
    })
  })

  describe('Interactions', () => {
    it('should calls useAcademicYears with correct search', async () => {
      const { user } = render(<AcademicYearsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih tahun akademik',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useAcademicYearsMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
        }),
      )
    })

    it('should calls onValueChange when selected academic year is changed', async () => {
      let changedAcademicYear: AcademicYear | null | undefined
      const { user } = render(
        <AcademicYearsCombobox
          onValueChange={(ay) => {
            changedAcademicYear = ay
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih tahun akademik',
      })
      await user.click(comboboxEl)

      await user.click(
        screen.getByRole('option', { name: academicYears[0]!.name }),
      )
      await waitFor(() =>
        expect(changedAcademicYear).toStrictEqual(academicYears[0]),
      )

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', { name: academicYears[1]!.name }),
      )
      await waitFor(() =>
        expect(changedAcademicYear).toStrictEqual(academicYears[1]),
      )

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedAcademicYear).toBeNull())
    })
  })
})

import { usePrograms } from '@/lib/programs/programs.hook'
import { ProgramDegreeLevel, type Program } from '@/lib/programs/program.types'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import ProgramsCombobox from './programs-combobox'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn(),
}))

describe('ProgramsCombobox', () => {
  const programs: Program[] = Array.from({ length: 5 }, (_, index) => ({
    id: `${index}`,
    name: `Program ${index}`,
    facultyId: `faculty-${index}`,
    degreeLevel: ProgramDegreeLevel.bachelor,
  }))
  const useProgramsMock = vi.fn().mockReturnValue({
    programs: {
      data: programs,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(usePrograms).mockImplementation(useProgramsMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<ProgramsCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<ProgramsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih program studi',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(screen.getByRole('option', { name: programs[0].name }))

      await waitFor(() => expect(comboboxEl).toHaveValue(programs[0].name))
    })

    it('should show controlled value when provided', () => {
      render(<ProgramsCombobox value={programs[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih program studi',
      })
      expect(comboboxEl).toHaveValue(programs[2].name)
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: Program = {
        id: 'outside-id',
        name: 'Program Luar Halaman',
        facultyId: 'faculty-99',
        degreeLevel: ProgramDegreeLevel.bachelor,
      }
      render(<ProgramsCombobox value={outsideValue} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toHaveValue(outsideValue.name)
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<ProgramsCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })

    it('should hide clear button when disabled is true', () => {
      render(<ProgramsCombobox value={programs[0]} disabled={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeDisabled()
      expect(
        screen.queryByRole('button', { name: /clear/i }),
      ).not.toBeInTheDocument()
    })
  })

  describe('Interactions', () => {
    it('should filter by active facultyId when in faculty scope', async () => {
      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'faculty', facultyId: 'fac-1' }}
        >
          <ProgramsCombobox />
        </DashboardScopeProvider>,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih program studi',
      })
      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useProgramsMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
          facultyId: 'fac-1',
        }),
      )
    })

    it('should calls usePrograms with correct search', async () => {
      const { user } = render(<ProgramsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih program studi',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useProgramsMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
        }),
      )
    })

    it('should calls onValueChange when selected program is changed', async () => {
      let changedProgram: Program | null | undefined
      const { user } = render(
        <ProgramsCombobox
          onValueChange={(p) => {
            changedProgram = p
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih program studi',
      })
      await user.click(comboboxEl)

      await user.click(screen.getByRole('option', { name: programs[0].name }))
      await waitFor(() => expect(changedProgram).toStrictEqual(programs[0]))

      await user.click(comboboxEl)
      await user.click(screen.getByRole('option', { name: programs[1].name }))
      await waitFor(() => expect(changedProgram).toStrictEqual(programs[1]))

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedProgram).toBeNull())
    })
  })
})

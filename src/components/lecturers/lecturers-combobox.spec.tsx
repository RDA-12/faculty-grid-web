import { useLecturers } from '@/lib/lecturers/lecturers.hook'
import { LecturerType, type Lecturer } from '@/lib/lecturers/lecturer.types'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import LecturersCombobox from './lecturers-combobox'

vi.mock('@/lib/lecturers/lecturers.hook', () => ({
  useLecturers: vi.fn(),
}))

describe('LecturersCombobox', () => {
  const lecturers: Lecturer[] = Array.from({ length: 5 }, (_, index) => ({
    id: `${index}`,
    name: `Dosen ${index}`,
    displayName: `Dr. Dosen ${index}, M.T.`,
    type: LecturerType.internal,
    programId: 'program-1',
    employmentStatus: EmploymentStatus.asn,
    rankId: 'rank-1',
    functionalTitleId: 'ft-1',
    academicDegree: AcademicDegree.doctorate,
  }))
  const useLecturersMock = vi.fn().mockReturnValue({
    lecturers: {
      data: lecturers,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(useLecturers).mockImplementation(useLecturersMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<LecturersCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih dosen' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<LecturersCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih dosen',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', {
          name: lecturers[0].displayName,
        }),
      )

      await waitFor(() =>
        expect(comboboxEl).toHaveValue(lecturers[0].displayName),
      )
    })

    it('should show controlled value when provided', () => {
      render(<LecturersCombobox value={lecturers[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih dosen',
      })
      expect(comboboxEl).toHaveValue(lecturers[2].displayName)
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: Lecturer = {
        id: 'outside-id',
        name: 'Dosen Luar Halaman',
        displayName: 'Prof. Dosen Luar Halaman',
        programId: 'program-1',
        employmentStatus: EmploymentStatus.contract,
        rankId: null,
        functionalTitleId: null,
        academicDegree: AcademicDegree.doctorate,
        type: LecturerType.internal,
      }
      render(<LecturersCombobox value={outsideValue} />)

      expect(screen.getByRole('combobox', { name: 'Pilih dosen' })).toHaveValue(
        outsideValue.displayName,
      )
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<LecturersCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih dosen' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should calls useLecturers with correct search', async () => {
      const { user } = render(<LecturersCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih dosen',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useLecturersMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
        }),
      )
    })

    it('should calls onValueChange when selected lecturer is changed', async () => {
      let changedLecturer: Lecturer | null | undefined
      const { user } = render(
        <LecturersCombobox
          onValueChange={(lecturer) => {
            changedLecturer = lecturer
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih dosen',
      })
      await user.click(comboboxEl)

      await user.click(
        screen.getByRole('option', {
          name: lecturers[0].displayName,
        }),
      )
      await waitFor(() => expect(changedLecturer).toStrictEqual(lecturers[0]))

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', {
          name: lecturers[1].displayName,
        }),
      )
      await waitFor(() => expect(changedLecturer).toStrictEqual(lecturers[1]))

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedLecturer).toBeNull())
    })
  })
})

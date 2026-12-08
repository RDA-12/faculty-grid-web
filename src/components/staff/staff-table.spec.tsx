import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import StaffTable from './staff-table'
import type { Staff } from '@/lib/staff/staff.types'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'

describe('StaffTable', () => {
  const staff: Staff[] = [
    {
      id: 'staff-1',
      name: 'Siti Rahayu',
      displayName: 'Siti Rahayu, S.Kom.',
      facultyId: null,
      programId: null,
      employmentStatus: EmploymentStatus.asn,
      rankId: 'rank-1',
      functionalTitleId: null,
      academicDegree: AcademicDegree.bachelor,
    },
    {
      id: 'staff-2',
      name: 'Ahmad Fauzi',
      displayName: 'Ahmad Fauzi, M.T.',
      facultyId: 'faculty-1',
      programId: null,
      employmentStatus: EmploymentStatus.military,
      rankId: 'rank-2',
      functionalTitleId: 'ft-1',
      academicDegree: AcademicDegree.master,
    },
    {
      id: 'staff-3',
      name: 'Dewi Lestari',
      displayName: 'Dr. Dewi Lestari, M.Kom.',
      facultyId: null,
      programId: 'program-1',
      employmentStatus: EmploymentStatus.contract,
      rankId: null,
      functionalTitleId: null,
      academicDegree: AcademicDegree.doctorate,
    },
  ]

  describe('Render', () => {
    it('should show correct headers', () => {
      render(<StaffTable staff={staff} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /^nama$/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /unit kerja/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /status kepegawaian/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /pendidikan terakhir/i }),
      ).toBeVisible()
    })

    it('should show correct data for university, faculty, and program staff', () => {
      render(<StaffTable staff={staff} />)

      const rows = screen.getAllByRole('row').slice(1)
      expect(rows).toHaveLength(3)

      const firstRow = rows[0]!
      expect(within(firstRow).getByRole('cell', { name: '1' })).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Siti Rahayu, S.Kom.' }),
      ).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Universitas' }),
      ).toBeVisible()
      expect(within(firstRow).getByRole('cell', { name: 'ASN' })).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'S1 - Sarjana' }),
      ).toBeVisible()

      const secondRow = rows[1]!
      expect(within(secondRow).getByRole('cell', { name: '2' })).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Ahmad Fauzi, M.T.' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Fakultas' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Militer' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'S2 - Magister' }),
      ).toBeVisible()

      const thirdRow = rows[2]!
      expect(within(thirdRow).getByRole('cell', { name: '3' })).toBeVisible()
      expect(
        within(thirdRow).getByRole('cell', {
          name: 'Dr. Dewi Lestari, M.Kom.',
        }),
      ).toBeVisible()
      expect(
        within(thirdRow).getByRole('cell', { name: 'Program Studi' }),
      ).toBeVisible()
      expect(
        within(thirdRow).getByRole('cell', { name: 'Kontrak' }),
      ).toBeVisible()
      expect(
        within(thirdRow).getByRole('cell', { name: 'S3 - Doktor' }),
      ).toBeVisible()
    })

    it('should show empty state when no staff', () => {
      render(<StaffTable staff={[]} />)

      expect(
        screen.getByText('Belum ada tenaga kependidikan yang ditambahkan'),
      ).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show Lihat detail link pointing to staff detail page', async () => {
      const { user } = render(<StaffTable staff={staff} />)

      await user.click(
        screen.getByRole('button', {
          name: 'Aksi Siti Rahayu, S.Kom.',
        }),
      )

      const detailLink = screen.getByRole('menuitem', {
        name: /lihat detail/i,
      })
      expect(detailLink).toHaveAttribute('href', '/dashboard/staff/staff-1')
    })
  })
})

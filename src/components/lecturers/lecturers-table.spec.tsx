import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import LecturersTable from './lecturers-table'
import {
  AcademicDegree,
  EmploymentStatus,
  type Lecturer,
} from '@/lib/lecturers/lecturer.types'

const EMPLOYMENT_STATUS_LABELS: Record<EmploymentStatus, string> = {
  [EmploymentStatus.asn]: 'ASN',
  [EmploymentStatus.military]: 'Militer',
  [EmploymentStatus.contract]: 'Kontrak',
}

const ACADEMIC_DEGREE_LABELS: Record<AcademicDegree, string> = {
  [AcademicDegree.bachelor]: 'S1 - Sarjana',
  [AcademicDegree.master]: 'S2 - Magister',
  [AcademicDegree.doctorate]: 'S3 - Doktor',
}

describe('LecturersTable', () => {
  const statuses = [
    EmploymentStatus.asn,
    EmploymentStatus.military,
    EmploymentStatus.contract,
  ]
  const degrees = [
    AcademicDegree.bachelor,
    AcademicDegree.master,
    AcademicDegree.doctorate,
  ]
  const lecturers: Lecturer[] = Array.from({ length: 10 }, (_, index) => ({
    id: `${index}`,
    name: `Budi ${index}`,
    displayName: `Dr Budi ${index}`,
    programId: `program-${index}`,
    employmentStatus: statuses[index % statuses.length],
    rankId:
      statuses[index % statuses.length] === EmploymentStatus.contract
        ? null
        : `rank-${index}`,
    functionalTitleId: null,
    academicDegree: degrees[index % degrees.length],
  }))

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<LecturersTable lecturers={lecturers} />)

      expect(
        screen.getByRole('columnheader', { name: /nama dosen/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /status kepegawaian/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /pendidikan terakhir/i }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<LecturersTable lecturers={lecturers} />)

      for (const l of lecturers) {
        const row = screen.getByRole('row', {
          name: new RegExp(l.displayName, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: l.displayName }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: EMPLOYMENT_STATUS_LABELS[l.employmentStatus],
          }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: ACADEMIC_DEGREE_LABELS[l.academicDegree],
          }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when lecturers is empty', () => {
      render(<LecturersTable lecturers={[]} />)

      expect(screen.getByText('Belum ada dosen yang ditambahkan')).toBeVisible()
    })

    it('should shows each lecturer actions', () => {
      render(<LecturersTable lecturers={lecturers} />)

      for (const l of lecturers) {
        expect(
          screen.getByRole('button', { name: `Aksi ${l.displayName}` }),
        ).toBeVisible()
      }
    })
  })
})

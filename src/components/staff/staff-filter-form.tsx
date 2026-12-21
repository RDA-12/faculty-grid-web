'use client'

import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import type { DashboardScope } from '@/lib/common/dashboard-scope'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import type { Faculty } from '@/lib/faculties/faculty.types'
import { useFunctionalTitle } from '@/lib/functional-titles/functional-titles.hook'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import type { Program } from '@/lib/programs/program.types'
import { useProgram } from '@/lib/programs/programs.hook'
import { useRank } from '@/lib/rank/rank.hook'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import {
  AcademicDegree,
  createQueryString,
  EmploymentStatus,
} from '@/lib/utils'
import FacultiesCombobox from '../faculties/faculties-combobox'
import FunctionalTitlesCombobox from '../functional-titles/functional-titles-combobox'
import AcademicDegreeSelector from '../lecturers/academic-degree-selector'
import EmploymentStatusSelector from '../lecturers/employment-status-selector'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import ProgramsCombobox from '../programs/programs-combobox'
import RanksCombobox from '../rank/ranks-combobox'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'

type StaffFilterValues = {
  facultyId?: string
  programId?: string
  employmentStatus?: EmploymentStatus
  academicDegree?: AcademicDegree
  rankId?: string
  functionalTitleId?: string
}

type StaffFilterFormProps = {
  onComplete?: () => void
}

export function getStaffFilterParams(
  searchParams: ReadonlyURLSearchParams,
  scope: DashboardScope,
) {
  const isUniversityScope = scope.type === 'university'
  const facultyId = isUniversityScope
    ? searchParams.get('facultyId') || undefined
    : undefined
  const programId = isUniversityScope
    ? searchParams.get('programId') || undefined
    : undefined

  const employmentStatusParam = searchParams.get('employmentStatus')
  const employmentStatus = Object.values(EmploymentStatus).includes(
    employmentStatusParam as EmploymentStatus,
  )
    ? (employmentStatusParam as EmploymentStatus)
    : undefined

  const academicDegreeParam = searchParams.get('academicDegree')
  const academicDegree = Object.values(AcademicDegree).includes(
    academicDegreeParam as AcademicDegree,
  )
    ? (academicDegreeParam as AcademicDegree)
    : undefined

  const rankId = searchParams.get('rankId') || undefined
  const functionalTitleId = searchParams.get('functionalTitleId') || undefined

  return {
    facultyId,
    programId,
    employmentStatus,
    academicDegree,
    rankId,
    functionalTitleId,
    activeFilterCount:
      Number(Boolean(facultyId)) +
      Number(Boolean(programId)) +
      Number(Boolean(employmentStatus)) +
      Number(Boolean(academicDegree)) +
      Number(Boolean(rankId)) +
      Number(Boolean(functionalTitleId)),
  }
}

/**
 * Pure filter form for filtering staff members.
 */
export default function StaffFilterForm({ onComplete }: StaffFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { scope } = useDashboardScope()
  const isUniversityScope = scope.type === 'university'
  const {
    facultyId: initialFacultyId,
    programId: initialProgramId,
    employmentStatus: initialEmploymentStatus,
    academicDegree: initialAcademicDegree,
    rankId: initialRankId,
    functionalTitleId: initialFunctionalTitleId,
  } = getStaffFilterParams(searchParams, scope)

  const [selectedFaculty, setSelectedFaculty] = useState<
    Faculty | null | undefined
  >(undefined)
  const [selectedProgram, setSelectedProgram] = useState<
    Program | null | undefined
  >(undefined)
  const [selectedRank, setSelectedRank] = useState<Rank | null | undefined>(
    undefined,
  )
  const [selectedFunctionalTitle, setSelectedFunctionalTitle] = useState<
    FunctionalTitle | null | undefined
  >(undefined)

  const { faculty: initialFaculty, isLoading: isLoadingInitialFaculty } =
    useFaculty(isUniversityScope ? initialFacultyId : undefined)
  const { program: initialProgram, isLoading: isLoadingInitialProgram } =
    useProgram(isUniversityScope ? initialProgramId : undefined)
  const { rank: initialRank, isLoading: isLoadingInitialRank } =
    useRank(initialRankId)
  const {
    functionalTitle: initialFunctionalTitle,
    isLoading: isLoadingInitialFunctionalTitle,
  } = useFunctionalTitle(initialFunctionalTitleId)

  const { handleSubmit, control } = useForm<StaffFilterValues>({
    defaultValues: {
      facultyId: initialFacultyId,
      programId: initialProgramId,
      employmentStatus: initialEmploymentStatus,
      academicDegree: initialAcademicDegree,
      rankId: initialRankId,
      functionalTitleId: initialFunctionalTitleId,
    },
  })

  const watchedEmploymentStatus = useWatch({
    control,
    name: 'employmentStatus',
  })

  const rankType =
    watchedEmploymentStatus === EmploymentStatus.asn
      ? RankType.asn
      : watchedEmploymentStatus === EmploymentStatus.military
        ? RankType.military
        : undefined

  const comboboxFaculty =
    selectedFaculty !== undefined
      ? selectedFaculty
      : initialFacultyId
        ? initialFaculty
        : null
  const comboboxProgram =
    selectedProgram !== undefined
      ? selectedProgram
      : initialProgramId
        ? initialProgram
        : null
  const comboboxRank =
    selectedRank !== undefined
      ? selectedRank
      : initialRankId
        ? initialRank
        : null
  const comboboxFunctionalTitle =
    selectedFunctionalTitle !== undefined
      ? selectedFunctionalTitle
      : initialFunctionalTitleId
        ? initialFunctionalTitle
        : null

  const onSubmit = (values: StaffFilterValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      {
        key: 'facultyId',
        value: isUniversityScope ? values.facultyId || undefined : undefined,
      },
      {
        key: 'programId',
        value: isUniversityScope ? values.programId || undefined : undefined,
      },
      { key: 'employmentStatus', value: values.employmentStatus || undefined },
      { key: 'academicDegree', value: values.academicDegree || undefined },
      { key: 'rankId', value: values.rankId || undefined },
      {
        key: 'functionalTitleId',
        value: values.functionalTitleId || undefined,
      },
    ])
    router.push(`/dashboard/staff?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'facultyId', value: undefined },
      { key: 'programId', value: undefined },
      { key: 'employmentStatus', value: undefined },
      { key: 'academicDegree', value: undefined },
      { key: 'rankId', value: undefined },
      { key: 'functionalTitleId', value: undefined },
    ])
    router.push(`/dashboard/staff?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="StaffFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          {isUniversityScope && (
            <>
              <Field>
                <FieldLabel htmlFor="Pilih fakultas">Fakultas</FieldLabel>
                <Controller
                  name="facultyId"
                  control={control}
                  render={({ field }) => (
                    <FacultiesCombobox
                      value={comboboxFaculty}
                      isLoading={
                        Boolean(initialFacultyId) && isLoadingInitialFaculty
                      }
                      onValueChange={(faculty) => {
                        setSelectedFaculty(faculty ?? null)
                        field.onChange(faculty?.id ?? undefined)
                      }}
                    />
                  )}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="Pilih program studi">
                  Program Studi
                </FieldLabel>
                <Controller
                  name="programId"
                  control={control}
                  render={({ field }) => (
                    <ProgramsCombobox
                      value={comboboxProgram}
                      isLoading={
                        Boolean(initialProgramId) && isLoadingInitialProgram
                      }
                      onValueChange={(program) => {
                        setSelectedProgram(program ?? null)
                        field.onChange(program?.id ?? undefined)
                      }}
                    />
                  )}
                />
              </Field>
            </>
          )}
          <Field>
            <FieldLabel htmlFor="filter-staff-employment-status">
              Status Kepegawaian
            </FieldLabel>
            <Controller
              name="employmentStatus"
              control={control}
              render={({ field }) => (
                <EmploymentStatusSelector
                  id="filter-staff-employment-status"
                  allowEmpty
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="filter-staff-academic-degree">
              Pendidikan Terakhir
            </FieldLabel>
            <Controller
              name="academicDegree"
              control={control}
              render={({ field }) => (
                <AcademicDegreeSelector
                  id="filter-staff-academic-degree"
                  allowEmpty
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="Pilih pangkat/golongan">
              Pangkat/Golongan
            </FieldLabel>
            <Controller
              name="rankId"
              control={control}
              render={({ field }) => (
                <RanksCombobox
                  value={comboboxRank}
                  type={rankType}
                  isLoading={Boolean(initialRankId) && isLoadingInitialRank}
                  onValueChange={(rank) => {
                    setSelectedRank(rank ?? null)
                    field.onChange(rank?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="Pilih jabatan fungsional">
              Jabatan Fungsional
            </FieldLabel>
            <Controller
              name="functionalTitleId"
              control={control}
              render={({ field }) => (
                <FunctionalTitlesCombobox
                  value={comboboxFunctionalTitle}
                  isLoading={
                    Boolean(initialFunctionalTitleId) &&
                    isLoadingInitialFunctionalTitle
                  }
                  onValueChange={(functionalTitle) => {
                    setSelectedFunctionalTitle(functionalTitle ?? null)
                    field.onChange(functionalTitle?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <Field orientation="horizontal" className="justify-end gap-2">
            <Button type="button" variant="outline" onClick={onReset}>
              Reset
            </Button>
            <Button type="submit">Terapkan</Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

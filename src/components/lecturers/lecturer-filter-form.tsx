'use client'

import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { Route } from 'next'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import type { DashboardScope } from '@/lib/common/dashboard-scope'
import { useFunctionalTitle } from '@/lib/functional-titles/functional-titles.hook'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import { LecturerType } from '@/lib/lecturers/lecturer.types'
import type { Program } from '@/lib/programs/program.types'
import { useProgram } from '@/lib/programs/programs.hook'
import { useRank } from '@/lib/rank/rank.hook'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import {
  AcademicDegree,
  createQueryString,
  EmploymentStatus,
} from '@/lib/utils'
import FunctionalTitlesCombobox from '../functional-titles/functional-titles-combobox'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import ProgramsCombobox from '../programs/programs-combobox'
import RanksCombobox from '../rank/ranks-combobox'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'
import AcademicDegreeSelector from './academic-degree-selector'
import EmploymentStatusSelector from './employment-status-selector'

type LecturerFilterValues = {
  programId?: string
  employmentStatus?: EmploymentStatus
  academicDegree?: AcademicDegree
  rankId?: string
  functionalTitleId?: string
}

type LecturerFilterFormProps = {
  lecturerType?: LecturerType
  onComplete?: () => void
}

export function getLecturerFilterParams(
  searchParams: ReadonlyURLSearchParams,
  scope: DashboardScope,
  lecturerType: LecturerType = LecturerType.internal,
) {
  const academicDegreeParam = searchParams.get('academicDegree')
  const academicDegree = Object.values(AcademicDegree).includes(
    academicDegreeParam as AcademicDegree,
  )
    ? (academicDegreeParam as AcademicDegree)
    : undefined

  if (lecturerType === LecturerType.guest) {
    return {
      programId: undefined,
      employmentStatus: undefined,
      academicDegree,
      rankId: undefined,
      functionalTitleId: undefined,
      activeFilterCount: Number(Boolean(academicDegree)),
    }
  }

  const isProgramScoped = scope.type === 'program'
  const programId = isProgramScoped
    ? undefined
    : searchParams.get('programId') || undefined

  const employmentStatusParam = searchParams.get('employmentStatus')
  const employmentStatus = Object.values(EmploymentStatus).includes(
    employmentStatusParam as EmploymentStatus,
  )
    ? (employmentStatusParam as EmploymentStatus)
    : undefined

  const rankId = searchParams.get('rankId') || undefined
  const functionalTitleId = searchParams.get('functionalTitleId') || undefined

  return {
    programId,
    employmentStatus,
    academicDegree,
    rankId,
    functionalTitleId,
    activeFilterCount:
      Number(Boolean(programId)) +
      Number(Boolean(employmentStatus)) +
      Number(Boolean(academicDegree)) +
      Number(Boolean(rankId)) +
      Number(Boolean(functionalTitleId)),
  }
}

/**
 * Pure filter form for filtering internal or guest lecturers.
 */
export default function LecturerFilterForm({
  lecturerType = LecturerType.internal,
  onComplete,
}: LecturerFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { scope } = useDashboardScope()
  const isGuest = lecturerType === LecturerType.guest
  const isProgramScoped = scope.type === 'program'
  const {
    programId: initialProgramId,
    employmentStatus: initialEmploymentStatus,
    academicDegree: initialAcademicDegree,
    rankId: initialRankId,
    functionalTitleId: initialFunctionalTitleId,
  } = getLecturerFilterParams(searchParams, scope, lecturerType)

  const [selectedProgram, setSelectedProgram] = useState<
    Program | null | undefined
  >(undefined)
  const [selectedRank, setSelectedRank] = useState<Rank | null | undefined>(
    undefined,
  )
  const [selectedFunctionalTitle, setSelectedFunctionalTitle] = useState<
    FunctionalTitle | null | undefined
  >(undefined)

  const { program: initialProgram, isLoading: isLoadingInitialProgram } =
    useProgram(!isGuest && !isProgramScoped ? initialProgramId : undefined)
  const { rank: initialRank, isLoading: isLoadingInitialRank } = useRank(
    !isGuest ? initialRankId : undefined,
  )
  const {
    functionalTitle: initialFunctionalTitle,
    isLoading: isLoadingInitialFunctionalTitle,
  } = useFunctionalTitle(!isGuest ? initialFunctionalTitleId : undefined)

  const { handleSubmit, control } = useForm<LecturerFilterValues>({
    defaultValues: {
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

  const getRoute = (query: string): Route =>
    isGuest
      ? `/dashboard/guest-lecturers?${query}`
      : `/dashboard/lecturers?${query}`

  const onSubmit = (values: LecturerFilterValues) => {
    const newSearchParams = createQueryString(
      searchParams,
      isGuest
        ? [
            { key: 'page', value: '1' },
            {
              key: 'academicDegree',
              value: values.academicDegree || undefined,
            },
          ]
        : [
            { key: 'page', value: '1' },
            {
              key: 'programId',
              value: isProgramScoped
                ? undefined
                : values.programId || undefined,
            },
            {
              key: 'employmentStatus',
              value: values.employmentStatus || undefined,
            },
            {
              key: 'academicDegree',
              value: values.academicDegree || undefined,
            },
            { key: 'rankId', value: values.rankId || undefined },
            {
              key: 'functionalTitleId',
              value: values.functionalTitleId || undefined,
            },
          ],
    )
    router.push(getRoute(newSearchParams))
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(
      searchParams,
      isGuest
        ? [
            { key: 'page', value: '1' },
            { key: 'academicDegree', value: undefined },
          ]
        : [
            { key: 'page', value: '1' },
            { key: 'programId', value: undefined },
            { key: 'employmentStatus', value: undefined },
            { key: 'academicDegree', value: undefined },
            { key: 'rankId', value: undefined },
            { key: 'functionalTitleId', value: undefined },
          ],
    )
    router.push(getRoute(newSearchParams))
    onComplete?.()
  }

  return (
    <FieldSet data-testid="LecturerFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          {!isGuest && !isProgramScoped && (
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
          )}
          {!isGuest && (
            <Field>
              <FieldLabel htmlFor="filter-employment-status">
                Status Kepegawaian
              </FieldLabel>
              <Controller
                name="employmentStatus"
                control={control}
                render={({ field }) => (
                  <EmploymentStatusSelector
                    id="filter-employment-status"
                    allowEmpty
                    value={field.value}
                    onValueChange={field.onChange}
                  />
                )}
              />
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor="filter-academic-degree">
              Pendidikan Terakhir
            </FieldLabel>
            <Controller
              name="academicDegree"
              control={control}
              render={({ field }) => (
                <AcademicDegreeSelector
                  id="filter-academic-degree"
                  allowEmpty
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
          </Field>
          {!isGuest && (
            <>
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
            </>
          )}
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

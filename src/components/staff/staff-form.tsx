'use client'

import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '../ui/field'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Spinner } from '../ui/spinner'
import type { ActionState } from '@/lib/common/types'
import type { QueryResultHelpers } from '@/lib/common/use-query-result'
import { useCreateStaff, useUpdateStaff } from '@/lib/staff/staff.hook'
import {
  CreateStaffFormSchema,
  StaffUnitScope,
  UpdateStaffFormSchema,
  type CreateStaffFormValues,
} from '@/lib/staff/staff.schema'
import type { Staff } from '@/lib/staff/staff.types'
import { EmploymentStatus } from '@/lib/utils'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import type { Faculty } from '@/lib/faculties/faculty.types'
import { useProgram } from '@/lib/programs/programs.hook'
import type { Program } from '@/lib/programs/program.types'
import { useRank } from '@/lib/rank/rank.hook'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import { useFunctionalTitle } from '@/lib/functional-titles/functional-titles.hook'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import FacultiesCombobox from '../faculties/faculties-combobox'
import ProgramsCombobox from '../programs/programs-combobox'
import RanksCombobox from '../rank/ranks-combobox'
import FunctionalTitlesCombobox from '../functional-titles/functional-titles-combobox'
import AcademicDegreeSelector from '../lecturers/academic-degree-selector'
import EmploymentStatusSelector from '../lecturers/employment-status-selector'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import type { DashboardScope } from '@/lib/common/dashboard-scope'
import StaffUnitSelector from './staff-unit-selector'

type StaffFormProps = {
  initialData?: Staff
}

function showPrefillErrorToast<T>(
  res: ActionState<null, T>,
  { refresh }: QueryResultHelpers,
) {
  if (!res.error) return
  toast.error(res.error.title, {
    description: res.error.detail,
    duration: Infinity,
    position: 'top-center',
    action: {
      label: 'Coba lagi',
      onClick: () => {
        refresh()
      },
    },
  })
}

function getInitialUnitScope(
  initialData: Staff | undefined,
  scope: DashboardScope,
): StaffUnitScope {
  if (scope.type === 'program') return StaffUnitScope.program
  if (scope.type === 'faculty') {
    return initialData?.programId
      ? StaffUnitScope.program
      : StaffUnitScope.faculty
  }
  if (initialData?.facultyId) return StaffUnitScope.faculty
  if (initialData?.programId) return StaffUnitScope.program
  return StaffUnitScope.university
}

/**
 * Creates Fieldset consists of Fields to create or update staff
 */
export default function StaffForm({ initialData }: StaffFormProps) {
  const isUpdateMode = Boolean(initialData)
  const { scope } = useDashboardScope()
  const lockedFacultyId = scope.type === 'faculty' ? scope.facultyId : undefined
  const lockedProgramId = scope.type === 'program' ? scope.programId : undefined
  const isFacultyLocked = Boolean(lockedFacultyId)
  const isProgramLocked = Boolean(lockedProgramId)
  const allowedUnitScopes =
    scope.type === 'faculty'
      ? [StaffUnitScope.faculty, StaffUnitScope.program]
      : scope.type === 'program'
        ? [StaffUnitScope.program]
        : [
            StaffUnitScope.university,
            StaffUnitScope.faculty,
            StaffUnitScope.program,
          ]
  const initialUnitScope = getInitialUnitScope(initialData, scope)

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

  const {
    faculty: initialFaculty,
    error: initialFacultyError,
    isLoading: isLoadingInitialFaculty,
  } = useFaculty(lockedFacultyId ?? initialData?.facultyId, {
    onResult: isUpdateMode ? showPrefillErrorToast : undefined,
  })
  const {
    program: initialProgram,
    error: initialProgramError,
    isLoading: isLoadingInitialProgram,
  } = useProgram(lockedProgramId ?? initialData?.programId, {
    onResult: isUpdateMode ? showPrefillErrorToast : undefined,
  })
  const {
    rank: initialRank,
    error: initialRankError,
    isLoading: isLoadingInitialRank,
  } = useRank(initialData?.rankId, {
    onResult: showPrefillErrorToast,
  })
  const {
    functionalTitle: initialFunctionalTitle,
    error: initialFunctionalTitleError,
    isLoading: isLoadingInitialFunctionalTitle,
  } = useFunctionalTitle(initialData?.functionalTitleId, {
    onResult: showPrefillErrorToast,
  })

  const { createStaff, pendingCreation } = useCreateStaff((_args, data) => {
    if (data.error) {
      toast.error(data.error.title, {
        description: data.error.detail,
        duration: Infinity,
        position: 'top-center',
      })
    }
    if (data.data) {
      toast.success(`${data.data.name} berhasil dibuat`, {
        duration: Infinity,
        position: 'top-center',
      })
    }
  })

  const { updateStaff, pendingUpdate } = useUpdateStaff((_args, data) => {
    if (data.error) {
      toast.error(data.error.title, {
        description: data.error.detail,
        duration: Infinity,
        position: 'top-center',
      })
    }
    if (data.data) {
      toast.success(`${data.data.name} berhasil diperbarui`, {
        duration: Infinity,
        position: 'top-center',
      })
    }
  })

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreateStaffFormValues>({
    resolver: zodResolver(
      isUpdateMode ? UpdateStaffFormSchema : CreateStaffFormSchema,
    ),
    defaultValues: {
      name: initialData?.name ?? '',
      displayName: initialData?.displayName ?? '',
      unitScope: initialUnitScope,
      facultyId:
        initialUnitScope === StaffUnitScope.faculty
          ? (lockedFacultyId ?? initialData?.facultyId ?? null)
          : null,
      programId:
        initialUnitScope === StaffUnitScope.program
          ? (lockedProgramId ?? initialData?.programId ?? null)
          : null,
      employmentStatus: initialData?.employmentStatus ?? undefined,
      rankId: initialData?.rankId ?? null,
      functionalTitleId: initialData?.functionalTitleId ?? null,
      academicDegree: initialData?.academicDegree ?? undefined,
    },
  })

  const unitScope = useWatch({ control, name: 'unitScope' })
  const employmentStatus = useWatch({ control, name: 'employmentStatus' })
  const rankType =
    employmentStatus === EmploymentStatus.asn
      ? RankType.asn
      : employmentStatus === EmploymentStatus.military
        ? RankType.military
        : undefined

  const comboboxFaculty =
    selectedFaculty !== undefined
      ? selectedFaculty
      : isUpdateMode || isFacultyLocked
        ? initialFaculty
        : null
  const comboboxProgram =
    selectedProgram !== undefined
      ? selectedProgram
      : isUpdateMode || isProgramLocked
        ? initialProgram
        : null
  const comboboxRank =
    selectedRank !== undefined
      ? selectedRank
      : isUpdateMode
        ? initialRank
        : null
  const comboboxFunctionalTitle =
    selectedFunctionalTitle !== undefined
      ? selectedFunctionalTitle
      : isUpdateMode
        ? initialFunctionalTitle
        : null

  const isFacultyPrefillBlocked =
    isUpdateMode &&
    unitScope === StaffUnitScope.faculty &&
    (isLoadingInitialFaculty ||
      (Boolean(initialFacultyError) && selectedFaculty === undefined))
  const isProgramPrefillBlocked =
    isUpdateMode &&
    unitScope === StaffUnitScope.program &&
    (isLoadingInitialProgram ||
      (Boolean(initialProgramError) && selectedProgram === undefined))
  const isRankPrefillBlocked =
    isUpdateMode &&
    rankType !== undefined &&
    (isLoadingInitialRank ||
      (Boolean(initialRankError) && selectedRank === undefined))
  const isFunctionalTitlePrefillBlocked =
    isUpdateMode &&
    (isLoadingInitialFunctionalTitle ||
      (Boolean(initialFunctionalTitleError) &&
        selectedFunctionalTitle === undefined))
  const isPrefillBlocked =
    isFacultyPrefillBlocked ||
    isProgramPrefillBlocked ||
    isRankPrefillBlocked ||
    isFunctionalTitlePrefillBlocked
  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0

  const onSubmit = (values: CreateStaffFormValues) => {
    const { unitScope: selectedScope, ...rest } = values
    const payload = isProgramLocked
      ? {
          ...rest,
          facultyId: null,
          programId: lockedProgramId ?? null,
        }
      : {
          ...rest,
          facultyId:
            selectedScope === StaffUnitScope.faculty
              ? (lockedFacultyId ?? rest.facultyId)
              : null,
          programId:
            selectedScope === StaffUnitScope.program ? rest.programId : null,
        }
    if (initialData) {
      updateStaff(initialData.id, payload)
    } else {
      createStaff(payload)
    }
  }

  return (
    <FieldSet data-testid="StaffForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama Lengkap</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Siti Rahayu"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="displayName">Nama dengan Gelar</FieldLabel>
            <Input
              id="displayName"
              aria-invalid={!!errors?.displayName}
              placeholder="Siti Rahayu, S.Kom."
              {...register('displayName')}
            />
            {errors?.displayName && (
              <FieldError>{errors.displayName?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="unitScope">Unit Kerja</FieldLabel>
            <Controller
              name="unitScope"
              control={control}
              render={({ field }) => (
                <StaffUnitSelector
                  id="unitScope"
                  value={field.value}
                  disabled={isProgramLocked}
                  allowedScopes={allowedUnitScopes}
                  aria-invalid={!!errors?.unitScope}
                  onValueChange={(nextScope) => {
                    field.onChange(nextScope)
                    if (
                      nextScope === StaffUnitScope.faculty &&
                      lockedFacultyId
                    ) {
                      setValue('facultyId', lockedFacultyId)
                      setValue('programId', null)
                      setSelectedFaculty(undefined)
                      setSelectedProgram(null)
                    } else {
                      setValue('facultyId', null)
                      setValue('programId', null)
                      setSelectedFaculty(null)
                      setSelectedProgram(null)
                    }
                  }}
                />
              )}
            />
            {errors?.unitScope && (
              <FieldError>{errors.unitScope?.message}</FieldError>
            )}
          </Field>
          {unitScope === StaffUnitScope.faculty && (
            <Field>
              <FieldLabel htmlFor="Pilih fakultas">Fakultas</FieldLabel>
              <Controller
                name="facultyId"
                control={control}
                render={({ field }) => (
                  <FacultiesCombobox
                    value={comboboxFaculty}
                    disabled={isFacultyLocked}
                    isLoading={
                      (isUpdateMode || isFacultyLocked) &&
                      isLoadingInitialFaculty
                    }
                    onValueChange={(faculty) => {
                      setSelectedFaculty(faculty ?? null)
                      field.onChange(faculty?.id ?? null)
                    }}
                  />
                )}
              />
              {errors?.facultyId && (
                <FieldError>{errors.facultyId?.message}</FieldError>
              )}
            </Field>
          )}
          {unitScope === StaffUnitScope.program && (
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
                    disabled={isProgramLocked}
                    isLoading={
                      (isUpdateMode || isProgramLocked) &&
                      isLoadingInitialProgram
                    }
                    onValueChange={(program) => {
                      setSelectedProgram(program ?? null)
                      field.onChange(program?.id ?? null)
                    }}
                  />
                )}
              />
              {errors?.programId && (
                <FieldError>{errors.programId?.message}</FieldError>
              )}
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor="academicDegree">
              Pendidikan Terakhir
            </FieldLabel>
            <Controller
              name="academicDegree"
              control={control}
              render={({ field }) => (
                <AcademicDegreeSelector
                  id="academicDegree"
                  value={field.value ?? undefined}
                  onValueChange={field.onChange}
                />
              )}
            />
            {errors?.academicDegree && (
              <FieldError>{errors.academicDegree?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="employmentStatus">
              Status Kepegawaian
            </FieldLabel>
            <Controller
              name="employmentStatus"
              control={control}
              render={({ field }) => (
                <EmploymentStatusSelector
                  id="employmentStatus"
                  value={field.value ?? undefined}
                  onValueChange={(status) => {
                    field.onChange(status)
                    setValue('rankId', null)
                    setSelectedRank(null)
                  }}
                />
              )}
            />
            {errors?.employmentStatus && (
              <FieldError>{errors.employmentStatus?.message}</FieldError>
            )}
          </Field>
          {rankType !== undefined && (
            <Field>
              <FieldLabel htmlFor="Pilih pangkat/golongan">
                Pangkat/Golongan
              </FieldLabel>
              <Controller
                name="rankId"
                control={control}
                render={({ field }) => (
                  <RanksCombobox
                    key={rankType}
                    type={rankType}
                    value={comboboxRank}
                    isLoading={isUpdateMode && isLoadingInitialRank}
                    onValueChange={(rank) => {
                      setSelectedRank(rank ?? null)
                      field.onChange(rank?.id ?? null)
                    }}
                  />
                )}
              />
              {errors?.rankId && (
                <FieldError>{errors.rankId?.message}</FieldError>
              )}
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor="Pilih jabatan fungsional">
              Jabatan Fungsional (Opsional)
            </FieldLabel>
            <Controller
              name="functionalTitleId"
              control={control}
              render={({ field }) => (
                <FunctionalTitlesCombobox
                  value={comboboxFunctionalTitle}
                  isLoading={isUpdateMode && isLoadingInitialFunctionalTitle}
                  onValueChange={(ft) => {
                    setSelectedFunctionalTitle(ft ?? null)
                    field.onChange(ft?.id ?? null)
                  }}
                />
              )}
            />
            {errors?.functionalTitleId && (
              <FieldError>{errors.functionalTitleId?.message}</FieldError>
            )}
          </Field>
          <Field>
            <Button
              type="submit"
              disabled={isPending || isPrefillBlocked}
              icon-data="inline-left"
            >
              {isPending && <Spinner />}
              {isUpdateMode
                ? 'Perbarui tenaga kependidikan'
                : 'Buat tenaga kependidikan'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

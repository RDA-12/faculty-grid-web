'use client'

import { useState } from 'react'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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
import {
  useCreateLecturer,
  useUpdateLecturer,
} from '@/lib/lecturers/lecturers.hook'
import {
  CreateLecturerSchema,
  UpdateLecturerSchema,
  type CreateLecturerRequest,
} from '@/lib/lecturers/lecturers.schema'
import { LecturerType, type Lecturer } from '@/lib/lecturers/lecturer.types'
import { EmploymentStatus } from '@/lib/utils'
import { useProgram } from '@/lib/programs/programs.hook'
import type { Program } from '@/lib/programs/program.types'
import { useRank } from '@/lib/rank/rank.hook'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import { useFunctionalTitle } from '@/lib/functional-titles/functional-titles.hook'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import { toast } from 'sonner'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import ProgramsCombobox from '../programs/programs-combobox'
import RanksCombobox from '../rank/ranks-combobox'
import FunctionalTitlesCombobox from '../functional-titles/functional-titles-combobox'
import EmploymentStatusSelector from './employment-status-selector'
import AcademicDegreeSelector from './academic-degree-selector'

type LecturerFormProps = {
  initialData?: Lecturer
  lecturerType?: LecturerType
}

/**
 * Creates Fieldset consists of Fields to create or update lecturer
 */
export default function LecturerForm({
  initialData,
  lecturerType,
}: LecturerFormProps) {
  const isUpdateMode = Boolean(initialData)
  const resolvedType =
    initialData?.type ?? lecturerType ?? LecturerType.internal
  const isGuest = resolvedType === LecturerType.guest
  const { scope } = useDashboardScope()
  const lockedProgramId =
    !isGuest && scope.type === 'program' ? scope.programId : undefined
  const isProgramLocked = Boolean(lockedProgramId)
  const effectiveProgramId = !isGuest
    ? (lockedProgramId ?? initialData?.programId)
    : null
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
    program: initialProgram,
    error: initialProgramError,
    isLoading: isLoadingInitialProgram,
  } = useProgram(effectiveProgramId, {
    onResult: (res, { refresh }) => {
      if (!res.error || !isUpdateMode) return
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
    },
  })
  const {
    rank: initialRank,
    error: initialRankError,
    isLoading: isLoadingInitialRank,
  } = useRank(!isGuest ? initialData?.rankId : null, {
    onResult: (res, { refresh }) => {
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
    },
  })
  const {
    functionalTitle: initialFunctionalTitle,
    error: initialFunctionalTitleError,
    isLoading: isLoadingInitialFunctionalTitle,
  } = useFunctionalTitle(!isGuest ? initialData?.functionalTitleId : null, {
    onResult: (res, { refresh }) => {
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
    },
  })

  const { createLecturer, pendingCreation } = useCreateLecturer(
    (_args, data) => {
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
    },
  )
  const { updateLecturer, pendingUpdate } = useUpdateLecturer((_args, data) => {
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
  } = useForm<CreateLecturerRequest>({
    resolver: zodResolver(
      isUpdateMode ? UpdateLecturerSchema : CreateLecturerSchema,
    ),
    defaultValues: {
      name: initialData?.name ?? '',
      displayName: initialData?.displayName ?? '',
      type: resolvedType,
      programId: isGuest
        ? null
        : (lockedProgramId ?? initialData?.programId ?? ''),
      employmentStatus: isGuest
        ? null
        : (initialData?.employmentStatus ?? null),
      rankId: isGuest ? null : (initialData?.rankId ?? null),
      functionalTitleId: isGuest
        ? null
        : (initialData?.functionalTitleId ?? null),
      academicDegree: initialData?.academicDegree ?? undefined,
    },
  })

  const employmentStatus = useWatch({ control, name: 'employmentStatus' })
  const rankType =
    employmentStatus === EmploymentStatus.asn
      ? RankType.asn
      : employmentStatus === EmploymentStatus.military
        ? RankType.military
        : undefined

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

  const isProgramPrefillBlocked =
    isUpdateMode &&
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
    !isGuest &&
    (isProgramPrefillBlocked ||
      isRankPrefillBlocked ||
      isFunctionalTitlePrefillBlocked)
  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0

  const onSubmit = (data: CreateLecturerRequest) => {
    const payload: CreateLecturerRequest = isGuest
      ? {
          ...data,
          type: LecturerType.guest,
          programId: null,
          employmentStatus: null,
          rankId: null,
          functionalTitleId: null,
        }
      : {
          ...data,
          programId: lockedProgramId ?? data.programId,
          type: LecturerType.internal,
        }

    if (initialData) {
      updateLecturer(initialData.id, payload)
    } else {
      createLecturer(payload)
    }
  }

  return (
    <FieldSet data-testid="LecturerForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama Lengkap</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Budi Santoso"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="displayName">Nama dengan Gelar</FieldLabel>
            <Input
              id="displayName"
              aria-invalid={!!errors?.displayName}
              placeholder="Dr. Budi Santoso, M.T."
              {...register('displayName')}
            />
            {errors?.displayName && (
              <FieldError>{errors.displayName?.message}</FieldError>
            )}
          </Field>
          {!isGuest && (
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
                      field.onChange(program?.id ?? '')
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
          {!isGuest && (
            <>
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
                      isLoading={
                        isUpdateMode && isLoadingInitialFunctionalTitle
                      }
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
            </>
          )}
          <Field>
            <Button
              type="submit"
              disabled={isPending || isPrefillBlocked}
              icon-data="inline-left"
            >
              {isPending && <Spinner />}
              {isUpdateMode
                ? isGuest
                  ? 'Perbarui dosen tamu'
                  : 'Perbarui dosen'
                : isGuest
                  ? 'Buat dosen tamu'
                  : 'Buat dosen'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

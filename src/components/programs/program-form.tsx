'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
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
  useCreateProgram,
  useUpdateProgram,
} from '@/lib/programs/programs.hook'
import {
  CreateProgramSchema,
  UpdateProgramSchema,
  type CreateProgramRequest,
} from '@/lib/programs/programs.schema'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import type { Faculty } from '@/lib/faculties/faculty.types'
import type { Program } from '@/lib/programs/program.types'
import { toast } from 'sonner'
import FacultiesCombobox from '../faculties/faculties-combobox'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import ProgramDegreeSelector from './program-degree-selector'

type ProgramFormProps = {
  initialData?: Program
}

/**
 * Creates Fieldset consists of Fields to create or update program
 */
export default function ProgramForm({ initialData }: ProgramFormProps) {
  const isUpdateMode = Boolean(initialData)
  const { scope } = useDashboardScope()
  const lockedFacultyId = scope.type === 'faculty' ? scope.facultyId : undefined
  const isFacultyLocked = Boolean(lockedFacultyId)
  const effectiveFacultyId = lockedFacultyId ?? initialData?.facultyId
  const [selectedFaculty, setSelectedFaculty] = useState<
    Faculty | null | undefined
  >(undefined)

  const {
    faculty: initialFaculty,
    error: initialFacultyError,
    isLoading: isLoadingInitialFaculty,
  } = useFaculty(effectiveFacultyId, {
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

  const { createProgram, pendingCreation } = useCreateProgram((_args, data) => {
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

  const { updateProgram, pendingUpdate } = useUpdateProgram((_args, data) => {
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
    formState: { errors },
  } = useForm<CreateProgramRequest>({
    resolver: zodResolver(
      isUpdateMode ? UpdateProgramSchema : CreateProgramSchema,
    ),
    defaultValues: {
      name: initialData?.name ?? '',
      facultyId: lockedFacultyId ?? initialData?.facultyId ?? '',
      degreeLevel: initialData?.degreeLevel ?? undefined,
    },
  })

  const comboboxFaculty =
    selectedFaculty !== undefined
      ? selectedFaculty
      : isUpdateMode || isFacultyLocked
        ? initialFaculty
        : null
  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0
  const isPrefillBlocked =
    isUpdateMode &&
    (isLoadingInitialFaculty ||
      (Boolean(initialFacultyError) && selectedFaculty === undefined))

  const onSubmit = (data: CreateProgramRequest) => {
    const payload = lockedFacultyId
      ? { ...data, facultyId: lockedFacultyId }
      : data
    if (initialData) {
      updateProgram(initialData.id, payload)
    } else {
      createProgram(payload)
    }
  }

  return (
    <FieldSet data-testid="ProgramForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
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
                    (isUpdateMode || isFacultyLocked) && isLoadingInitialFaculty
                  }
                  onValueChange={(faculty) => {
                    setSelectedFaculty(faculty ?? null)
                    field.onChange(faculty?.id ?? '')
                  }}
                />
              )}
            />
            {errors?.facultyId && (
              <FieldError>{errors.facultyId?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="degreeLevel">Tingkat Pendidikan</FieldLabel>
            <Controller
              name="degreeLevel"
              control={control}
              render={({ field }) => (
                <ProgramDegreeSelector
                  value={field.value ?? undefined}
                  onValueChange={field.onChange}
                />
              )}
            />
            {errors?.degreeLevel && (
              <FieldError>{errors.degreeLevel?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="name">Nama Program Studi</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Sistem Informasi"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <Button
              type="submit"
              disabled={isPending || isPrefillBlocked}
              icon-data="inline-left"
            >
              {isPending && <Spinner />}
              {isUpdateMode ? 'Perbarui program' : 'Buat program'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

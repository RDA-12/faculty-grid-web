'use client'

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
import { useCreateLecturer } from '@/lib/lecturers/lecturers.hook'
import {
  CreateLecturerSchema,
  type CreateLecturerRequest,
} from '@/lib/lecturers/lecturers.schema'
import { EmploymentStatus } from '@/lib/lecturers/lecturer.types'
import { RankType } from '@/lib/rank/rank.types'
import { toast } from 'sonner'
import ProgramsCombobox from '../programs/programs-combobox'
import RanksCombobox from '../rank/ranks-combobox'
import FunctionalTitlesCombobox from '../functional-titles/functional-titles-combobox'
import EmploymentStatusSelector from './employment-status-selector'
import AcademicDegreeSelector from './academic-degree-selector'

/**
 * Creates Fieldset consists of Fields to create new lecturer
 */
export default function LecturerForm() {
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
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreateLecturerRequest>({
    resolver: zodResolver(CreateLecturerSchema),
    defaultValues: {
      name: '',
      displayName: '',
      programId: '',
      employmentStatus: undefined,
      rankId: null,
      functionalTitleId: null,
      academicDegree: undefined,
    },
  })

  const employmentStatus = useWatch({ control, name: 'employmentStatus' })
  const rankType =
    employmentStatus === EmploymentStatus.asn
      ? RankType.asn
      : employmentStatus === EmploymentStatus.military
        ? RankType.military
        : undefined

  return (
    <FieldSet data-testid="LecturerForm">
      <form onSubmit={handleSubmit(createLecturer)}>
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
          <Field>
            <FieldLabel htmlFor="Pilih program studi">Program Studi</FieldLabel>
            <Controller
              name="programId"
              control={control}
              render={({ field }) => (
                <ProgramsCombobox
                  onValueChange={(program) => {
                    field.onChange(program?.id ?? '')
                  }}
                />
              )}
            />
            {errors?.programId && (
              <FieldError>{errors.programId?.message}</FieldError>
            )}
          </Field>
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
                    onValueChange={(rank) => {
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
                  onValueChange={(ft) => {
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
              disabled={pendingCreation.length > 0}
              icon-data="inline-left"
            >
              {pendingCreation.length > 0 && <Spinner />}
              Buat dosen
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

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
import { useCreateStaff } from '@/lib/staff/staff.hook'
import {
  CreateStaffFormSchema,
  StaffUnitScope,
  type CreateStaffFormValues,
} from '@/lib/staff/staff.schema'
import { EmploymentStatus } from '@/lib/utils'
import type { Faculty } from '@/lib/faculties/faculty.types'
import type { Program } from '@/lib/programs/program.types'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import FacultiesCombobox from '../faculties/faculties-combobox'
import ProgramsCombobox from '../programs/programs-combobox'
import RanksCombobox from '../rank/ranks-combobox'
import FunctionalTitlesCombobox from '../functional-titles/functional-titles-combobox'
import AcademicDegreeSelector from '../lecturers/academic-degree-selector'
import EmploymentStatusSelector from '../lecturers/employment-status-selector'
import StaffUnitSelector from './staff-unit-selector'

/**
 * Creates Fieldset consists of Fields to create staff
 */
export default function StaffForm() {
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null)
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null)
  const [selectedRank, setSelectedRank] = useState<Rank | null>(null)
  const [selectedFunctionalTitle, setSelectedFunctionalTitle] =
    useState<FunctionalTitle | null>(null)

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

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreateStaffFormValues>({
    resolver: zodResolver(CreateStaffFormSchema),
    defaultValues: {
      name: '',
      displayName: '',
      unitScope: StaffUnitScope.university,
      facultyId: null,
      programId: null,
      employmentStatus: undefined,
      rankId: null,
      functionalTitleId: null,
      academicDegree: undefined,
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

  const isPending = pendingCreation.length > 0

  const onSubmit = (values: CreateStaffFormValues) => {
    const { unitScope: selectedScope, ...rest } = values
    createStaff({
      ...rest,
      facultyId:
        selectedScope === StaffUnitScope.faculty ? rest.facultyId : null,
      programId:
        selectedScope === StaffUnitScope.program ? rest.programId : null,
    })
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
                  aria-invalid={!!errors?.unitScope}
                  onValueChange={(scope) => {
                    field.onChange(scope)
                    setValue('facultyId', null)
                    setValue('programId', null)
                    setSelectedFaculty(null)
                    setSelectedProgram(null)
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
                    value={selectedFaculty}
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
                    value={selectedProgram}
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
                    value={selectedRank}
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
                  value={selectedFunctionalTitle}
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
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              Buat tenaga kependidikan
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

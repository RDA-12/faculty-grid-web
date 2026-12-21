'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import type { DashboardScope } from '@/lib/common/dashboard-scope'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import type { Faculty } from '@/lib/faculties/faculty.types'
import type { Program } from '@/lib/programs/program.types'
import { useProgram } from '@/lib/programs/programs.hook'
import { Role } from '@/lib/users/user.types'
import { createQueryString } from '@/lib/utils'
import FacultiesCombobox from '../faculties/faculties-combobox'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import ProgramsCombobox from '../programs/programs-combobox'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'
import UserRoleSelector from './user-role-selector'

type UserFilterValues = {
  role?: Role
  facultyId?: string
  programId?: string
}

type UserFilterFormProps = {
  onComplete?: () => void
}

export function getUserFilterParams(
  searchParams: ReadonlyURLSearchParams,
  scope: DashboardScope,
) {
  const isUniversityScope = scope.type === 'university'
  const roleParam = searchParams.get('role')
  const role = Object.values(Role).includes(roleParam as Role)
    ? (roleParam as Role)
    : undefined

  const facultyId = isUniversityScope
    ? searchParams.get('facultyId') || undefined
    : undefined
  const programId = isUniversityScope
    ? searchParams.get('programId') || undefined
    : undefined

  return {
    role,
    facultyId,
    programId,
    activeFilterCount:
      Number(Boolean(role)) +
      Number(Boolean(facultyId)) +
      Number(Boolean(programId)),
  }
}

/**
 * Pure filter form for filtering users by role, faculty, and program.
 */
export default function UserFilterForm({ onComplete }: UserFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { scope } = useDashboardScope()
  const isUniversityScope = scope.type === 'university'
  const {
    role: initialRole,
    facultyId: initialFacultyId,
    programId: initialProgramId,
  } = getUserFilterParams(searchParams, scope)

  const [selectedFaculty, setSelectedFaculty] = useState<
    Faculty | null | undefined
  >(undefined)
  const [selectedProgram, setSelectedProgram] = useState<
    Program | null | undefined
  >(undefined)

  const { faculty: initialFaculty, isLoading: isLoadingInitialFaculty } =
    useFaculty(isUniversityScope ? initialFacultyId : undefined)
  const { program: initialProgram, isLoading: isLoadingInitialProgram } =
    useProgram(isUniversityScope ? initialProgramId : undefined)

  const { handleSubmit, control } = useForm<UserFilterValues>({
    defaultValues: {
      role: initialRole,
      facultyId: initialFacultyId,
      programId: initialProgramId,
    },
  })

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

  const onSubmit = (values: UserFilterValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'role', value: values.role || undefined },
      {
        key: 'facultyId',
        value: isUniversityScope ? values.facultyId || undefined : undefined,
      },
      {
        key: 'programId',
        value: isUniversityScope ? values.programId || undefined : undefined,
      },
    ])
    router.push(`/dashboard/users?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'role', value: undefined },
      { key: 'facultyId', value: undefined },
      { key: 'programId', value: undefined },
    ])
    router.push(`/dashboard/users?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="UserFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="filter-user-role">Role</FieldLabel>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <UserRoleSelector
                  id="filter-user-role"
                  allowEmpty
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
          </Field>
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

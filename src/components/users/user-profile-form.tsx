'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
  type FieldArrayWithId,
  type FieldErrors,
  type UseFormSetValue,
} from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { CircleX, Plus, Trash2 } from 'lucide-react'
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
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '../ui/empty'
import {
  useCurrentUser,
  useUpdateCurrentUser,
  useUpdateUser,
} from '@/lib/users/users.hook'
import type { GetCurrentUserQueryResult } from '@/lib/users/users.query'
import {
  UpdateCurrentUserSchema,
  UpdateUserSchema,
  type UpdateCurrentUserRequest,
  type UpdateUserRequest,
} from '@/lib/users/users.schema'
import { Role, type User, type UserRole } from '@/lib/users/user.types'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import type { Faculty } from '@/lib/faculties/faculty.types'
import { useProgram } from '@/lib/programs/programs.hook'
import type { Program } from '@/lib/programs/program.types'
import UserRoleSelector from './user-role-selector'
import FacultiesCombobox from '../faculties/faculties-combobox'
import ProgramsCombobox from '../programs/programs-combobox'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import type { DashboardScope } from '@/lib/common/dashboard-scope'

const ROLE_LABELS: Record<Role, string> = {
  [Role.admin]: 'Admin',
  [Role.adminFaculty]: 'Admin Fakultas',
  [Role.adminProgram]: 'Admin Program Studi',
}

type UserProfileFormProps = {
  initialData?: User
  initial?: GetCurrentUserQueryResult
}

/**
 * Renders the user profile update form, either prefilled from `initialData` or
 * by loading the currently authenticated user.
 */
export default function UserProfileForm({
  initialData,
  initial,
}: UserProfileFormProps) {
  if (initialData) {
    return <UserProfileFormFields initialData={initialData} />
  }

  return <CurrentUserProfileLoader initial={initial} />
}

function CurrentUserProfileLoader({
  initial,
}: {
  initial?: GetCurrentUserQueryResult
}) {
  const router = useRouter()
  const { user, error, refresh } = useCurrentUser(initial, {
    onResult: (res) => {
      if (res.error?.status === 401) {
        router.replace('/api/auth/logout')
      }
    },
  })

  if (error) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleX />
          </EmptyMedia>
          <EmptyTitle>{error.title}</EmptyTitle>
          <EmptyDescription>{error.detail}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={refresh}>Coba lagi</Button>
        </EmptyContent>
      </Empty>
    )
  }

  if (user) {
    return <CurrentUserProfileFormFields key={user.id} initialData={user} />
  }

  return (
    <div className="flex-1 flex flex-col justify-center items-center gap-4 min-h-0">
      <Spinner className="size-16" />
    </div>
  )
}

function CurrentUserProfileFormFields({ initialData }: { initialData: User }) {
  const { updateCurrentUser, pendingUpdate } = useUpdateCurrentUser(
    (_args, data) => {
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
    },
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateCurrentUserRequest>({
    resolver: zodResolver(UpdateCurrentUserSchema),
    defaultValues: {
      name: initialData.name,
      email: initialData.email,
    },
  })

  const isPending = pendingUpdate.length > 0

  const onSubmit = (data: UpdateCurrentUserRequest) => {
    updateCurrentUser(data)
  }

  return (
    <FieldSet data-testid="UserProfileForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Admin Uni"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              aria-invalid={!!errors?.email}
              placeholder="admin@uni.com"
              {...register('email')}
            />
            {errors?.email && <FieldError>{errors.email?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel>Role</FieldLabel>
            {initialData.roles.length === 0 ? (
              <p className="text-sm text-muted-foreground">-</p>
            ) : (
              <ul className="flex flex-col gap-2" aria-label="Role">
                {initialData.roles.map((role, index) => (
                  <ReadOnlyUserRoleItem
                    key={`${role.role}-${role.facultyId ?? ''}-${role.programId ?? ''}-${index}`}
                    userRole={role}
                  />
                ))}
              </ul>
            )}
          </Field>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              Perbarui profil
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

function ReadOnlyUserRoleItem({ userRole }: { userRole: UserRole }) {
  const { faculty } = useFaculty(
    userRole.role === Role.adminFaculty ? (userRole.facultyId ?? null) : null,
  )
  const { program } = useProgram(
    userRole.role === Role.adminProgram ? (userRole.programId ?? null) : null,
  )

  const scopeName =
    userRole.role === Role.adminFaculty
      ? faculty?.name
      : userRole.role === Role.adminProgram
        ? program?.name
        : undefined

  return (
    <li className="rounded-lg border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
      {ROLE_LABELS[userRole.role]}
      {scopeName ? ` — ${scopeName}` : ''}
    </li>
  )
}

function UserProfileFormFields({ initialData }: { initialData: User }) {
  const { scope } = useDashboardScope()
  const lockedFacultyId = scope.type === 'faculty' ? scope.facultyId : undefined
  const lockedProgramId = scope.type === 'program' ? scope.programId : undefined
  const isFacultyScope = scope.type === 'faculty'
  const isProgramScope = scope.type === 'program'
  const allowedRoles = isFacultyScope
    ? [Role.adminFaculty, Role.adminProgram]
    : isProgramScope
      ? [Role.adminProgram]
      : [Role.admin, Role.adminFaculty, Role.adminProgram]

  const { faculty: lockedFaculty, isLoading: isLoadingLockedFaculty } =
    useFaculty(lockedFacultyId ?? null)
  const { program: lockedProgram, isLoading: isLoadingLockedProgram } =
    useProgram(lockedProgramId ?? null)

  const [blockedRows, setBlockedRows] = useState<Record<string, boolean>>({})

  const handleBlockedChange = useCallback(
    (fieldId: string, blocked: boolean) => {
      setBlockedRows((prev) =>
        prev[fieldId] === blocked ? prev : { ...prev, [fieldId]: blocked },
      )
    },
    [],
  )

  const { updateUser, pendingUpdate } = useUpdateUser((_args, data) => {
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
  } = useForm<UpdateUserRequest>({
    resolver: zodResolver(UpdateUserSchema),
    defaultValues: {
      name: initialData.name,
      email: initialData.email,
      roles:
        initialData.roles.length > 0
          ? initialData.roles.map((r) => ({
              role: r.role,
              facultyId: r.facultyId ?? null,
              programId: r.programId ?? null,
            }))
          : [
              {
                role: undefined as unknown as Role,
                facultyId: null,
                programId: null,
              },
            ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'roles',
  })

  const watchedRoles = useWatch({ control, name: 'roles' })
  const isPending = pendingUpdate.length > 0
  const isPrefillBlocked = Object.values(blockedRows).some(Boolean)
  const rolesArrayError = errors.roles?.root?.message ?? errors.roles?.message

  const onSubmit = (data: UpdateUserRequest) => {
    updateUser(initialData.id, data)
  }

  return (
    <FieldSet data-testid="UserProfileForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Admin Uni"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              aria-invalid={!!errors?.email}
              placeholder="admin@uni.com"
              {...register('email')}
            />
            {errors?.email && <FieldError>{errors.email?.message}</FieldError>}
          </Field>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <FieldLabel>Role</FieldLabel>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isProgramScope}
                onClick={() => {
                  append(
                    isFacultyScope
                      ? {
                          role: Role.adminFaculty,
                          facultyId: lockedFacultyId ?? null,
                          programId: null,
                        }
                      : {
                          role: undefined as unknown as Role,
                          facultyId: null,
                          programId: null,
                        },
                  )
                }}
              >
                <Plus />
                Tambah role
              </Button>
            </div>
            {fields.map((field, index) => (
              <UserProfileRoleRow
                key={field.id}
                field={field}
                index={index}
                currentRole={watchedRoles?.[index]?.role}
                roleErrors={errors.roles?.[index]}
                canDelete={!isProgramScope && fields.length > 1}
                control={control}
                setValue={setValue}
                onRemove={() => remove(index)}
                onBlockedChange={handleBlockedChange}
                scope={scope}
                allowedRoles={allowedRoles}
                lockedFaculty={lockedFaculty}
                isLoadingLockedFaculty={isLoadingLockedFaculty}
                lockedProgram={lockedProgram}
                isLoadingLockedProgram={isLoadingLockedProgram}
              />
            ))}
            {rolesArrayError && <FieldError>{rolesArrayError}</FieldError>}
          </div>
          <Field>
            <Button
              type="submit"
              disabled={isPending || isPrefillBlocked}
              icon-data="inline-left"
            >
              {isPending && <Spinner />}
              Perbarui pengguna
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

type UserProfileRoleRowProps = {
  field: FieldArrayWithId<UpdateUserRequest, 'roles', 'id'>
  index: number
  currentRole?: Role
  roleErrors?: NonNullable<FieldErrors<UpdateUserRequest>['roles']>[number]
  canDelete: boolean
  control: Control<UpdateUserRequest>
  setValue: UseFormSetValue<UpdateUserRequest>
  onRemove: () => void
  onBlockedChange: (fieldId: string, blocked: boolean) => void
  scope: DashboardScope
  allowedRoles: Role[]
  lockedFaculty?: Faculty | null
  isLoadingLockedFaculty: boolean
  lockedProgram?: Program | null
  isLoadingLockedProgram: boolean
}

function UserProfileRoleRow({
  field,
  index,
  currentRole,
  roleErrors,
  canDelete,
  control,
  setValue,
  onRemove,
  onBlockedChange,
  scope,
  allowedRoles,
  lockedFaculty,
  isLoadingLockedFaculty,
  lockedProgram,
  isLoadingLockedProgram,
}: UserProfileRoleRowProps) {
  const isFacultyScope = scope.type === 'faculty'
  const isProgramScope = scope.type === 'program'
  const lockedFacultyId = scope.type === 'faculty' ? scope.facultyId : undefined
  const lockedProgramId = scope.type === 'program' ? scope.programId : undefined
  const [initialScope] = useState(() => ({
    facultyId: field.facultyId ?? null,
    programId: field.programId ?? null,
  }))
  const [selectedFaculty, setSelectedFaculty] = useState<
    Faculty | null | undefined
  >(undefined)
  const [selectedProgram, setSelectedProgram] = useState<
    Program | null | undefined
  >(undefined)

  const {
    faculty: initialFaculty,
    error: initialFacultyError,
    isLoading: isLoadingInitialFaculty,
  } = useFaculty(initialScope.facultyId, {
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
    program: initialProgram,
    error: initialProgramError,
    isLoading: isLoadingInitialProgram,
  } = useProgram(initialScope.programId, {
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

  const comboboxFaculty =
    selectedFaculty !== undefined ? selectedFaculty : initialFaculty
  const comboboxProgram =
    selectedProgram !== undefined ? selectedProgram : initialProgram
  const isFacultyLoading =
    selectedFaculty === undefined && isLoadingInitialFaculty
  const isProgramLoading =
    selectedProgram === undefined && isLoadingInitialProgram

  const isBlocked =
    (currentRole === Role.adminFaculty &&
      selectedFaculty === undefined &&
      Boolean(initialScope.facultyId) &&
      (isLoadingInitialFaculty || Boolean(initialFacultyError))) ||
    (currentRole === Role.adminProgram &&
      selectedProgram === undefined &&
      Boolean(initialScope.programId) &&
      (isLoadingInitialProgram || Boolean(initialProgramError)))

  useEffect(() => {
    onBlockedChange(field.id, isBlocked)
    return () => {
      onBlockedChange(field.id, false)
    }
  }, [field.id, isBlocked, onBlockedChange])

  return (
    <div
      data-testid={`role-row-${index}`}
      className="flex flex-col gap-3 rounded-lg border p-3"
    >
      <div className="flex items-center justify-between">
        <FieldLabel htmlFor={`role-${index}`}>Role {index + 1}</FieldLabel>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Hapus role ${index + 1}`}
          disabled={!canDelete}
          onClick={onRemove}
        >
          <Trash2 />
        </Button>
      </div>
      <Field>
        <Controller
          name={`roles.${index}.role`}
          control={control}
          render={({ field: roleField }) => (
            <UserRoleSelector
              id={`role-${index}`}
              value={roleField.value}
              allowedRoles={allowedRoles}
              disabled={isProgramScope}
              onValueChange={(role) => {
                roleField.onChange(role)
                if (role === Role.adminFaculty && lockedFacultyId) {
                  setValue(`roles.${index}.facultyId`, lockedFacultyId)
                  setValue(`roles.${index}.programId`, null)
                } else if (role === Role.adminProgram && lockedProgramId) {
                  setValue(`roles.${index}.facultyId`, null)
                  setValue(`roles.${index}.programId`, lockedProgramId)
                } else {
                  setValue(`roles.${index}.facultyId`, null)
                  setValue(`roles.${index}.programId`, null)
                }
                setSelectedFaculty(null)
                setSelectedProgram(null)
              }}
            />
          )}
        />
        {roleErrors?.role && <FieldError>{roleErrors.role.message}</FieldError>}
      </Field>
      {currentRole === Role.adminFaculty && (
        <Field>
          <FieldLabel>Fakultas</FieldLabel>
          <Controller
            name={`roles.${index}.facultyId`}
            control={control}
            render={({ field: facultyField }) => (
              <FacultiesCombobox
                value={
                  isFacultyScope
                    ? (lockedFaculty ?? comboboxFaculty)
                    : comboboxFaculty
                }
                isLoading={
                  isFacultyScope ? isLoadingLockedFaculty : isFacultyLoading
                }
                disabled={isFacultyScope}
                onValueChange={(faculty) => {
                  setSelectedFaculty(faculty ?? null)
                  facultyField.onChange(faculty?.id ?? null)
                }}
              />
            )}
          />
          {roleErrors?.facultyId && (
            <FieldError>{roleErrors.facultyId.message}</FieldError>
          )}
        </Field>
      )}
      {currentRole === Role.adminProgram && (
        <Field>
          <FieldLabel>Program Studi</FieldLabel>
          <Controller
            name={`roles.${index}.programId`}
            control={control}
            render={({ field: programField }) => (
              <ProgramsCombobox
                value={
                  isProgramScope
                    ? (lockedProgram ?? comboboxProgram)
                    : comboboxProgram
                }
                isLoading={
                  isProgramScope ? isLoadingLockedProgram : isProgramLoading
                }
                disabled={isProgramScope}
                onValueChange={(program) => {
                  setSelectedProgram(program ?? null)
                  programField.onChange(program?.id ?? null)
                }}
              />
            )}
          />
          {roleErrors?.programId && (
            <FieldError>{roleErrors.programId.message}</FieldError>
          )}
        </Field>
      )}
    </div>
  )
}

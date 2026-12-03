'use client'

import { useState } from 'react'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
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
import { useCreateUser } from '@/lib/users/users.hook'
import {
  CreateUserSchema,
  type CreateUserRequest,
} from '@/lib/users/users.schema'
import { Role } from '@/lib/users/user.types'
import type { Faculty } from '@/lib/faculties/faculty.types'
import type { Program } from '@/lib/programs/program.types'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import UserRoleSelector from './user-role-selector'
import FacultiesCombobox from '../faculties/faculties-combobox'
import ProgramsCombobox from '../programs/programs-combobox'

/**
 * Creates Fieldset consists of Fields to create user
 */
export default function UserForm() {
  const [selectedFaculties, setSelectedFaculties] = useState<
    Record<string, Faculty | null>
  >({})
  const [selectedPrograms, setSelectedPrograms] = useState<
    Record<string, Program | null>
  >({})

  const { createUser, pendingCreation } = useCreateUser((_args, data) => {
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
  } = useForm<CreateUserRequest>({
    resolver: zodResolver(CreateUserSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      roles: [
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
  const isPending = pendingCreation.length > 0
  const rolesArrayError = errors.roles?.root?.message ?? errors.roles?.message

  const onSubmit = (data: CreateUserRequest) => {
    createUser(data)
  }

  return (
    <FieldSet data-testid="UserForm">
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
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              type="password"
              aria-invalid={!!errors?.password}
              placeholder="Minimal 8 karakter"
              {...register('password')}
            />
            {errors?.password && (
              <FieldError>{errors.password?.message}</FieldError>
            )}
          </Field>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <FieldLabel>Role</FieldLabel>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  append({
                    role: undefined as unknown as Role,
                    facultyId: null,
                    programId: null,
                  })
                }}
              >
                <Plus />
                Tambah role
              </Button>
            </div>
            {fields.map((field, index) => {
              const currentRole = watchedRoles?.[index]?.role
              const roleErrors = errors.roles?.[index]

              return (
                <div
                  key={field.id}
                  data-testid={`role-row-${index}`}
                  className="flex flex-col gap-3 rounded-lg border p-3"
                >
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor={`role-${index}`}>
                      Role {index + 1}
                    </FieldLabel>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Hapus role ${index + 1}`}
                      disabled={fields.length <= 1}
                      onClick={() => {
                        setSelectedFaculties((prev) => {
                          const next = { ...prev }
                          delete next[field.id]
                          return next
                        })
                        setSelectedPrograms((prev) => {
                          const next = { ...prev }
                          delete next[field.id]
                          return next
                        })
                        remove(index)
                      }}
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
                          onValueChange={(role) => {
                            roleField.onChange(role)
                            setValue(`roles.${index}.facultyId`, null)
                            setValue(`roles.${index}.programId`, null)
                            setSelectedFaculties((prev) => ({
                              ...prev,
                              [field.id]: null,
                            }))
                            setSelectedPrograms((prev) => ({
                              ...prev,
                              [field.id]: null,
                            }))
                          }}
                        />
                      )}
                    />
                    {roleErrors?.role && (
                      <FieldError>{roleErrors.role.message}</FieldError>
                    )}
                  </Field>
                  {currentRole === Role.adminFaculty && (
                    <Field>
                      <FieldLabel>Fakultas</FieldLabel>
                      <Controller
                        name={`roles.${index}.facultyId`}
                        control={control}
                        render={({ field: facultyField }) => (
                          <FacultiesCombobox
                            value={selectedFaculties[field.id] ?? null}
                            onValueChange={(faculty) => {
                              setSelectedFaculties((prev) => ({
                                ...prev,
                                [field.id]: faculty ?? null,
                              }))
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
                            value={selectedPrograms[field.id] ?? null}
                            onValueChange={(program) => {
                              setSelectedPrograms((prev) => ({
                                ...prev,
                                [field.id]: program ?? null,
                              }))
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
            })}
            {rolesArrayError && <FieldError>{rolesArrayError}</FieldError>}
          </div>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              Buat pengguna
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

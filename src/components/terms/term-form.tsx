'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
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
import { useAcademicYear } from '@/lib/academic-years/academic-years.hook'
import type { AcademicYear } from '@/lib/academic-years/academic-year.types'
import { useCreateTerm, useUpdateTerm } from '@/lib/terms/terms.hook'
import {
  CreateTermSchema,
  UpdateTermSchema,
  type CreateTermRequest,
} from '@/lib/terms/terms.schema'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import AcademicYearsCombobox from '../academic-years/academic-years-combobox'
import TermStatusSelector from './term-status-selector'

type TermFormProps = {
  initialData?: Term
}

/**
 * Creates Fieldset consists of Fields to create or update a term
 */
export default function TermForm({ initialData }: TermFormProps) {
  const isUpdateMode = Boolean(initialData)
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<
    AcademicYear | null | undefined
  >(undefined)

  const {
    academicYear: initialAcademicYear,
    error: initialAcademicYearError,
    isLoading: isLoadingInitialAcademicYear,
  } = useAcademicYear(initialData?.academicYearId, {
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

  const { createTerm, pendingCreation } = useCreateTerm((_args, res) => {
    if (res.error) {
      toast.error(res.error.title, {
        description: res.error.detail,
        duration: Infinity,
        position: 'top-center',
      })
    }
    if (res.data) {
      toast.success(`${res.data.name} berhasil dibuat`, {
        duration: Infinity,
        position: 'top-center',
      })
    }
  })

  const { updateTerm, pendingUpdate } = useUpdateTerm((_args, res) => {
    if (res.error) {
      toast.error(res.error.title, {
        description: res.error.detail,
        duration: Infinity,
        position: 'top-center',
      })
    }
    if (res.data) {
      toast.success(`${res.data.name} berhasil diperbarui`, {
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
  } = useForm<CreateTermRequest>({
    resolver: zodResolver(isUpdateMode ? UpdateTermSchema : CreateTermSchema),
    defaultValues: {
      academicYearId: initialData?.academicYearId ?? '',
      name: initialData?.name ?? '',
      startDate: initialData?.startDate ?? '',
      endDate: initialData?.endDate ?? '',
      status: initialData?.status ?? TermStatus.planned,
    },
  })

  const comboboxAcademicYear = isUpdateMode
    ? initialAcademicYear
    : (selectedAcademicYear ?? null)
  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0
  const isPrefillBlocked =
    isUpdateMode &&
    (isLoadingInitialAcademicYear || Boolean(initialAcademicYearError))

  const onSubmit = (data: CreateTermRequest) => {
    if (initialData) {
      updateTerm(initialData.id, data)
    } else {
      createTerm(data)
    }
  }

  return (
    <FieldSet data-testid="TermForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="Pilih tahun akademik">
              Tahun Akademik
            </FieldLabel>
            <Controller
              name="academicYearId"
              control={control}
              render={({ field }) => (
                <AcademicYearsCombobox
                  value={comboboxAcademicYear}
                  isLoading={isUpdateMode && isLoadingInitialAcademicYear}
                  disabled={isUpdateMode}
                  onValueChange={(academicYear) => {
                    setSelectedAcademicYear(academicYear ?? null)
                    field.onChange(academicYear?.id ?? '')
                  }}
                />
              )}
            />
            {errors?.academicYearId && (
              <FieldError>{errors.academicYearId?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="name">Nama Semester</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Semester Ganjil"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="startDate">Tanggal Mulai</FieldLabel>
              <Input
                id="startDate"
                type="date"
                aria-invalid={!!errors?.startDate}
                {...register('startDate')}
              />
              {errors?.startDate && (
                <FieldError>{errors.startDate?.message}</FieldError>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="endDate">Tanggal Selesai</FieldLabel>
              <Input
                id="endDate"
                type="date"
                aria-invalid={!!errors?.endDate}
                {...register('endDate')}
              />
              {errors?.endDate && (
                <FieldError>{errors.endDate?.message}</FieldError>
              )}
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="status">Status</FieldLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TermStatusSelector
                  id="status"
                  aria-invalid={!!errors?.status}
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
            {errors?.status && (
              <FieldError>{errors.status?.message}</FieldError>
            )}
          </Field>
          <Field>
            <Button
              type="submit"
              disabled={isPending || isPrefillBlocked}
              icon-data="inline-left"
            >
              {isPending && <Spinner />}
              {isUpdateMode ? 'Perbarui semester' : 'Buat semester'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

'use client'

import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldSet,
} from '../ui/field'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Spinner } from '../ui/spinner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'
import { useCreateAcademicYear } from '@/lib/academic-years/academic-years.hook'
import {
  CreateAcademicYearFormSchema,
  type CreateAcademicYearFormValues,
} from '@/lib/academic-years/academic-years.schema'
import { AcademicYearStatus } from '@/lib/academic-years/academic-year.types'
import { TermStatus } from '@/lib/terms/term.types'
import AcademicYearStatusSelector from './academic-year-status-selector'
import TermStatusSelector from '../terms/term-status-selector'

/**
 * Creates Fieldset consists of Fields to create an academic year and optional terms
 */
export default function AcademicYearForm() {
  const { createAcademicYear, pendingCreation } = useCreateAcademicYear(
    (_args, res) => {
      if (res.error) {
        toast.error(res.error.title, {
          description: res.error.detail,
          duration: Infinity,
          position: 'top-center',
        })
      }
      if (res.data) {
        toast.success(`${res.data.academicYear.name} berhasil dibuat`, {
          duration: Infinity,
          position: 'top-center',
        })
        for (const failed of res.data.failedTerms) {
          toast.error(
            failed.result.error?.title ??
              `Gagal membuat semester ${failed.termInput.name}`,
            {
              description: failed.result.error
                ? `${failed.termInput.name}: ${failed.result.error.detail}`
                : undefined,
              duration: Infinity,
              position: 'top-center',
            },
          )
        }
      }
    },
  )

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateAcademicYearFormValues>({
    resolver: zodResolver(CreateAcademicYearFormSchema),
    defaultValues: {
      name: '',
      startDate: '',
      endDate: '',
      status: AcademicYearStatus.planned,
      terms: [],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'terms',
  })

  const isPending = pendingCreation.length > 0

  const onSubmit = (data: CreateAcademicYearFormValues) => {
    createAcademicYear(data)
  }

  return (
    <FieldSet data-testid="AcademicYearForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama Tahun Akademik</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="2026/2027"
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
                <AcademicYearStatusSelector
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

          <FieldSeparator />

          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">Semester (Opsional)</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({
                  name: '',
                  startDate: '',
                  endDate: '',
                  status: TermStatus.planned,
                })
              }
            >
              <Plus />
              Tambah Semester
            </Button>
          </div>

          {fields.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada semester ditambahkan.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Semester</TableHead>
                  <TableHead>Tanggal Mulai</TableHead>
                  <TableHead>Tanggal Selesai</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fields.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell className="align-top min-w-44">
                      <Input
                        aria-label={`Nama semester ${index + 1}`}
                        placeholder="Semester Ganjil"
                        aria-invalid={!!errors.terms?.[index]?.name}
                        {...register(`terms.${index}.name`)}
                      />
                      {errors.terms?.[index]?.name && (
                        <FieldError className="mt-1">
                          {errors.terms[index].name?.message}
                        </FieldError>
                      )}
                    </TableCell>
                    <TableCell className="align-top">
                      <Input
                        type="date"
                        aria-label={`Tanggal mulai semester ${index + 1}`}
                        aria-invalid={!!errors.terms?.[index]?.startDate}
                        {...register(`terms.${index}.startDate`)}
                      />
                      {errors.terms?.[index]?.startDate && (
                        <FieldError className="mt-1">
                          {errors.terms[index].startDate?.message}
                        </FieldError>
                      )}
                    </TableCell>
                    <TableCell className="align-top">
                      <Input
                        type="date"
                        aria-label={`Tanggal selesai semester ${index + 1}`}
                        aria-invalid={!!errors.terms?.[index]?.endDate}
                        {...register(`terms.${index}.endDate`)}
                      />
                      {errors.terms?.[index]?.endDate && (
                        <FieldError className="mt-1">
                          {errors.terms[index].endDate?.message}
                        </FieldError>
                      )}
                    </TableCell>
                    <TableCell className="align-top min-w-40">
                      <Controller
                        name={`terms.${index}.status`}
                        control={control}
                        render={({ field }) => (
                          <TermStatusSelector
                            ariaLabel={`Status semester ${index + 1}`}
                            aria-invalid={!!errors.terms?.[index]?.status}
                            value={field.value}
                            onValueChange={field.onChange}
                          />
                        )}
                      />
                      {errors.terms?.[index]?.status && (
                        <FieldError className="mt-1">
                          {errors.terms[index].status?.message}
                        </FieldError>
                      )}
                    </TableCell>
                    <TableCell className="align-top">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Hapus semester ${index + 1}`}
                        onClick={() => remove(index)}
                      >
                        <Trash2 />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              Buat tahun akademik
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}

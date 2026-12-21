'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import z from 'zod'
import type { AcademicYear } from '@/lib/academic-years/academic-year.types'
import { useAcademicYear } from '@/lib/academic-years/academic-years.hook'
import { useCourseOfferings } from '@/lib/course-offerings/course-offerings.hook'
import { useLecturers } from '@/lib/lecturers/lecturers.hook'
import { useRooms } from '@/lib/rooms/rooms.hook'
import type { Term } from '@/lib/terms/term.types'
import { useTerm } from '@/lib/terms/terms.hook'
import { createQueryString } from '@/lib/utils'
import AcademicYearsCombobox from '../academic-years/academic-years-combobox'
import CourseOfferingsCombobox, {
  type CourseOfferingOption,
} from '../course-offerings/course-offerings-combobox'
import LecturersCombobox, {
  type LecturerOption,
} from '../lecturers/lecturers-combobox'
import RoomsCombobox, { type RoomOption } from '../rooms/rooms-combobox'
import TermsCombobox from '../terms/terms-combobox'
import { Button } from '../ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '../ui/field'
import { Input } from '../ui/input'

const CourseOfferingScheduleFilterFormSchema = z
  .object({
    termId: z.string().optional(),
    courseOfferingId: z.string().optional(),
    lecturerId: z.string().optional(),
    roomId: z.string().optional(),
    dateFrom: z
      .string()
      .refine((val) => val === '' || z.iso.date().safeParse(val).success, {
        error: 'Format tanggal tidak valid',
      }),
    dateTo: z
      .string()
      .refine((val) => val === '' || z.iso.date().safeParse(val).success, {
        error: 'Format tanggal tidak valid',
      }),
  })
  .refine(
    (data) => !data.dateFrom || !data.dateTo || data.dateTo >= data.dateFrom,
    {
      error: 'Tanggal selesai tidak boleh sebelum tanggal mulai',
      path: ['dateTo'],
    },
  )

type CourseOfferingScheduleFilterFormValues = z.infer<
  typeof CourseOfferingScheduleFilterFormSchema
>

type CourseOfferingScheduleFilterFormProps = {
  onComplete?: () => void
}

export function getCourseOfferingScheduleFilterParams(
  searchParams: ReadonlyURLSearchParams,
) {
  const termId = searchParams.get('termId') || undefined
  const courseOfferingId = searchParams.get('courseOfferingId') || undefined
  const lecturerId = searchParams.get('lecturerId') || undefined
  const roomId = searchParams.get('roomId') || undefined

  const dateFromParsed = z.iso.date().safeParse(searchParams.get('dateFrom'))
  const dateFrom = dateFromParsed.success ? dateFromParsed.data : undefined

  const dateToParsed = z.iso.date().safeParse(searchParams.get('dateTo'))
  const dateTo = dateToParsed.success ? dateToParsed.data : undefined

  return {
    termId,
    courseOfferingId,
    lecturerId,
    roomId,
    dateFrom,
    dateTo,
    activeFilterCount:
      Number(Boolean(termId)) +
      Number(Boolean(courseOfferingId)) +
      Number(Boolean(lecturerId)) +
      Number(Boolean(roomId)) +
      Number(Boolean(dateFrom)) +
      Number(Boolean(dateTo)),
  }
}

/**
 * Pure filter form for filtering course offering schedules.
 */
export default function CourseOfferingScheduleFilterForm({
  onComplete,
}: CourseOfferingScheduleFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const {
    termId: initialTermId,
    courseOfferingId: initialCourseOfferingId,
    lecturerId: initialLecturerId,
    roomId: initialRoomId,
    dateFrom: initialDateFrom,
    dateTo: initialDateTo,
  } = getCourseOfferingScheduleFilterParams(searchParams)

  const [selectedAcademicYear, setSelectedAcademicYear] = useState<
    AcademicYear | null | undefined
  >(undefined)
  const [selectedTerm, setSelectedTerm] = useState<Term | null | undefined>(
    undefined,
  )
  const [selectedCourseOffering, setSelectedCourseOffering] = useState<
    CourseOfferingOption | null | undefined
  >(undefined)
  const [selectedLecturer, setSelectedLecturer] = useState<
    LecturerOption | null | undefined
  >(undefined)
  const [selectedRoom, setSelectedRoom] = useState<
    RoomOption | null | undefined
  >(undefined)

  const { term: initialTerm, isLoading: isLoadingInitialTerm } =
    useTerm(initialTermId)
  const { courseOfferings, isLoading: isLoadingCourseOfferings } =
    useCourseOfferings(undefined, { search: undefined })
  const { lecturers, isLoading: isLoadingLecturers } = useLecturers(undefined, {
    search: undefined,
  })
  const { rooms, isLoading: isLoadingRooms } = useRooms(undefined, {
    search: undefined,
  })

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CourseOfferingScheduleFilterFormValues>({
    resolver: zodResolver(CourseOfferingScheduleFilterFormSchema),
    defaultValues: {
      termId: initialTermId,
      courseOfferingId: initialCourseOfferingId,
      lecturerId: initialLecturerId,
      roomId: initialRoomId,
      dateFrom: initialDateFrom ?? '',
      dateTo: initialDateTo ?? '',
    },
  })

  const matchedCourseOffering = initialCourseOfferingId
    ? (courseOfferings?.data.find((it) => it.id === initialCourseOfferingId) ??
      null)
    : null
  const matchedLecturer = initialLecturerId
    ? (lecturers?.data.find((it) => it.id === initialLecturerId) ?? null)
    : null
  const matchedRoom = initialRoomId
    ? (rooms?.data.find((it) => it.id === initialRoomId) ?? null)
    : null

  const initialAcademicYearId =
    selectedTerm === undefined ? initialTerm?.academicYearId : undefined
  const {
    academicYear: initialAcademicYear,
    isLoading: isLoadingInitialAcademicYear,
  } = useAcademicYear(initialAcademicYearId)

  const comboboxAcademicYear =
    selectedAcademicYear !== undefined
      ? selectedAcademicYear
      : initialAcademicYearId
        ? initialAcademicYear
        : null
  const comboboxTerm =
    selectedTerm !== undefined
      ? selectedTerm
      : initialTermId
        ? initialTerm
        : null
  const comboboxCourseOffering =
    selectedCourseOffering !== undefined
      ? selectedCourseOffering
      : matchedCourseOffering
  const comboboxLecturer =
    selectedLecturer !== undefined ? selectedLecturer : matchedLecturer
  const comboboxRoom = selectedRoom !== undefined ? selectedRoom : matchedRoom

  const onSubmit = (values: CourseOfferingScheduleFilterFormValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'termId', value: values.termId || undefined },
      { key: 'courseOfferingId', value: values.courseOfferingId || undefined },
      { key: 'lecturerId', value: values.lecturerId || undefined },
      { key: 'roomId', value: values.roomId || undefined },
      { key: 'dateFrom', value: values.dateFrom || undefined },
      { key: 'dateTo', value: values.dateTo || undefined },
    ])
    router.push(`/dashboard/course-offering-schedules?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'termId', value: undefined },
      { key: 'courseOfferingId', value: undefined },
      { key: 'lecturerId', value: undefined },
      { key: 'roomId', value: undefined },
      { key: 'dateFrom', value: undefined },
      { key: 'dateTo', value: undefined },
    ])
    router.push(`/dashboard/course-offering-schedules?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="CourseOfferingScheduleFilterForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="Pilih tahun akademik">
              Tahun Akademik
            </FieldLabel>
            <AcademicYearsCombobox
              value={comboboxAcademicYear}
              isLoading={
                Boolean(initialAcademicYearId) && isLoadingInitialAcademicYear
              }
              onValueChange={(academicYear) => {
                const nextAcademicYear = academicYear ?? null
                setSelectedAcademicYear(nextAcademicYear)
                if (
                  nextAcademicYear &&
                  comboboxTerm &&
                  comboboxTerm.academicYearId !== nextAcademicYear.id
                ) {
                  setSelectedTerm(null)
                  setValue('termId', undefined)
                }
              }}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="Pilih semester">Semester</FieldLabel>
            <Controller
              name="termId"
              control={control}
              render={({ field }) => (
                <TermsCombobox
                  value={comboboxTerm}
                  academicYearId={comboboxAcademicYear?.id}
                  isLoading={Boolean(initialTermId) && isLoadingInitialTerm}
                  onValueChange={(term) => {
                    setSelectedTerm(term ?? null)
                    field.onChange(term?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="Pilih kelas perkuliahan">
              Kelas Perkuliahan
            </FieldLabel>
            <Controller
              name="courseOfferingId"
              control={control}
              render={({ field }) => (
                <CourseOfferingsCombobox
                  value={comboboxCourseOffering}
                  isLoading={
                    Boolean(initialCourseOfferingId) && isLoadingCourseOfferings
                  }
                  onValueChange={(courseOffering) => {
                    setSelectedCourseOffering(courseOffering ?? null)
                    field.onChange(courseOffering?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="Pilih dosen">Dosen</FieldLabel>
            <Controller
              name="lecturerId"
              control={control}
              render={({ field }) => (
                <LecturersCombobox
                  value={comboboxLecturer}
                  isLoading={Boolean(initialLecturerId) && isLoadingLecturers}
                  onValueChange={(lecturer) => {
                    setSelectedLecturer(lecturer ?? null)
                    field.onChange(lecturer?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="Pilih ruangan">Ruangan</FieldLabel>
            <Controller
              name="roomId"
              control={control}
              render={({ field }) => (
                <RoomsCombobox
                  value={comboboxRoom}
                  isLoading={Boolean(initialRoomId) && isLoadingRooms}
                  onValueChange={(room) => {
                    setSelectedRoom(room ?? null)
                    field.onChange(room?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="filter-date-from">Dari Tanggal</FieldLabel>
              <Input
                id="filter-date-from"
                type="date"
                aria-invalid={!!errors.dateFrom}
                {...register('dateFrom')}
              />
              {errors.dateFrom && (
                <FieldError>{errors.dateFrom.message}</FieldError>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="filter-date-to">Sampai Tanggal</FieldLabel>
              <Input
                id="filter-date-to"
                type="date"
                aria-invalid={!!errors.dateTo}
                {...register('dateTo')}
              />
              {errors.dateTo && (
                <FieldError>{errors.dateTo.message}</FieldError>
              )}
            </Field>
          </div>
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

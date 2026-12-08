'use client'

import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '../ui/field'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Checkbox } from '../ui/checkbox'
import { Spinner } from '../ui/spinner'
import {
  useCreateCourseOfferingSchedule,
  useUpdateCourseOfferingSchedule,
} from '@/lib/course-offering-schedules/course-offering-schedules.hook'
import {
  CreateCourseOfferingScheduleFormSchema,
  type CreateCourseOfferingScheduleFormValues,
} from '@/lib/course-offering-schedules/course-offering-schedules.schema'
import type { CourseOfferingSchedule } from '@/lib/course-offering-schedules/course-offering-schedule.types'
import type { Term } from '@/lib/terms/term.types'
import type { Course } from '@/lib/courses/course.types'
import { useCourse } from '@/lib/courses/courses.hook'
import { calculateCourseEndTime } from '@/lib/utils'
import CourseOfferingsCombobox, {
  type CourseOfferingOption,
} from '../course-offerings/course-offerings-combobox'
import TermsCombobox from '../terms/terms-combobox'
import CoursesCombobox from '../courses/courses-combobox'
import LecturersCombobox, {
  type LecturerOption,
} from '../lecturers/lecturers-combobox'
import RoomsCombobox, { type RoomOption } from '../rooms/rooms-combobox'

type CourseOfferingScheduleFormProps = {
  initialData?: CourseOfferingSchedule
}

/**
 * Form to create or update a course offering schedule, with optional inline course offering creation
 */
export default function CourseOfferingScheduleForm({
  initialData,
}: CourseOfferingScheduleFormProps) {
  const isUpdateMode = Boolean(initialData)
  const [selectedCourseOffering, setSelectedCourseOffering] =
    useState<CourseOfferingOption | null>(
      initialData
        ? {
            id: initialData.courseOffering.id,
            name: initialData.courseOffering.name,
            course: {
              id: initialData.courseOffering.courseId,
              name: initialData.courseOffering.courseName,
            },
          }
        : null,
    )
  const [selectedTerm, setSelectedTerm] = useState<Term | null>(null)
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [selectedLecturer, setSelectedLecturer] =
    useState<LecturerOption | null>(initialData ? initialData.lecturer : null)
  const [selectedRoom, setSelectedRoom] = useState<RoomOption | null>(
    initialData ? initialData.room : null,
  )

  const {
    register,
    handleSubmit,
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<CreateCourseOfferingScheduleFormValues>({
    resolver: zodResolver(CreateCourseOfferingScheduleFormSchema),
    defaultValues: {
      createNewCourseOffering: false,
      courseOfferingId: initialData?.courseOffering.id ?? '',
      newCourseOffering: {
        termId: '',
        courseId: '',
        name: '',
      },
      weekNumber: initialData?.weekNumber,
      date: initialData?.date ?? '',
      startTime: initialData?.startTime ?? '',
      endTime: initialData?.endTime ?? '',
      lecturerId: initialData?.lecturer.id ?? '',
      roomId: initialData?.room?.id ?? '',
    },
  })

  const createNewCourseOffering = useWatch({
    control,
    name: 'createNewCourseOffering',
  })
  const startTime = useWatch({
    control,
    name: 'startTime',
  })

  const fetchedCourseId =
    isUpdateMode || !createNewCourseOffering
      ? (selectedCourseOffering?.course.id ?? null)
      : null

  const {
    course: fetchedCourse,
    error: fetchedCourseError,
    isLoading: isLoadingCourse,
  } = useCourse(fetchedCourseId, {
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

  const activeCourse =
    !isUpdateMode && createNewCourseOffering ? selectedCourse : fetchedCourse
  const isValidStartTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(startTime ?? '')
  const calculatedEndTime =
    activeCourse && isValidStartTime
      ? calculateCourseEndTime(
          startTime,
          activeCourse.credits,
          activeCourse.deliveryType,
        )
      : undefined
  const isEndTimeOverflowing = calculatedEndTime === null
  const isCourseBlocked =
    Boolean(fetchedCourseId) && (isLoadingCourse || Boolean(fetchedCourseError))

  useEffect(() => {
    if (calculatedEndTime) {
      setValue('endTime', calculatedEndTime)
      clearErrors('endTime')
      return
    }

    if (calculatedEndTime === null) {
      setValue('endTime', '')
      return
    }

    if (!isLoadingCourse) {
      setValue('endTime', '')
    }
  }, [calculatedEndTime, clearErrors, isLoadingCourse, setValue])

  const { createCourseOfferingSchedule, pendingCreation } =
    useCreateCourseOfferingSchedule((_vars, res) => {
      if (res.createdCourseOffering && !res.data) {
        setValue('createNewCourseOffering', false)
        setSelectedCourseOffering(res.createdCourseOffering)
        setValue('courseOfferingId', res.createdCourseOffering.id)
        clearErrors(['courseOfferingId', 'newCourseOffering'])
        toast.success(`${res.createdCourseOffering.name} berhasil dibuat`, {
          duration: Infinity,
          position: 'top-center',
        })
        if (res.error) {
          toast.error(res.error.title, {
            description: res.error.detail,
            duration: Infinity,
            position: 'top-center',
          })
        }
        return
      }

      if (res.error) {
        toast.error(res.error.title, {
          description: res.error.detail,
          duration: Infinity,
          position: 'top-center',
        })
      }

      if (res.data) {
        toast.success('Jadwal perkuliahan berhasil dibuat', {
          duration: Infinity,
          position: 'top-center',
        })
      }
    })

  const { updateCourseOfferingSchedule, pendingUpdate } =
    useUpdateCourseOfferingSchedule((_vars, res) => {
      if (res.error) {
        toast.error(res.error.title, {
          description: res.error.detail,
          duration: Infinity,
          position: 'top-center',
        })
      }

      if (res.data) {
        toast.success('Jadwal perkuliahan berhasil diperbarui', {
          duration: Infinity,
          position: 'top-center',
        })
      }
    })

  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0

  const onSubmit = (data: CreateCourseOfferingScheduleFormValues) => {
    if (initialData) {
      updateCourseOfferingSchedule(initialData.id, {
        courseOfferingId: data.courseOfferingId,
        weekNumber: data.weekNumber,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        lecturerId: data.lecturerId,
        roomId: data.roomId,
      })
      return
    }

    if (data.createNewCourseOffering) {
      createCourseOfferingSchedule({
        newCourseOffering: data.newCourseOffering,
        weekNumber: data.weekNumber,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        lecturerId: data.lecturerId,
        roomId: data.roomId,
      })
    } else {
      createCourseOfferingSchedule({
        courseOfferingId: data.courseOfferingId,
        weekNumber: data.weekNumber,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        lecturerId: data.lecturerId,
        roomId: data.roomId,
      })
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      data-testid="CourseOfferingScheduleForm"
    >
      <FieldGroup>
        <FieldSet>
          <FieldLegend>Kelas Perkuliahan</FieldLegend>
          <FieldGroup>
            {!isUpdateMode && (
              <Field orientation="horizontal">
                <Controller
                  name="createNewCourseOffering"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="createNewCourseOffering"
                      checked={field.value}
                      onCheckedChange={(checked) => {
                        field.onChange(Boolean(checked))
                        clearErrors(['courseOfferingId', 'newCourseOffering'])
                      }}
                    />
                  )}
                />
                <FieldLabel htmlFor="createNewCourseOffering">
                  Buat kelas perkuliahan baru
                </FieldLabel>
              </Field>
            )}

            {isUpdateMode || !createNewCourseOffering ? (
              <Field>
                <FieldLabel htmlFor="Pilih kelas perkuliahan">
                  Kelas Perkuliahan
                </FieldLabel>
                <Controller
                  name="courseOfferingId"
                  control={control}
                  render={({ field }) => (
                    <CourseOfferingsCombobox
                      value={selectedCourseOffering}
                      onValueChange={(courseOffering) => {
                        setSelectedCourseOffering(courseOffering ?? null)
                        field.onChange(courseOffering?.id ?? '')
                      }}
                    />
                  )}
                />
                {errors?.courseOfferingId && (
                  <FieldError>{errors.courseOfferingId?.message}</FieldError>
                )}
              </Field>
            ) : (
              <>
                <Field>
                  <FieldLabel htmlFor="Pilih semester">Semester</FieldLabel>
                  <Controller
                    name="newCourseOffering.termId"
                    control={control}
                    render={({ field }) => (
                      <TermsCombobox
                        value={selectedTerm}
                        onValueChange={(term) => {
                          setSelectedTerm(term ?? null)
                          field.onChange(term?.id ?? '')
                        }}
                      />
                    )}
                  />
                  {errors?.newCourseOffering?.termId && (
                    <FieldError>
                      {errors.newCourseOffering.termId?.message}
                    </FieldError>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor="Pilih mata kuliah">
                    Mata Kuliah
                  </FieldLabel>
                  <Controller
                    name="newCourseOffering.courseId"
                    control={control}
                    render={({ field }) => (
                      <CoursesCombobox
                        value={selectedCourse}
                        onValueChange={(course) => {
                          setSelectedCourse(course ?? null)
                          field.onChange(course?.id ?? '')
                        }}
                      />
                    )}
                  />
                  {errors?.newCourseOffering?.courseId && (
                    <FieldError>
                      {errors.newCourseOffering.courseId?.message}
                    </FieldError>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor="newCourseOffering.name">
                    Nama Kelas
                  </FieldLabel>
                  <Input
                    id="newCourseOffering.name"
                    aria-invalid={!!errors?.newCourseOffering?.name}
                    placeholder="Kelas A"
                    {...register('newCourseOffering.name')}
                  />
                  {errors?.newCourseOffering?.name && (
                    <FieldError>
                      {errors.newCourseOffering.name?.message}
                    </FieldError>
                  )}
                </Field>
              </>
            )}
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend>Detail Jadwal</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="weekNumber">Pertemuan Ke-</FieldLabel>
              <Input
                id="weekNumber"
                type="number"
                min={1}
                aria-invalid={!!errors?.weekNumber}
                placeholder="1"
                {...register('weekNumber', { valueAsNumber: true })}
              />
              {errors?.weekNumber && (
                <FieldError>{errors.weekNumber?.message}</FieldError>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="date">Tanggal</FieldLabel>
              <Input
                id="date"
                type="date"
                aria-invalid={!!errors?.date}
                {...register('date')}
              />
              {errors?.date && <FieldError>{errors.date?.message}</FieldError>}
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="startTime">Waktu Mulai</FieldLabel>
                <Input
                  id="startTime"
                  type="time"
                  aria-invalid={!!errors?.startTime}
                  {...register('startTime')}
                />
                {errors?.startTime && (
                  <FieldError>{errors.startTime?.message}</FieldError>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="endTime">Waktu Selesai</FieldLabel>
                <Input
                  id="endTime"
                  type="time"
                  readOnly
                  className="bg-muted cursor-not-allowed"
                  aria-invalid={isEndTimeOverflowing || !!errors?.endTime}
                  {...register('endTime')}
                />
                {isEndTimeOverflowing ? (
                  <FieldError>
                    Waktu selesai tidak boleh melewati 23:59
                  </FieldError>
                ) : (
                  errors?.endTime && (
                    <FieldError>{errors.endTime?.message}</FieldError>
                  )
                )}
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="Pilih dosen">Dosen</FieldLabel>
              <Controller
                name="lecturerId"
                control={control}
                render={({ field }) => (
                  <LecturersCombobox
                    value={selectedLecturer}
                    onValueChange={(lecturer) => {
                      setSelectedLecturer(lecturer ?? null)
                      field.onChange(lecturer?.id ?? '')
                    }}
                  />
                )}
              />
              {errors?.lecturerId && (
                <FieldError>{errors.lecturerId?.message}</FieldError>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="Pilih ruangan">Ruangan</FieldLabel>
              <Controller
                name="roomId"
                control={control}
                render={({ field }) => (
                  <RoomsCombobox
                    value={selectedRoom}
                    onValueChange={(room) => {
                      setSelectedRoom(room ?? null)
                      field.onChange(room?.id ?? '')
                    }}
                  />
                )}
              />
              {errors?.roomId && (
                <FieldError>{errors.roomId?.message}</FieldError>
              )}
            </Field>
          </FieldGroup>
        </FieldSet>

        <Field>
          <Button
            type="submit"
            disabled={isPending || isCourseBlocked || isEndTimeOverflowing}
            icon-data="inline-left"
          >
            {isPending && <Spinner />}
            {isUpdateMode ? 'Perbarui jadwal' : 'Buat jadwal'}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

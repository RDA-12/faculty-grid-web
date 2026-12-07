import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import httpClient from '../common/http-client/http-client.browser'
import {
  CreateCourseOfferingScheduleRequest,
  CreateCourseOfferingScheduleSchema,
  UpdateCourseOfferingScheduleRequest,
  UpdateCourseOfferingScheduleSchema,
} from './course-offering-schedules.schema'
import { CourseOfferingSchedule } from './course-offering-schedule.types'

export async function createCourseOfferingScheduleAction(
  args: CreateCourseOfferingScheduleRequest,
): Promise<
  ActionState<CreateCourseOfferingScheduleRequest, CourseOfferingSchedule>
> {
  const logger = getLogger('createCourseOfferingScheduleAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateCourseOfferingScheduleSchema.safeParse({
    courseOfferingId: args.courseOfferingId,
    weekNumber: args.weekNumber,
    date: args.date,
    startTime: args.startTime,
    endTime: args.endTime,
    lecturerId: args.lecturerId,
    roomId: args.roomId,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new course offering schedule')
  const response = await httpClient.post<CourseOfferingSchedule>(
    '/course-offering-schedules',
    {
      json: data,
    },
  )

  if (response.error) {
    logger.debug('create course offering schedule failed', {
      error: response.error,
    })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('course offering schedule created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteCourseOfferingScheduleAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteCourseOfferingScheduleAction')

  logger.debug('start deleting a course offering schedule', { id })
  const response = await httpClient.delete(
    `/course-offering-schedules/${id}`,
    {},
  )

  if (response?.error) {
    logger.debug('delete course offering schedule failed', {
      error: response.error,
    })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete course offering schedule success', {
    data: response.data,
  })
  return {
    data: true,
  }
}

export async function updateCourseOfferingScheduleAction(
  id: string,
  args: UpdateCourseOfferingScheduleRequest,
): Promise<
  ActionState<UpdateCourseOfferingScheduleRequest, CourseOfferingSchedule>
> {
  const logger = getLogger('updateCourseOfferingScheduleAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateCourseOfferingScheduleSchema.safeParse({
    courseOfferingId: args.courseOfferingId,
    weekNumber: args.weekNumber,
    date: args.date,
    startTime: args.startTime,
    endTime: args.endTime,
    lecturerId: args.lecturerId,
    roomId: args.roomId,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start updating course offering schedule', { id })
  const response = await httpClient.put<CourseOfferingSchedule>(
    `/course-offering-schedules/${id}`,
    {
      json: data,
    },
  )

  if (response.error) {
    logger.debug('update course offering schedule failed', {
      error: response.error,
    })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('course offering schedule updated', { data: response.data })
  return {
    data: response.data,
  }
}

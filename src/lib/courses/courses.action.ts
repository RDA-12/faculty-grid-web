import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateCourseRequest,
  CreateCourseSchema,
  UpdateCourseRequest,
  UpdateCourseSchema,
} from './courses.schema'
import { Course } from './course.types'
import httpClient from '../common/http-client/http-client.browser'

export async function createCourseAction(
  args: CreateCourseRequest,
): Promise<ActionState<CreateCourseRequest, Course>> {
  const logger = getLogger('createCourseAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateCourseSchema.safeParse({
    programId: args.programId,
    code: args.code,
    name: args.name,
    credits: args.credits,
    semester: args.semester,
    courseType: args.courseType,
    deliveryType: args.deliveryType,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new course')
  const response = await httpClient.post<Course>('/courses', {
    json: data,
  })

  if (response.error) {
    logger.debug('create course failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('course created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function updateCourseAction(
  id: string,
  args: UpdateCourseRequest,
): Promise<ActionState<UpdateCourseRequest, Course>> {
  const logger = getLogger('updateCourseAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateCourseSchema.safeParse({
    programId: args.programId,
    code: args.code,
    name: args.name,
    credits: args.credits,
    semester: args.semester,
    courseType: args.courseType,
    deliveryType: args.deliveryType,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start updating course', { id })
  const response = await httpClient.put<Course>(`/courses/${id}`, {
    json: data,
  })

  if (response.error) {
    logger.debug('update course failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('course updated', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteCourseAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteCourseAction')

  logger.debug('start deleting a course', { id })
  const response = await httpClient.delete(`/courses/${id}`, {})

  if (response?.error) {
    logger.debug('delete course failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete course success', { data: response.data })
  return {
    data: true,
  }
}

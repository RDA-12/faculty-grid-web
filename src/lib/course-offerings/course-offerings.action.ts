import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateCourseOfferingRequest,
  CreateCourseOfferingSchema,
  UpdateCourseOfferingRequest,
  UpdateCourseOfferingSchema,
} from './course-offerings.schema'
import { CourseOffering } from './course-offering.types'
import httpClient from '../common/http-client/http-client.browser'

export async function createCourseOfferingAction(
  args: CreateCourseOfferingRequest,
): Promise<ActionState<CreateCourseOfferingRequest, CourseOffering>> {
  const logger = getLogger('createCourseOfferingAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateCourseOfferingSchema.safeParse({
    termId: args.termId,
    courseId: args.courseId,
    name: args.name,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new course offering')
  const response = await httpClient.post<CourseOffering>('/course-offerings', {
    json: data,
  })

  if (response.error) {
    logger.debug('create course offering failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('course offering created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteCourseOfferingAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteCourseOfferingAction')

  logger.debug('start deleting a course offering', { id })
  const response = await httpClient.delete(`/course-offerings/${id}`, {})

  if (response?.error) {
    logger.debug('delete course offering failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete course offering success', { data: response.data })
  return {
    data: true,
  }
}

export async function updateCourseOfferingAction(
  id: string,
  args: UpdateCourseOfferingRequest,
): Promise<ActionState<UpdateCourseOfferingRequest, CourseOffering>> {
  const logger = getLogger('updateCourseOfferingAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateCourseOfferingSchema.safeParse({
    termId: args.termId,
    courseId: args.courseId,
    name: args.name,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start updating course offering', { id })
  const response = await httpClient.put<CourseOffering>(
    `/course-offerings/${id}`,
    {
      json: data,
    },
  )

  if (response.error) {
    logger.debug('update course offering failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('course offering updated', { data: response.data })
  return {
    data: response.data,
  }
}

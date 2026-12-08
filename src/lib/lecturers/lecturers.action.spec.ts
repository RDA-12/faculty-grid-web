import { describe, expect, it, vi } from 'vitest'
import {
  createLecturerAction,
  deleteLecturerAction,
  updateLecturerAction,
} from './lecturers.action'
import { getLecturerResponse } from '../../../test/mock/http-response/lecturer.response'
import httpClient from '../common/http-client/http-client.browser'
import type {
  CreateLecturerRequest,
  UpdateLecturerRequest,
} from './lecturers.schema'
import { AcademicDegree, EmploymentStatus } from '../utils'
import { LecturerType } from './lecturer.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getLecturerResponse('/lecturers', 'POST', 201)
    }),
    put: vi.fn().mockImplementation(() => {
      return getLecturerResponse('/lecturers/id', 'PUT', 200)
    }),
    delete: vi
      .fn()
      .mockImplementation(() =>
        getLecturerResponse('/lecturers/id', 'DELETE', 204),
      ),
  },
}))

describe('LecturerAction', () => {
  describe('createLecturerAction', () => {
    const createRequest: CreateLecturerRequest = {
      name: 'Budi Santoso',
      displayName: 'Dr. Budi Santoso, M.T.',
      type: LecturerType.internal,
      programId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      employmentStatus: EmploymentStatus.asn,
      rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
      functionalTitleId: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
      academicDegree: AcademicDegree.doctorate,
    }

    it('should return errors when name validation failed', async () => {
      const result = await createLecturerAction({
        ...createRequest,
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return errors when displayName validation failed', async () => {
      const result = await createLecturerAction({
        ...createRequest,
        displayName: '',
      })

      expect(result).toMatchObject({
        errors: {
          displayName: 'Wajib diisi',
        },
      })
    })

    it('should return errors when programId validation failed', async () => {
      const result = await createLecturerAction({
        ...createRequest,
        programId: '',
      })

      expect(result).toMatchObject({
        errors: {
          programId: 'Wajib diisi',
        },
      })
    })

    it('should return errors when employmentStatus validation failed', async () => {
      const result = await createLecturerAction({
        ...createRequest,
        employmentStatus: '' as unknown as EmploymentStatus,
      })

      expect(result).toMatchObject({
        errors: {
          employmentStatus: 'Wajib diisi',
        },
      })
    })

    it('should return errors when academicDegree validation failed', async () => {
      const result = await createLecturerAction({
        ...createRequest,
        academicDegree: '' as unknown as AcademicDegree,
      })

      expect(result).toMatchObject({
        errors: {
          academicDegree: 'Wajib diisi',
        },
      })
    })

    it('should return errors when rankId is null for asn status', async () => {
      const result = await createLecturerAction({
        ...createRequest,
        employmentStatus: EmploymentStatus.asn,
        rankId: null,
      })

      expect(result).toMatchObject({
        errors: {
          rankId: 'Wajib diisi',
        },
      })
    })

    it('should return errors when rankId is null for military status', async () => {
      const result = await createLecturerAction({
        ...createRequest,
        employmentStatus: EmploymentStatus.military,
        rankId: null,
      })

      expect(result).toMatchObject({
        errors: {
          rankId: 'Wajib diisi',
        },
      })
    })

    it('should succeed and send rankId as null when employmentStatus is contract', async () => {
      const result = await createLecturerAction({
        ...createRequest,
        employmentStatus: EmploymentStatus.contract,
        rankId: null,
      })

      expect(result).toMatchObject({
        data: getLecturerResponse('/lecturers', 'POST', 201).data,
      })
      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/lecturers', {
        json: {
          ...createRequest,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
        },
      })
    })

    it('should force rankId to null when employmentStatus is contract even if non-null rankId is passed', async () => {
      await createLecturerAction({
        ...createRequest,
        employmentStatus: EmploymentStatus.contract,
        rankId: 'stale-rank-id',
      })

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/lecturers', {
        json: {
          ...createRequest,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
        },
      })
    })

    it('should succeed and send functionalTitleId as null when not set', async () => {
      await createLecturerAction({
        ...createRequest,
        functionalTitleId: null,
      })

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/lecturers', {
        json: {
          ...createRequest,
          functionalTitleId: null,
        },
      })
    })

    it('should return error when /lecturers failed', async () => {
      const response = getLecturerResponse('/lecturers', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createLecturerAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return new lecturer when /lecturers success', async () => {
      const result = await createLecturerAction(createRequest)

      expect(result).toMatchObject({
        data: getLecturerResponse('/lecturers', 'POST', 201).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createLecturerAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/lecturers', {
        json: createRequest,
      })
    })

    it('should succeed for guest lecturer with null programId, employmentStatus, rankId, and functionalTitleId', async () => {
      const guestRequest: CreateLecturerRequest = {
        name: 'Andi Wijaya',
        displayName: 'Dr. Andi Wijaya, M.Sc.',
        type: LecturerType.guest,
        programId: 'stale-program-id',
        employmentStatus: EmploymentStatus.asn,
        rankId: 'stale-rank-id',
        functionalTitleId: 'stale-ft-id',
        academicDegree: AcademicDegree.doctorate,
      }

      const result = await createLecturerAction(guestRequest)

      expect(result).toMatchObject({
        data: getLecturerResponse('/lecturers', 'POST', 201).data,
      })
      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/lecturers', {
        json: {
          name: 'Andi Wijaya',
          displayName: 'Dr. Andi Wijaya, M.Sc.',
          type: LecturerType.guest,
          programId: null,
          employmentStatus: null,
          rankId: null,
          functionalTitleId: null,
          academicDegree: AcademicDegree.doctorate,
        },
      })
    })
  })

  describe('deleteLecturerAction', () => {
    it('should return error when /lecturers/id failed', async () => {
      const response = getLecturerResponse('/lecturers/id', 'DELETE', 500)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteLecturerAction('id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return success when /lecturers/id success', async () => {
      const result = await deleteLecturerAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteLecturerAction('lecturerId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/lecturers/lecturerId',
        {},
      )
    })
  })

  describe('updateLecturerAction', () => {
    const updateRequest: UpdateLecturerRequest = {
      name: 'Budi Santoso',
      displayName: 'Dr. Budi Santoso, M.T.',
      type: LecturerType.internal,
      programId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      employmentStatus: EmploymentStatus.asn,
      rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
      functionalTitleId: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
      academicDegree: AcademicDegree.doctorate,
    }

    it('should return errors when name validation failed', async () => {
      const result = await updateLecturerAction('id', {
        ...updateRequest,
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return errors when rankId is null for asn status', async () => {
      const result = await updateLecturerAction('id', {
        ...updateRequest,
        employmentStatus: EmploymentStatus.asn,
        rankId: null,
      })

      expect(result).toMatchObject({
        errors: {
          rankId: 'Wajib diisi',
        },
      })
    })

    it('should force rankId to null when employmentStatus is contract', async () => {
      await updateLecturerAction('lecturerId', {
        ...updateRequest,
        employmentStatus: EmploymentStatus.contract,
        rankId: 'stale-rank-id',
      })

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith(
        '/lecturers/lecturerId',
        {
          json: {
            ...updateRequest,
            employmentStatus: EmploymentStatus.contract,
            rankId: null,
          },
        },
      )
    })

    it('should return error when /lecturers/id returns 404', async () => {
      const response = getLecturerResponse('/lecturers/id', 'PUT', 404)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateLecturerAction('id', updateRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return error when /lecturers/id failed', async () => {
      const response = getLecturerResponse('/lecturers/id', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateLecturerAction('id', updateRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return updated lecturer when /lecturers/id success', async () => {
      const result = await updateLecturerAction('id', updateRequest)

      expect(result).toMatchObject({
        data: getLecturerResponse('/lecturers/id', 'PUT', 200).data,
      })
    })

    it('should call correct endpoint with full payload', async () => {
      await updateLecturerAction('lecturerId', updateRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith(
        '/lecturers/lecturerId',
        {
          json: updateRequest,
        },
      )
    })

    it('should force nullable fields to null when updating guest lecturer', async () => {
      await updateLecturerAction('lecturerId', {
        name: 'Andi Wijaya',
        displayName: 'Dr. Andi Wijaya, M.Sc.',
        type: LecturerType.guest,
        programId: 'stale-program-id',
        employmentStatus: EmploymentStatus.contract,
        rankId: 'stale-rank-id',
        functionalTitleId: 'stale-ft-id',
        academicDegree: AcademicDegree.master,
      })

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith(
        '/lecturers/lecturerId',
        {
          json: {
            name: 'Andi Wijaya',
            displayName: 'Dr. Andi Wijaya, M.Sc.',
            type: LecturerType.guest,
            programId: null,
            employmentStatus: null,
            rankId: null,
            functionalTitleId: null,
            academicDegree: AcademicDegree.master,
          },
        },
      )
    })
  })
})

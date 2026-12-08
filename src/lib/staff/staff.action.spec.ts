import { describe, expect, it, vi } from 'vitest'
import {
  createStaffAction,
  deleteStaffAction,
  updateStaffAction,
} from './staff.action'
import type { CreateStaffRequest, UpdateStaffRequest } from './staff.schema'
import { AcademicDegree, EmploymentStatus } from '../utils'
import { getStaffResponse } from '../../../test/mock/http-response/staff.response'
import httpClient from '../common/http-client/http-client.browser'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getStaffResponse('/staff', 'POST', 201)
    }),
    put: vi.fn().mockImplementation(() => {
      return getStaffResponse('/staff/id', 'PUT', 200)
    }),
    delete: vi.fn().mockImplementation(() => {
      return getStaffResponse('/staff/id', 'DELETE', 204)
    }),
  },
}))

describe('StaffAction', () => {
  describe('createStaffAction', () => {
    const createRequest: CreateStaffRequest = {
      name: 'Siti Rahayu',
      displayName: 'Siti Rahayu, S.Kom.',
      facultyId: null,
      programId: null,
      employmentStatus: EmploymentStatus.asn,
      rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      functionalTitleId: null,
      academicDegree: AcademicDegree.bachelor,
    }

    it('should return errors when validation failed', async () => {
      const result = await createStaffAction({
        name: '',
        displayName: '',
        facultyId: null,
        programId: null,
        employmentStatus: 'invalid' as EmploymentStatus,
        rankId: null,
        functionalTitleId: null,
        academicDegree: 'invalid' as AcademicDegree,
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
          displayName: 'Wajib diisi',
          employmentStatus: 'Wajib diisi',
          academicDegree: 'Wajib diisi',
        },
      })
    })

    it('should return error when facultyId and programId are both provided', async () => {
      const result = await createStaffAction({
        ...createRequest,
        facultyId: 'faculty-1',
        programId: 'program-1',
      })

      expect(result).toMatchObject({
        errors: {
          programId: 'Tidak boleh memilih fakultas dan program studi bersamaan',
        },
      })
    })

    it('should return error when rankId is missing for asn employmentStatus', async () => {
      const result = await createStaffAction({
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

    it('should return error when rankId is missing for military employmentStatus', async () => {
      const result = await createStaffAction({
        ...createRequest,
        employmentStatus: EmploymentStatus.military,
        rankId: '',
      })

      expect(result).toMatchObject({
        errors: {
          rankId: 'Wajib diisi',
        },
      })
    })

    it('should normalize rankId to null for contract and empty optional ids to null', async () => {
      await createStaffAction({
        ...createRequest,
        facultyId: '',
        programId: '',
        employmentStatus: EmploymentStatus.contract,
        rankId: 'rank-should-be-cleared',
        functionalTitleId: '   ',
      })

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/staff', {
        json: {
          name: createRequest.name,
          displayName: createRequest.displayName,
          facultyId: null,
          programId: null,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: createRequest.academicDegree,
        },
      })
    })

    it('should return error when /staff returns 401', async () => {
      const response = getStaffResponse('/staff', 'POST', 401)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createStaffAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /staff returns 409', async () => {
      const response = getStaffResponse('/staff', 'POST', 409)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createStaffAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /staff failed', async () => {
      const response = getStaffResponse('/staff', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createStaffAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return new staff when /staff success', async () => {
      const result = await createStaffAction(createRequest)

      expect(result).toMatchObject({
        data: getStaffResponse('/staff', 'POST', 201).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createStaffAction({
        ...createRequest,
        facultyId: 'faculty-1',
        functionalTitleId: 'ft-1',
      })

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/staff', {
        json: {
          name: createRequest.name,
          displayName: createRequest.displayName,
          facultyId: 'faculty-1',
          programId: null,
          employmentStatus: createRequest.employmentStatus,
          rankId: createRequest.rankId,
          functionalTitleId: 'ft-1',
          academicDegree: createRequest.academicDegree,
        },
      })
    })
  })

  describe('deleteStaffAction', () => {
    it('should return error when /staff/id returns 401', async () => {
      const response = getStaffResponse('/staff/id', 'DELETE', 401)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteStaffAction('id')

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /staff/id returns 404', async () => {
      const response = getStaffResponse('/staff/id', 'DELETE', 404)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteStaffAction('id')

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /staff/id failed', async () => {
      const response = getStaffResponse('/staff/id', 'DELETE', 500)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteStaffAction('id')

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return success when /staff/id success', async () => {
      const result = await deleteStaffAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteStaffAction('staffId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/staff/staffId',
        {},
      )
    })
  })

  describe('updateStaffAction', () => {
    const updateRequest: UpdateStaffRequest = {
      name: 'Siti Rahayu Revisi',
      displayName: 'Siti Rahayu, M.Kom.',
      facultyId: 'faculty-1',
      programId: null,
      employmentStatus: EmploymentStatus.asn,
      rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      functionalTitleId: 'ft-1',
      academicDegree: AcademicDegree.master,
    }

    it('should return errors when validation failed', async () => {
      const result = await updateStaffAction('id', {
        name: '',
        displayName: '',
        facultyId: null,
        programId: null,
        employmentStatus: 'invalid' as EmploymentStatus,
        rankId: null,
        functionalTitleId: null,
        academicDegree: 'invalid' as AcademicDegree,
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
          displayName: 'Wajib diisi',
          employmentStatus: 'Wajib diisi',
          academicDegree: 'Wajib diisi',
        },
      })
    })

    it('should return error when facultyId and programId are both provided', async () => {
      const result = await updateStaffAction('id', {
        ...updateRequest,
        facultyId: 'faculty-1',
        programId: 'program-1',
      })

      expect(result).toMatchObject({
        errors: {
          programId: 'Tidak boleh memilih fakultas dan program studi bersamaan',
        },
      })
    })

    it('should return error when rankId is missing for asn or military', async () => {
      const asnResult = await updateStaffAction('id', {
        ...updateRequest,
        employmentStatus: EmploymentStatus.asn,
        rankId: null,
      })

      expect(asnResult).toMatchObject({
        errors: {
          rankId: 'Wajib diisi',
        },
      })

      const milResult = await updateStaffAction('id', {
        ...updateRequest,
        employmentStatus: EmploymentStatus.military,
        rankId: '',
      })

      expect(milResult).toMatchObject({
        errors: {
          rankId: 'Wajib diisi',
        },
      })
    })

    it('should normalize rankId to null for contract and empty optional ids to null', async () => {
      await updateStaffAction('staffId', {
        ...updateRequest,
        facultyId: '',
        programId: '',
        employmentStatus: EmploymentStatus.contract,
        rankId: 'rank-should-be-cleared',
        functionalTitleId: ' ',
      })

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith('/staff/staffId', {
        json: {
          name: updateRequest.name,
          displayName: updateRequest.displayName,
          facultyId: null,
          programId: null,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: updateRequest.academicDegree,
        },
      })
    })

    it('should return error when /staff/id returns 401', async () => {
      const response = getStaffResponse('/staff/id', 'PUT', 401)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateStaffAction('id', updateRequest)

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /staff/id returns 404', async () => {
      const response = getStaffResponse('/staff/id', 'PUT', 404)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateStaffAction('id', updateRequest)

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /staff/id returns 409', async () => {
      const response = getStaffResponse('/staff/id', 'PUT', 409)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateStaffAction('id', updateRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /staff/id failed', async () => {
      const response = getStaffResponse('/staff/id', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateStaffAction('id', updateRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return updated staff when /staff/id success', async () => {
      const result = await updateStaffAction('id', updateRequest)

      expect(result).toMatchObject({
        data: getStaffResponse('/staff/id', 'PUT', 200).data,
      })
    })

    it('should call correct endpoint', async () => {
      await updateStaffAction('staffId', updateRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith('/staff/staffId', {
        json: {
          name: updateRequest.name,
          displayName: updateRequest.displayName,
          facultyId: updateRequest.facultyId,
          programId: updateRequest.programId,
          employmentStatus: updateRequest.employmentStatus,
          rankId: updateRequest.rankId,
          functionalTitleId: updateRequest.functionalTitleId,
          academicDegree: updateRequest.academicDegree,
        },
      })
    })
  })
})

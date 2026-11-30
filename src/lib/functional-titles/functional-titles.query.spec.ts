import { beforeEach, describe, expect, it } from 'vitest'
import { getFunctionalTitleResponse } from '../../../test/mock/http-response/functional-title.response'
import {
  getFunctionalTitleByIdQuery,
  getFunctionalTitlesQuery,
} from './functional-titles.query'
import type { PaginatedData } from '../common/pagination'
import type { FunctionalTitle } from './functional-titles.types'
import httpClient from '../../../test/mock/http-client'
import type {
  HTTPResponse,
  PaginatedHTTPResponse,
} from '../common/http-client/common.http-client'

describe('FunctionalTitleQuery', () => {
  describe('getFunctionalTitlesQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getFunctionalTitleResponse(
            '/functional-titles',
            'GET',
            200,
          ) as PaginatedHTTPResponse<FunctionalTitle>,
      )
    })

    it('should return error when /functional-titles failed', async () => {
      const response = getFunctionalTitleResponse(
        '/functional-titles',
        'GET',
        500,
      )
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getFunctionalTitlesQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct functional titles when /functional-titles success', async () => {
      const result = await getFunctionalTitlesQuery(httpClient)

      const expected = getFunctionalTitleResponse(
        '/functional-titles',
        'GET',
        200,
      ) as PaginatedData<FunctionalTitle>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getFunctionalTitlesQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/functional-titles',
        {},
        {},
      )
    })

    it('should call correct endpoint with params', async () => {
      await getFunctionalTitlesQuery(httpClient, {
        search: 'lektor',
      })

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/functional-titles',
        {},
        { search: 'lektor' },
      )
    })
  })

  describe('getFunctionalTitleByIdQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options) =>
          getFunctionalTitleResponse(
            '/functional-titles/id',
            'GET',
            200,
          ) as HTTPResponse<FunctionalTitle>,
      )
    })

    it('should return error when /functional-titles/id returns 404', async () => {
      const response = getFunctionalTitleResponse(
        '/functional-titles/id',
        'GET',
        404,
      )
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await getFunctionalTitleByIdQuery(httpClient, 'id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return error when /functional-titles/id failed', async () => {
      const response = getFunctionalTitleResponse(
        '/functional-titles/id',
        'GET',
        500,
      )
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await getFunctionalTitleByIdQuery(httpClient, 'id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return functional title when /functional-titles/id success', async () => {
      const result = await getFunctionalTitleByIdQuery(httpClient, 'id')

      const expected = getFunctionalTitleResponse(
        '/functional-titles/id',
        'GET',
        200,
      )
      expect(result).toMatchObject({
        data: expected.data,
      })
    })

    it('should call correct endpoint', async () => {
      await getFunctionalTitleByIdQuery(httpClient, 'functionalTitleId')

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/functional-titles/functionalTitleId',
        {},
      )
    })
  })
})

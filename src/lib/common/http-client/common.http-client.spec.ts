import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createHttpClient, type HTTPClient } from './common.http-client'
import type { Axios } from 'axios'

describe('httpClient', () => {
  const mockResponse = {
    status: 200,
    data: {
      id: 'lol',
    },
  }
  const mockErrorResponse = {
    status: 500,
    title: 'Title',
    detail: 'Detail',
  }

  let getMock = vi.fn().mockResolvedValue({ status: 200, data: mockResponse })
  let postMock = vi.fn().mockResolvedValue({ status: 200, data: mockResponse })
  let putMock = vi.fn().mockResolvedValue({ status: 200, data: mockResponse })
  let deleteMock = vi.fn().mockResolvedValue({ status: 204, data: undefined })
  let axiosMock = {
    get: getMock,
    post: postMock,
    put: putMock,
    delete: deleteMock,
  }
  let httpClient: HTTPClient

  beforeEach(() => {
    httpClient = createHttpClient(axiosMock as unknown as Axios)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('post', () => {
    it('should do correct axios request to the url', async () => {
      await httpClient.post('/external', {
        headers: { Authorization: 'Bearer accessToken' },
        json: {
          name: 'lol',
        },
      })

      expect(axiosMock.post).toHaveBeenCalledExactlyOnceWith(
        '/external',
        {
          name: 'lol',
        },
        expect.objectContaining({
          headers: { Authorization: 'Bearer accessToken' },
        }),
      )
    })

    it('should forward formatted response when success', async () => {
      const result = await httpClient.post('/external', {
        headers: { Authorization: 'Bearer accessToken' },
      })

      expect(result).toStrictEqual(mockResponse)
    })

    it('should forward formatted response when failed', async () => {
      axiosMock.post.mockResolvedValueOnce({
        status: 500,
        data: mockErrorResponse,
      })

      const result = await httpClient.post('/external', {
        headers: { Authorization: 'Bearer accessToken' },
      })

      expect(result).toStrictEqual({
        status: 500,
        error: mockErrorResponse,
      })
    })
  })

  describe('put', () => {
    it('should do correct axios request to the url', async () => {
      await httpClient.put('/external', {
        headers: { Authorization: 'Bearer accessToken' },
        json: {
          name: 'lol',
        },
      })

      expect(axiosMock.put).toHaveBeenCalledExactlyOnceWith(
        '/external',
        {
          name: 'lol',
        },
        expect.objectContaining({
          headers: { Authorization: 'Bearer accessToken' },
        }),
      )
    })

    it('should forward formatted response when success', async () => {
      const result = await httpClient.put('/external', {
        headers: { Authorization: 'Bearer accessToken' },
      })

      expect(result).toStrictEqual(mockResponse)
    })

    it('should forward formatted response when failed', async () => {
      axiosMock.put.mockResolvedValueOnce({
        status: 500,
        data: mockErrorResponse,
      })

      const result = await httpClient.put('/external', {
        headers: { Authorization: 'Bearer accessToken' },
      })

      expect(result).toStrictEqual({
        status: 500,
        error: mockErrorResponse,
      })
    })
  })

  describe('get', () => {
    it('should do correct axios request to url', async () => {
      await httpClient.get('/external', {
        headers: {
          Authorization: 'Bearer accessToken',
        },
      })

      expect(axiosMock.get).toHaveBeenCalledExactlyOnceWith(
        '/external',
        expect.objectContaining({
          headers: {
            Authorization: 'Bearer accessToken',
          },
        }),
      )
    })

    it('should do correct axios request to url with params', async () => {
      await httpClient.get('/external', {}, { page: 1, pageSize: 100 })

      expect(axiosMock.get).toHaveBeenCalledExactlyOnceWith(
        '/external?page=1&pageSize=100',
        expect.anything(),
      )
    })

    it('should drop undefined and null params while preserving falsy defined values', async () => {
      await httpClient.get(
        '/external',
        {},
        {
          page: 1,
          pageSize: undefined,
          search: '',
          active: false,
          offset: 0,
          facultyId: null,
        },
      )

      expect(axiosMock.get).toHaveBeenCalledExactlyOnceWith(
        '/external?page=1&search=&active=false&offset=0',
        expect.anything(),
      )
    })

    it('should omit trailing ? when params is empty', async () => {
      await httpClient.get('/external', {}, {})

      expect(axiosMock.get).toHaveBeenCalledExactlyOnceWith(
        '/external',
        expect.anything(),
      )
    })

    it('should omit trailing ? when all params are undefined or null', async () => {
      await httpClient.get(
        '/external',
        {},
        {
          page: undefined,
          pageSize: undefined,
          search: null,
        },
      )

      expect(axiosMock.get).toHaveBeenCalledExactlyOnceWith(
        '/external',
        expect.anything(),
      )
    })

    it('should forward formatted response when success', async () => {
      const result = await httpClient.get('/external', {})

      expect(result).toStrictEqual(mockResponse)
    })

    it('should forward formatted response when failed', async () => {
      axiosMock.get.mockResolvedValueOnce({
        status: 500,
        data: mockErrorResponse,
      })

      const result = await httpClient.get('/external', {})

      expect(result).toStrictEqual({
        status: 500,
        error: mockErrorResponse,
      })
    })
  })

  describe('deleteMethod', () => {
    it('should do correct axios request to url', async () => {
      await httpClient.delete('/external', {
        headers: {
          Authorization: 'Bearer accessToken',
        },
      })

      expect(axiosMock.delete).toHaveBeenCalledExactlyOnceWith(
        '/external',
        expect.objectContaining({
          headers: {
            Authorization: 'Bearer accessToken',
          },
        }),
      )
    })

    it('should forward formatted response when success', async () => {
      const result = await httpClient.delete('/external', {})

      expect(result).toStrictEqual({ status: 204 })
    })

    it('should forward formatted response when failed', async () => {
      axiosMock.delete.mockResolvedValueOnce({
        status: 500,
        data: mockErrorResponse,
      })

      const result = await httpClient.delete('/external', {})

      expect(result).toStrictEqual({
        status: 500,
        error: mockErrorResponse,
      })
    })
  })
})

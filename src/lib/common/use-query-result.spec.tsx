import { describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import {
  useQueryResultEffect,
  type QueryResultHelpers,
} from './use-query-result'
import type { ActionState } from './types'

describe('useQueryResultEffect', () => {
  it('should not invoke onResult when result is undefined', () => {
    const onResult = vi.fn()
    const refresh = vi.fn()

    renderHook(() => useQueryResultEffect(undefined, false, refresh, onResult))

    expect(onResult).not.toHaveBeenCalled()
  })

  it('should not invoke onResult when isFetching is true', () => {
    const onResult = vi.fn()
    const refresh = vi.fn()
    const result: ActionState<null, string> = { data: 'ok' }

    renderHook(() => useQueryResultEffect(result, true, refresh, onResult))

    expect(onResult).not.toHaveBeenCalled()
  })

  it('should invoke onResult once when settled with data or error', () => {
    const onResult = vi.fn()
    const refresh = vi.fn()
    const dataResult: ActionState<null, string> = { data: 'ok' }

    const { rerender } = renderHook(
      ({ res, fetching }) =>
        useQueryResultEffect(res, fetching, refresh, onResult),
      {
        initialProps: {
          res: dataResult as ActionState<null, string>,
          fetching: false,
        },
      },
    )

    expect(onResult).toHaveBeenCalledExactlyOnceWith(dataResult, {
      refresh: expect.any(Function),
    })

    const errorResult: ActionState<null, string> = {
      error: { status: 500, title: 'Error', detail: 'Failed' },
    }
    rerender({ res: errorResult, fetching: false })

    expect(onResult).toHaveBeenCalledTimes(2)
    expect(onResult).toHaveBeenLastCalledWith(errorResult, {
      refresh: expect.any(Function),
    })
  })

  it('should not re-invoke onResult when callback identity changes without result or fetching change', () => {
    const refresh = vi.fn()
    const result: ActionState<null, string> = { data: 'ok' }
    const firstCallback = vi.fn()
    const secondCallback = vi.fn()

    const { rerender } = renderHook(
      ({ cb }) => useQueryResultEffect(result, false, refresh, cb),
      { initialProps: { cb: firstCallback } },
    )

    expect(firstCallback).toHaveBeenCalledOnce()

    rerender({ cb: secondCallback })

    expect(firstCallback).toHaveBeenCalledOnce()
    expect(secondCallback).not.toHaveBeenCalled()
  })

  it('should re-invoke onResult after a refetch cycle even with the same result object', () => {
    const onResult = vi.fn()
    const refresh = vi.fn()
    const result: ActionState<null, string> = { data: 'ok' }

    const { rerender } = renderHook(
      ({ fetching }) =>
        useQueryResultEffect(result, fetching, refresh, onResult),
      { initialProps: { fetching: false } },
    )

    expect(onResult).toHaveBeenCalledTimes(1)

    rerender({ fetching: true })
    expect(onResult).toHaveBeenCalledTimes(1)

    rerender({ fetching: false })
    expect(onResult).toHaveBeenCalledTimes(2)
  })

  it('should call the latest refresh callback via helpers.refresh', () => {
    let capturedHelpers: QueryResultHelpers | undefined
    const firstRefresh = vi.fn()
    const secondRefresh = vi.fn()
    const result: ActionState<null, string> = {
      error: { status: 500, title: 'Error', detail: 'Failed' },
    }

    const { rerender } = renderHook(
      ({ fetching, refreshFn }) =>
        useQueryResultEffect(result, fetching, refreshFn, (_res, helpers) => {
          capturedHelpers = helpers
        }),
      { initialProps: { fetching: true, refreshFn: firstRefresh } },
    )

    rerender({ fetching: false, refreshFn: secondRefresh })
    capturedHelpers?.refresh()

    expect(firstRefresh).not.toHaveBeenCalled()
    expect(secondRefresh).toHaveBeenCalledOnce()
  })
})

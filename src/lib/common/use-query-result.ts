'use client'

import { useEffect, useEffectEvent } from 'react'
import type { ActionState } from './types'

export type QueryResultHelpers = {
  refresh: () => void
}

export type QueryHookOptions<TData> = {
  onResult?: (
    result: ActionState<null, TData>,
    helpers: QueryResultHelpers,
  ) => void
}

export function useQueryResultEffect<TData>(
  result: ActionState<null, TData> | undefined,
  isFetching: boolean,
  refresh: () => void,
  onResult?: (
    result: ActionState<null, TData>,
    helpers: QueryResultHelpers,
  ) => void,
) {
  const handleResult = useEffectEvent(
    (settledResult: ActionState<null, TData>) => {
      onResult?.(settledResult, { refresh })
    },
  )

  useEffect(() => {
    if (isFetching || !result) return
    handleResult(result)
  }, [isFetching, result])
}

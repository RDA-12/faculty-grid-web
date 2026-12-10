'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { isSameScope, type DashboardScope } from '@/lib/common/dashboard-scope'

type DashboardScopeContextValue = {
  scope: DashboardScope
  setScope: (scope: DashboardScope) => void
}

const DEFAULT_SCOPE: DashboardScope = { type: 'university' }

const DashboardScopeContext = createContext<DashboardScopeContextValue>({
  scope: DEFAULT_SCOPE,
  setScope: () => {},
})

type DashboardScopeProviderProps = {
  initialScope: DashboardScope
  children: ReactNode
}

/**
 * Provides the active dashboard scope to client components and syncs with SSR updates.
 */
export function DashboardScopeProvider({
  initialScope,
  children,
}: DashboardScopeProviderProps) {
  const [prevInitialScope, setPrevInitialScope] =
    useState<DashboardScope>(initialScope)
  const [scope, setScope] = useState<DashboardScope>(initialScope)

  if (!isSameScope(prevInitialScope, initialScope)) {
    setPrevInitialScope(initialScope)
    setScope(initialScope)
  }

  return (
    <DashboardScopeContext.Provider value={{ scope, setScope }}>
      {children}
    </DashboardScopeContext.Provider>
  )
}

export function useDashboardScope(): DashboardScopeContextValue {
  return useContext(DashboardScopeContext)
}

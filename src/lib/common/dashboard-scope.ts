import z from 'zod'
import { Role, type UserRole } from '../users/user.types'

export const DashboardScopeSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('university'),
  }),
  z.object({
    type: z.literal('faculty'),
    facultyId: z
      .string({ error: 'Form tidak valid' })
      .trim()
      .min(1, { error: 'Wajib diisi' }),
  }),
  z.object({
    type: z.literal('program'),
    programId: z
      .string({ error: 'Form tidak valid' })
      .trim()
      .min(1, { error: 'Wajib diisi' }),
  }),
])

export type DashboardScope = z.infer<typeof DashboardScopeSchema>

const PROGRAM_ALLOWED_PREFIXES = [
  '/dashboard/staff',
  '/dashboard/lecturers',
  '/dashboard/guest-lecturers',
  '/dashboard/courses',
  '/dashboard/course-offerings',
  '/dashboard/course-offering-schedules',
  '/dashboard/users',
] as const

const FACULTY_ALLOWED_PREFIXES = [
  '/dashboard/programs',
  ...PROGRAM_ALLOWED_PREFIXES,
] as const

/**
 * Returns a stable string identifier for deduplicating and comparing dashboard scopes.
 */
export function getScopeKey(scope: DashboardScope): string {
  switch (scope.type) {
    case 'university':
      return 'university'
    case 'faculty':
      return `faculty:${scope.facultyId}`
    case 'program':
      return `program:${scope.programId}`
  }
}

export function isSameScope(
  a?: DashboardScope | null,
  b?: DashboardScope | null,
): boolean {
  if (!a || !b) return a === b
  return getScopeKey(a) === getScopeKey(b)
}

export function userRoleToScope(userRole: UserRole): DashboardScope | null {
  switch (userRole.role) {
    case Role.admin:
      return { type: 'university' }
    case Role.adminFaculty: {
      const facultyId = userRole.facultyId?.trim()
      return facultyId ? { type: 'faculty', facultyId } : null
    }
    case Role.adminProgram: {
      const programId = userRole.programId?.trim()
      return programId ? { type: 'program', programId } : null
    }
  }
}

/**
 * Converts user roles to deduplicated dashboard scopes preserving role order.
 */
export function getAvailableScopes(roles: UserRole[]): DashboardScope[] {
  const scopes: DashboardScope[] = []
  const seen = new Set<string>()

  for (const role of roles) {
    const scope = userRoleToScope(role)
    if (!scope) continue
    const key = getScopeKey(scope)
    if (seen.has(key)) continue
    seen.add(key)
    scopes.push(scope)
  }

  return scopes
}

export function getInitialScope(roles: UserRole[]): DashboardScope | null {
  return getAvailableScopes(roles)[0] ?? null
}

export function isScopeAllowedForRoles(
  scope: DashboardScope,
  roles: UserRole[],
): boolean {
  return getAvailableScopes(roles).some((allowed) =>
    isSameScope(allowed, scope),
  )
}

function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1)
  }
  return pathname
}

/**
 * Single source of truth for route and sidebar menu access per dashboard scope.
 */
export function isDashboardPathAllowed(
  pathname: string,
  scope: DashboardScope,
): boolean {
  const normalized = normalizePathname(pathname)
  if (scope.type === 'university') return true
  if (normalized === '/dashboard') return true

  const allowedPrefixes =
    scope.type === 'faculty'
      ? FACULTY_ALLOWED_PREFIXES
      : PROGRAM_ALLOWED_PREFIXES

  return allowedPrefixes.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  )
}

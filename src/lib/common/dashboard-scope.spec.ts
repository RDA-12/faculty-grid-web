import { describe, expect, it } from 'vitest'
import { Role, type UserRole } from '../users/user.types'
import {
  type DashboardScope,
  DashboardScopeSchema,
  getAvailableScopes,
  getInitialScope,
  getScopeKey,
  isDashboardPathAllowed,
  isSameScope,
  isScopeAllowedForRoles,
  userRoleToScope,
} from './dashboard-scope'

describe('dashboard-scope', () => {
  describe('DashboardScopeSchema', () => {
    it('should validate university, faculty, and program scopes', () => {
      expect(
        DashboardScopeSchema.safeParse({ type: 'university' }).success,
      ).toBe(true)
      expect(
        DashboardScopeSchema.safeParse({
          type: 'faculty',
          facultyId: 'fac-1',
        }).success,
      ).toBe(true)
      expect(
        DashboardScopeSchema.safeParse({
          type: 'program',
          programId: 'prog-1',
        }).success,
      ).toBe(true)
    })

    it('should fail validation for empty ids or unknown scope types', () => {
      expect(
        DashboardScopeSchema.safeParse({ type: 'faculty', facultyId: '   ' })
          .success,
      ).toBe(false)
      expect(
        DashboardScopeSchema.safeParse({ type: 'program', programId: '' })
          .success,
      ).toBe(false)
      expect(
        DashboardScopeSchema.safeParse({ type: 'department' }).success,
      ).toBe(false)
    })
  })

  describe('userRoleToScope & getAvailableScopes & getInitialScope', () => {
    it('should map each role correctly and ignore invalid faculty/program roles', () => {
      expect(userRoleToScope({ role: Role.admin })).toEqual({
        type: 'university',
      })
      expect(
        userRoleToScope({ role: Role.adminFaculty, facultyId: 'fac-1' }),
      ).toEqual({
        type: 'faculty',
        facultyId: 'fac-1',
      })
      expect(
        userRoleToScope({ role: Role.adminFaculty, facultyId: '  ' }),
      ).toBeNull()
      expect(
        userRoleToScope({ role: Role.adminProgram, programId: 'prog-1' }),
      ).toEqual({
        type: 'program',
        programId: 'prog-1',
      })
      expect(
        userRoleToScope({ role: Role.adminProgram, programId: null }),
      ).toBeNull()
    })

    it('should preserve role order and deduplicate scopes', () => {
      const roles: UserRole[] = [
        { role: Role.adminFaculty, facultyId: 'fac-1' },
        { role: Role.admin },
        { role: Role.adminFaculty, facultyId: 'fac-1' },
        { role: Role.adminProgram, programId: null },
        { role: Role.adminProgram, programId: 'prog-1' },
      ]

      expect(getAvailableScopes(roles)).toEqual([
        { type: 'faculty', facultyId: 'fac-1' },
        { type: 'university' },
        { type: 'program', programId: 'prog-1' },
      ])
    })

    it('should return first valid scope or null when empty', () => {
      expect(
        getInitialScope([
          { role: Role.adminFaculty, facultyId: null },
          { role: Role.adminProgram, programId: 'prog-1' },
          { role: Role.admin },
        ]),
      ).toEqual({ type: 'program', programId: 'prog-1' })

      expect(getInitialScope([])).toBeNull()
      expect(
        getInitialScope([{ role: Role.adminFaculty, facultyId: '' }]),
      ).toBeNull()
    })
  })

  describe('getScopeKey, isSameScope & isScopeAllowedForRoles', () => {
    it('should compare scopes accurately', () => {
      const uni: DashboardScope = { type: 'university' }
      const fac1: DashboardScope = { type: 'faculty', facultyId: 'fac-1' }
      const fac2: DashboardScope = { type: 'faculty', facultyId: 'fac-2' }
      const prog1: DashboardScope = { type: 'program', programId: 'prog-1' }

      expect(getScopeKey(uni)).toBe('university')
      expect(getScopeKey(fac1)).toBe('faculty:fac-1')
      expect(getScopeKey(prog1)).toBe('program:prog-1')

      expect(isSameScope(uni, { type: 'university' })).toBe(true)
      expect(isSameScope(fac1, fac2)).toBe(false)
      expect(isSameScope(null, null)).toBe(true)
      expect(isSameScope(uni, null)).toBe(false)
    })

    it('should validate if scope is allowed for user roles', () => {
      const roles: UserRole[] = [
        { role: Role.adminFaculty, facultyId: 'fac-1' },
        { role: Role.adminProgram, programId: 'prog-1' },
      ]

      expect(
        isScopeAllowedForRoles({ type: 'faculty', facultyId: 'fac-1' }, roles),
      ).toBe(true)
      expect(
        isScopeAllowedForRoles({ type: 'faculty', facultyId: 'fac-2' }, roles),
      ).toBe(false)
      expect(isScopeAllowedForRoles({ type: 'university' }, roles)).toBe(false)
    })
  })

  describe('isDashboardPathAllowed', () => {
    const universityScope: DashboardScope = { type: 'university' }
    const facultyScope: DashboardScope = {
      type: 'faculty',
      facultyId: 'fac-1',
    }
    const programScope: DashboardScope = {
      type: 'program',
      programId: 'prog-1',
    }

    it('should allow all dashboard paths for university scope', () => {
      expect(isDashboardPathAllowed('/dashboard', universityScope)).toBe(true)
      expect(
        isDashboardPathAllowed('/dashboard/faculties', universityScope),
      ).toBe(true)
      expect(
        isDashboardPathAllowed('/dashboard/buildings', universityScope),
      ).toBe(true)
    })

    it('should allow only faculty-scoped paths for faculty scope', () => {
      const allowed = [
        '/dashboard',
        '/dashboard/',
        '/dashboard/programs',
        '/dashboard/programs/123',
        '/dashboard/staff',
        '/dashboard/lecturers',
        '/dashboard/guest-lecturers',
        '/dashboard/courses',
        '/dashboard/course-offerings',
        '/dashboard/course-offering-schedules',
        '/dashboard/users',
        '/dashboard/users/profile',
      ]
      for (const path of allowed) {
        expect(isDashboardPathAllowed(path, facultyScope)).toBe(true)
      }

      const disallowed = [
        '/dashboard/faculties',
        '/dashboard/ranks',
        '/dashboard/titles',
        '/dashboard/functional-titles',
        '/dashboard/buildings',
        '/dashboard/rooms',
        '/dashboard/academic-years',
        '/dashboard/terms',
        '/dashboard/cohorts',
      ]
      for (const path of disallowed) {
        expect(isDashboardPathAllowed(path, facultyScope)).toBe(false)
      }
    })

    it('should disallow /dashboard/programs in program scope', () => {
      expect(isDashboardPathAllowed('/dashboard', programScope)).toBe(true)
      expect(isDashboardPathAllowed('/dashboard/programs', programScope)).toBe(
        false,
      )
      expect(
        isDashboardPathAllowed('/dashboard/programs/123', programScope),
      ).toBe(false)
      expect(isDashboardPathAllowed('/dashboard/courses', programScope)).toBe(
        true,
      )
      expect(
        isDashboardPathAllowed('/dashboard/users/profile', programScope),
      ).toBe(true)
      expect(isDashboardPathAllowed('/dashboard/buildings', programScope)).toBe(
        false,
      )
    })
  })
})

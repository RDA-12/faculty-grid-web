import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import UserProfileForm from './user-profile-form'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import {
  updateCurrentUserAction,
  updateUserAction,
} from '@/lib/users/users.action'
import {
  getCurrentUserQuery,
  type GetCurrentUserQueryResult,
} from '@/lib/users/users.query'
import type { ActionState } from '@/lib/common/types'
import { useQueryResultEffect } from '@/lib/common/use-query-result'
import type {
  UpdateCurrentUserRequest,
  UpdateUserRequest,
} from '@/lib/users/users.schema'
import { Role, type User } from '@/lib/users/user.types'
import type { Faculty } from '@/lib/faculties/faculty.types'
import type { Program } from '@/lib/programs/program.types'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import { useProgram } from '@/lib/programs/programs.hook'
import { useRouter } from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/users/users.action', () => ({
  updateUserAction: vi.fn(),
  updateCurrentUserAction: vi.fn(),
}))

vi.mock('@/lib/users/users.query', () => ({
  getCurrentUserQuery: vi.fn(),
}))

const faculties: Faculty[] = [
  {
    id: 'faculty-1',
    name: 'Fakultas Teknik',
  },
  {
    id: 'faculty-2',
    name: 'Fakultas Ekonomi',
  },
]

const programs: Program[] = [
  {
    id: 'program-1',
    name: 'Sistem Informasi',
    facultyId: 'faculty-1',
    degreeLevel: ProgramDegreeLevel.bachelor,
  },
  {
    id: 'program-2',
    name: 'Informatika',
    facultyId: 'faculty-1',
    degreeLevel: ProgramDegreeLevel.bachelor,
  },
]

vi.mock('@/lib/faculties/faculties.hook', () => ({
  useFaculties: vi.fn(),
  useFaculty: vi.fn(),
}))

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn(),
  useProgram: vi.fn(),
}))

import { useFaculties } from '@/lib/faculties/faculties.hook'
import { usePrograms } from '@/lib/programs/programs.hook'

describe('UserProfileForm', () => {
  const replaceMock = vi.fn()
  const useRouterMock: unknown = {
    replace: replaceMock,
  }

  const baseUser: User = {
    id: 'user-1',
    name: 'Admin Uni',
    email: 'admin@uni.com',
    roles: [{ role: Role.admin }],
  }

  const scopedUser: User = {
    id: 'user-2',
    name: 'Multi Role',
    email: 'multi@uni.com',
    roles: [
      { role: Role.adminFaculty, facultyId: faculties[0].id },
      { role: Role.adminProgram, programId: programs[0].id },
    ],
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(getCurrentUserQuery).mockResolvedValue({ data: baseUser })
    vi.mocked(useFaculties).mockReturnValue({
      faculties: {
        data: faculties,
        pagination: { page: 1, pageSize: 5, total: 2 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useFaculty).mockImplementation((id) => ({
      faculty: faculties.find((f) => f.id === id) ?? null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    }))
    vi.mocked(usePrograms).mockReturnValue({
      programs: {
        data: programs,
        pagination: { page: 1, pageSize: 5, total: 2 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useProgram).mockImplementation((id) => ({
      program: programs.find((p) => p.id === id) ?? null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    }))
  })

  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /perbarui pengguna/i }))
  }

  async function selectRoleInRow(
    user: UserEvent,
    rowIndex: number,
    roleName: string,
  ) {
    const row = screen.getByTestId(`role-row-${rowIndex}`)
    await user.click(within(row).getByRole('combobox', { name: /role/i }))
    await user.click(screen.getByRole('option', { name: roleName }))
  }

  async function selectFacultyInRow(
    user: UserEvent,
    rowIndex: number,
    facultyName: string,
  ) {
    const row = screen.getByTestId(`role-row-${rowIndex}`)
    await user.click(
      within(row).getByRole('combobox', { name: 'Pilih fakultas' }),
    )
    await user.click(screen.getByRole('option', { name: facultyName }))
  }

  async function selectProgramInRow(
    user: UserEvent,
    rowIndex: number,
    programName: string,
  ) {
    const row = screen.getByTestId(`role-row-${rowIndex}`)
    await user.click(
      within(row).getByRole('combobox', { name: 'Pilih program studi' }),
    )
    await user.click(screen.getByRole('option', { name: programName }))
  }

  describe('initialData Mode', () => {
    describe('Render', () => {
      it('should prefill name, email, and role rows without rendering password field', () => {
        render(<UserProfileForm initialData={baseUser} />)

        expect(screen.getByTestId('UserProfileForm')).toBeVisible()
        expect(screen.getByLabelText(/^nama$/i)).toHaveValue(baseUser.name)
        expect(screen.getByLabelText(/email/i)).toHaveValue(baseUser.email)
        expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument()
        expect(screen.getByTestId('role-row-0')).toBeVisible()
        expect(
          within(screen.getByTestId('role-row-0')).getByRole('combobox', {
            name: /role/i,
          }),
        ).toHaveTextContent('Admin')
        expect(
          screen.getByRole('button', { name: 'Hapus role 1' }),
        ).toBeDisabled()
        expect(
          screen.getByRole('button', { name: /perbarui pengguna/i }),
        ).toBeEnabled()
        expect(getCurrentUserQuery).not.toHaveBeenCalled()
      })

      it('should prefill scoped faculty and program comboboxes', () => {
        render(<UserProfileForm initialData={scopedUser} />)

        const row0 = screen.getByTestId('role-row-0')
        const row1 = screen.getByTestId('role-row-1')

        expect(
          within(row0).getByRole('combobox', { name: 'Pilih fakultas' }),
        ).toHaveValue(faculties[0].name)
        expect(
          within(row1).getByRole('combobox', { name: 'Pilih program studi' }),
        ).toHaveValue(programs[0].name)
      })

      it('should fall back to one empty role row when initialData roles is empty', () => {
        render(
          <UserProfileForm
            initialData={{
              ...baseUser,
              roles: [],
            }}
          />,
        )

        expect(screen.getByTestId('role-row-0')).toBeVisible()
        expect(
          screen.getByRole('button', { name: 'Hapus role 1' }),
        ).toBeDisabled()
      })

      it('should disable faculty combobox with spinner and disable submit while loading initial faculty', () => {
        vi.mocked(useFaculty).mockReturnValue({
          faculty: null,
          error: null,
          isLoading: true,
          refresh: vi.fn(),
        })

        render(<UserProfileForm initialData={scopedUser} />)

        const row0 = screen.getByTestId('role-row-0')
        expect(
          within(row0).getByRole('combobox', { name: 'Pilih fakultas' }),
        ).toBeDisabled()
        expect(within(row0).getByRole('status')).toBeVisible()
        expect(
          screen.getByRole('button', { name: /perbarui pengguna/i }),
        ).toBeDisabled()
      })

      it('should disable program combobox with spinner and disable submit while loading initial program', () => {
        vi.mocked(useProgram).mockReturnValue({
          program: null,
          error: null,
          isLoading: true,
          refresh: vi.fn(),
        })

        render(<UserProfileForm initialData={scopedUser} />)

        const row1 = screen.getByTestId('role-row-1')
        expect(
          within(row1).getByRole('combobox', { name: 'Pilih program studi' }),
        ).toBeDisabled()
        expect(within(row1).getByRole('status')).toBeVisible()
        expect(
          screen.getByRole('button', { name: /perbarui pengguna/i }),
        ).toBeDisabled()
      })

      it('should show error toast with retry action when loading initial faculty fails and unblock on manual replacement or removal', async () => {
        const refreshMock = vi.fn()
        const facultyErrorResult: ActionState<null, Faculty> = {
          error: {
            status: 500,
            title: 'Internal error',
            detail: 'Failed to load faculty',
          },
        }
        vi.mocked(useFaculty).mockImplementation((id, options) => {
          if (!id) {
            return {
              faculty: null,
              error: null,
              isLoading: false,
              refresh: vi.fn(),
            }
          }
          useQueryResultEffect(
            facultyErrorResult,
            false,
            refreshMock,
            options?.onResult,
          )
          return {
            faculty: null,
            error: facultyErrorResult.error!,
            isLoading: false,
            refresh: refreshMock,
          }
        })

        const { user } = render(<UserProfileForm initialData={scopedUser} />)

        const submitBtn = screen.getByRole('button', {
          name: /perbarui pengguna/i,
        })
        expect(submitBtn).toBeDisabled()

        const regionEl = screen.getByRole('region', { name: /notifications/i })
        await waitFor(() =>
          expect(within(regionEl).getByText('Internal error')).toBeVisible(),
        )
        expect(
          within(regionEl).getByText('Failed to load faculty'),
        ).toBeVisible()

        fireEvent.click(
          within(regionEl).getByRole('button', { name: /coba lagi/i }),
        )
        expect(refreshMock).toHaveBeenCalledOnce()

        await selectFacultyInRow(user, 0, faculties[1].name)
        expect(submitBtn).toBeEnabled()
      })

      it('should show error toast with retry action when loading initial program fails and unblock when errored row is removed', async () => {
        const refreshMock = vi.fn()
        const programErrorResult: ActionState<null, Program> = {
          error: {
            status: 500,
            title: 'Internal error',
            detail: 'Failed to load program',
          },
        }
        vi.mocked(useProgram).mockImplementation((id, options) => {
          if (!id) {
            return {
              program: null,
              error: null,
              isLoading: false,
              refresh: vi.fn(),
            }
          }
          useQueryResultEffect(
            programErrorResult,
            false,
            refreshMock,
            options?.onResult,
          )
          return {
            program: null,
            error: programErrorResult.error!,
            isLoading: false,
            refresh: refreshMock,
          }
        })

        const { user } = render(<UserProfileForm initialData={scopedUser} />)

        const submitBtn = screen.getByRole('button', {
          name: /perbarui pengguna/i,
        })
        expect(submitBtn).toBeDisabled()

        const regionEl = screen.getByRole('region', { name: /notifications/i })
        await waitFor(() =>
          expect(within(regionEl).getByText('Internal error')).toBeVisible(),
        )
        expect(
          within(regionEl).getByText('Failed to load program'),
        ).toBeVisible()

        fireEvent.click(
          within(regionEl).getByRole('button', { name: /coba lagi/i }),
        )
        expect(refreshMock).toHaveBeenCalledOnce()

        await user.click(screen.getByRole('button', { name: 'Hapus role 2' }))
        expect(submitBtn).toBeEnabled()
      })
    })

    describe('Interactions', () => {
      it('should allow adding and removing role rows', async () => {
        const { user } = render(<UserProfileForm initialData={baseUser} />)

        await user.click(screen.getByRole('button', { name: /tambah role/i }))

        expect(screen.getByTestId('role-row-0')).toBeVisible()
        expect(screen.getByTestId('role-row-1')).toBeVisible()
        expect(
          screen.getByRole('button', { name: 'Hapus role 1' }),
        ).toBeEnabled()
        expect(
          screen.getByRole('button', { name: 'Hapus role 2' }),
        ).toBeEnabled()

        await user.click(screen.getByRole('button', { name: 'Hapus role 2' }))

        expect(screen.queryByTestId('role-row-1')).not.toBeInTheDocument()
        expect(
          screen.getByRole('button', { name: 'Hapus role 1' }),
        ).toBeDisabled()
      })

      it('should toggle conditional faculty and program comboboxes when role changes', async () => {
        const { user } = render(<UserProfileForm initialData={baseUser} />)
        const row = screen.getByTestId('role-row-0')

        await selectRoleInRow(user, 0, 'Admin Fakultas')
        expect(
          within(row).getByRole('combobox', { name: 'Pilih fakultas' }),
        ).toBeVisible()
        expect(
          within(row).queryByRole('combobox', { name: 'Pilih program studi' }),
        ).not.toBeInTheDocument()

        await selectRoleInRow(user, 0, 'Admin Program Studi')
        expect(
          within(row).queryByRole('combobox', { name: 'Pilih fakultas' }),
        ).not.toBeInTheDocument()
        expect(
          within(row).getByRole('combobox', { name: 'Pilih program studi' }),
        ).toBeVisible()

        await selectRoleInRow(user, 0, 'Admin')
        expect(
          within(row).queryByRole('combobox', { name: 'Pilih fakultas' }),
        ).not.toBeInTheDocument()
        expect(
          within(row).queryByRole('combobox', { name: 'Pilih program studi' }),
        ).not.toBeInTheDocument()
      })

      it('should show validation errors when required fields are cleared or scoped role is missing scope', async () => {
        const { user } = render(<UserProfileForm initialData={baseUser} />)

        await user.clear(screen.getByLabelText(/^nama$/i))
        await user.clear(screen.getByLabelText(/email/i))
        await user.type(screen.getByLabelText(/email/i), 'invalid-email')
        await selectRoleInRow(user, 0, 'Admin Fakultas')

        await clickSubmit(user)

        await waitFor(() => {
          expect(screen.getByText('Email tidak valid')).toBeVisible()
          expect(screen.getAllByText('Wajib diisi')).toHaveLength(2)
        })
        expect(updateUserAction).not.toHaveBeenCalled()
      })

      it('should submit updated values to updateUserAction without password', async () => {
        vi.mocked(updateUserAction).mockResolvedValueOnce({
          data: {
            id: baseUser.id,
            name: 'Admin Baru',
            email: 'baru@uni.com',
            roles: [
              { role: Role.adminFaculty, facultyId: faculties[0].id },
              { role: Role.adminProgram, programId: programs[0].id },
            ],
          },
        })
        const { user } = render(<UserProfileForm initialData={baseUser} />)

        const nameEl = screen.getByLabelText(/^nama$/i)
        const emailEl = screen.getByLabelText(/email/i)
        await user.clear(nameEl)
        await user.type(nameEl, 'Admin Baru')
        await user.clear(emailEl)
        await user.type(emailEl, 'baru@uni.com')

        await selectRoleInRow(user, 0, 'Admin Fakultas')
        await selectFacultyInRow(user, 0, faculties[0].name)

        await user.click(screen.getByRole('button', { name: /tambah role/i }))
        await selectRoleInRow(user, 1, 'Admin Program Studi')
        await selectProgramInRow(user, 1, programs[0].name)

        await clickSubmit(user)

        await waitFor(() => {
          expect(updateUserAction).toHaveBeenCalledExactlyOnceWith(
            baseUser.id,
            {
              name: 'Admin Baru',
              email: 'baru@uni.com',
              roles: [
                {
                  role: Role.adminFaculty,
                  facultyId: faculties[0].id,
                  programId: null,
                },
                {
                  role: Role.adminProgram,
                  facultyId: null,
                  programId: programs[0].id,
                },
              ],
            },
          )
        })
      })

      it('should disable submit button and show spinner while update is pending', async () => {
        let resolveAction!: (v: ActionState<UpdateUserRequest, User>) => void
        vi.mocked(updateUserAction).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolveAction = r
            }),
        )
        const { user } = render(<UserProfileForm initialData={baseUser} />)

        await clickSubmit(user)

        const submitBtn = screen.getByRole('button', {
          name: /perbarui pengguna/i,
        })
        await waitFor(() => {
          expect(submitBtn).toBeDisabled()
          expect(within(submitBtn).getByRole('status')).toBeVisible()
        })

        await act(async () => {
          resolveAction({ data: baseUser })
        })

        await waitFor(() => {
          expect(submitBtn).toBeEnabled()
        })
      })
    })

    describe('Side Effects', () => {
      it('should show success toast when user is updated', async () => {
        vi.mocked(updateUserAction).mockResolvedValueOnce({
          data: {
            ...baseUser,
            name: 'Admin Baru',
          },
        })
        const { user } = render(<UserProfileForm initialData={baseUser} />)

        await clickSubmit(user)

        const notifications = screen.getByRole('region', {
          name: /notifications/i,
        })
        await waitFor(() => {
          expect(
            within(notifications).getByText('Admin Baru berhasil diperbarui'),
          ).toBeVisible()
        })
      })

      it('should show error toast when updating user fails', async () => {
        vi.mocked(updateUserAction).mockResolvedValueOnce({
          error: {
            status: 409,
            title: 'Conflict',
            detail: 'Email already exists',
          },
        })
        const { user } = render(<UserProfileForm initialData={baseUser} />)

        await clickSubmit(user)

        const notifications = screen.getByRole('region', {
          name: /notifications/i,
        })
        await waitFor(() => {
          expect(within(notifications).getByText('Conflict')).toBeVisible()
          expect(
            within(notifications).getByText('Email already exists'),
          ).toBeVisible()
        })
      })
    })
  })

  describe('Current User Loader Mode', () => {
    it('should show loading spinner while getCurrentUserQuery is pending and render prefilled form once loaded', async () => {
      let resolveQuery!: (v: GetCurrentUserQueryResult) => void
      vi.mocked(getCurrentUserQuery).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveQuery = r
          }),
      )

      render(<UserProfileForm />)

      expect(screen.getByRole('status')).toBeVisible()
      expect(screen.queryByTestId('UserProfileForm')).not.toBeInTheDocument()

      await act(async () => {
        resolveQuery({ data: baseUser })
      })

      await waitFor(() =>
        expect(screen.getByTestId('UserProfileForm')).toBeVisible(),
      )
      expect(screen.getByLabelText(/^nama$/i)).toHaveValue(baseUser.name)
      expect(screen.getByLabelText(/email/i)).toHaveValue(baseUser.email)
      expect(
        screen.getByRole('button', { name: /perbarui profil/i }),
      ).toBeVisible()
    })

    it('should render prefilled form immediately with read-only roles and without role editing controls or password', () => {
      render(
        <UserProfileForm
          initial={{
            data: {
              ...baseUser,
              roles: [
                { role: Role.admin },
                { role: Role.adminFaculty, facultyId: faculties[0].id },
                { role: Role.adminProgram, programId: programs[0].id },
              ],
            },
          }}
        />,
      )

      expect(screen.getByTestId('UserProfileForm')).toBeVisible()
      expect(screen.getByLabelText(/^nama$/i)).toHaveValue(baseUser.name)
      expect(screen.getByLabelText(/email/i)).toHaveValue(baseUser.email)
      expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: /tambah role/i }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: /hapus role/i }),
      ).not.toBeInTheDocument()
      expect(screen.queryByRole('combobox')).not.toBeInTheDocument()

      const roleList = screen.getByRole('list', { name: /role/i })
      expect(within(roleList).getByText('Admin')).toBeVisible()
      expect(
        within(roleList).getByText(`Admin Fakultas — ${faculties[0].name}`),
      ).toBeVisible()
      expect(
        within(roleList).getByText(`Admin Program Studi — ${programs[0].name}`),
      ).toBeVisible()
      expect(getCurrentUserQuery).not.toHaveBeenCalled()
    })

    it('should display dash when current user has no roles', () => {
      render(
        <UserProfileForm
          initial={{
            data: {
              ...baseUser,
              roles: [],
            },
          }}
        />,
      )

      expect(screen.getByText('-')).toBeVisible()
      expect(
        screen.queryByRole('list', { name: /role/i }),
      ).not.toBeInTheDocument()
    })

    it('should show validation errors when name is cleared or email is invalid', async () => {
      const { user } = render(<UserProfileForm initial={{ data: baseUser }} />)

      await user.clear(screen.getByLabelText(/^nama$/i))
      await user.clear(screen.getByLabelText(/email/i))
      await user.type(screen.getByLabelText(/email/i), 'invalid-email')

      await user.click(screen.getByRole('button', { name: /perbarui profil/i }))

      await waitFor(() => {
        expect(screen.getByText('Wajib diisi')).toBeVisible()
        expect(screen.getByText('Email tidak valid')).toBeVisible()
      })
      expect(updateCurrentUserAction).not.toHaveBeenCalled()
    })

    it('should submit updated name and email to updateCurrentUserAction and not updateUserAction', async () => {
      vi.mocked(updateCurrentUserAction).mockResolvedValueOnce({
        data: {
          ...baseUser,
          name: 'Profil Baru',
          email: 'profil.baru@uni.com',
        },
      })
      const { user } = render(<UserProfileForm initial={{ data: baseUser }} />)

      const nameEl = screen.getByLabelText(/^nama$/i)
      const emailEl = screen.getByLabelText(/email/i)
      await user.clear(nameEl)
      await user.type(nameEl, 'Profil Baru')
      await user.clear(emailEl)
      await user.type(emailEl, 'profil.baru@uni.com')

      await user.click(screen.getByRole('button', { name: /perbarui profil/i }))

      await waitFor(() => {
        expect(updateCurrentUserAction).toHaveBeenCalledExactlyOnceWith({
          name: 'Profil Baru',
          email: 'profil.baru@uni.com',
        })
      })
      expect(updateUserAction).not.toHaveBeenCalled()
    })

    it('should disable submit button and show spinner while updateCurrentUserAction is pending', async () => {
      let resolveAction!: (
        v: ActionState<UpdateCurrentUserRequest, User>,
      ) => void
      vi.mocked(updateCurrentUserAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )
      const { user } = render(<UserProfileForm initial={{ data: baseUser }} />)

      const submitBtn = screen.getByRole('button', {
        name: /perbarui profil/i,
      })
      await user.click(submitBtn)

      await waitFor(() => {
        expect(submitBtn).toBeDisabled()
        expect(within(submitBtn).getByRole('status')).toBeVisible()
      })

      await act(async () => {
        resolveAction({ data: baseUser })
      })

      await waitFor(() => {
        expect(submitBtn).toBeEnabled()
      })
    })

    it('should show success toast when current user profile is updated', async () => {
      vi.mocked(updateCurrentUserAction).mockResolvedValueOnce({
        data: {
          ...baseUser,
          name: 'Profil Baru',
        },
      })
      const { user } = render(<UserProfileForm initial={{ data: baseUser }} />)

      await user.click(screen.getByRole('button', { name: /perbarui profil/i }))

      const notifications = screen.getByRole('region', {
        name: /notifications/i,
      })
      await waitFor(() => {
        expect(
          within(notifications).getByText('Profil Baru berhasil diperbarui'),
        ).toBeVisible()
      })
    })

    it('should show error toast when updating current user profile fails', async () => {
      vi.mocked(updateCurrentUserAction).mockResolvedValueOnce({
        error: {
          status: 409,
          title: 'Conflict',
          detail: 'Email already exists',
        },
      })
      const { user } = render(<UserProfileForm initial={{ data: baseUser }} />)

      await user.click(screen.getByRole('button', { name: /perbarui profil/i }))

      const notifications = screen.getByRole('region', {
        name: /notifications/i,
      })
      await waitFor(() => {
        expect(within(notifications).getByText('Conflict')).toBeVisible()
        expect(
          within(notifications).getByText('Email already exists'),
        ).toBeVisible()
      })
    })

    it('should show error empty state with Coba lagi button and refetch on click', async () => {
      vi.mocked(getCurrentUserQuery).mockResolvedValueOnce({
        data: baseUser,
      })

      const { user } = render(
        <UserProfileForm
          initial={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      expect(screen.queryByTestId('UserProfileForm')).not.toBeInTheDocument()
      expect(screen.getByText(internalError.error.title)).toBeVisible()
      expect(screen.getByText(internalError.error.detail)).toBeVisible()

      await user.click(screen.getByRole('button', { name: /coba lagi/i }))

      await waitFor(() => expect(getCurrentUserQuery).toHaveBeenCalledOnce())
      await waitFor(() =>
        expect(screen.getByTestId('UserProfileForm')).toBeVisible(),
      )
    })

    it('should redirect to /api/auth/logout when error status is 401', () => {
      render(
        <UserProfileForm
          initial={{
            error: {
              status: 401,
              ...internalError.error,
            },
          }}
        />,
      )

      expect(replaceMock).toHaveBeenCalledExactlyOnceWith('/api/auth/logout')
    })
  })

  describe('Scope locking', () => {
    it('should omit Admin role and disable Admin Fakultas faculty combobox in faculty scope', async () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculties[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'faculty', facultyId: faculties[0].id }}
        >
          <UserProfileForm initialData={scopedUser} />
        </DashboardScopeProvider>,
      )

      const row0 = screen.getByTestId('role-row-0')
      expect(
        within(row0).getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeDisabled()

      const row1 = screen.getByTestId('role-row-1')
      expect(
        within(row1).getByRole('combobox', { name: 'Pilih program studi' }),
      ).not.toBeDisabled()

      await user.click(within(row0).getByRole('combobox', { name: /role/i }))
      expect(
        screen.queryByRole('option', { name: 'Admin' }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('option', { name: 'Admin Fakultas' }),
      ).toBeVisible()
      expect(
        screen.getByRole('option', { name: 'Admin Program Studi' }),
      ).toBeVisible()
    })

    it('should disable tambah/hapus role, role selector, and program combobox in program scope while allowing name update', async () => {
      const programScopedUser: User = {
        id: 'user-3',
        name: 'Admin Prodi',
        email: 'prodi@uni.com',
        roles: [{ role: Role.adminProgram, programId: programs[0].id }],
      }
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateUserAction).mockResolvedValueOnce({
        data: { ...programScopedUser, name: 'Admin Prodi Baru' },
      })

      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: programs[0].id }}
        >
          <UserProfileForm initialData={programScopedUser} />
        </DashboardScopeProvider>,
      )

      expect(
        screen.getByRole('button', { name: /tambah role/i }),
      ).toBeDisabled()

      const row0 = screen.getByTestId('role-row-0')
      expect(
        within(row0).getByRole('button', { name: 'Hapus role 1' }),
      ).toBeDisabled()
      expect(
        within(row0).getByRole('combobox', { name: /role/i }),
      ).toBeDisabled()
      expect(
        within(row0).getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeDisabled()

      const nameInput = screen.getByLabelText(/^nama$/i)
      await user.clear(nameInput)
      await user.type(nameInput, 'Admin Prodi Baru')
      await user.click(
        screen.getByRole('button', { name: /perbarui pengguna/i }),
      )

      expect(updateUserAction).toHaveBeenCalledExactlyOnceWith('user-3', {
        name: 'Admin Prodi Baru',
        email: 'prodi@uni.com',
        roles: [
          {
            role: Role.adminProgram,
            facultyId: null,
            programId: programs[0].id,
          },
        ],
      })
    })
  })
})

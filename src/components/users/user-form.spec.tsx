import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import UserForm from './user-form'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import { createUserAction } from '@/lib/users/users.action'
import type { ActionState } from '@/lib/common/types'
import type { CreateUserRequest } from '@/lib/users/users.schema'
import { Role, type User } from '@/lib/users/user.types'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import { useProgram } from '@/lib/programs/programs.hook'

vi.mock('@/lib/users/users.action', () => ({
  createUserAction: vi.fn(),
}))

vi.mock('@/lib/faculties/faculties.hook', () => ({
  useFaculties: vi.fn().mockReturnValue({
    faculties: {
      data: [
        {
          id: 'faculty-1',
          name: 'Fakultas Teknik',
          shortName: 'FT',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
  useFaculty: vi.fn().mockReturnValue({
    faculty: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn().mockReturnValue({
    programs: {
      data: [
        {
          id: 'program-1',
          name: 'Sistem Informasi',
          facultyId: 'faculty-1',
          degreeLevel: 'bachelor',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
  useProgram: vi.fn().mockReturnValue({
    program: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('UserForm', () => {
  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat pengguna/i }))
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

  describe('Render', () => {
    it('should render all base fields and initial role row', () => {
      render(<UserForm />)

      expect(screen.getByLabelText(/^nama$/i)).toBeVisible()
      expect(screen.getByLabelText(/email/i)).toBeVisible()
      expect(screen.getByLabelText(/password/i)).toBeVisible()
      expect(screen.getByTestId('role-row-0')).toBeVisible()
      expect(screen.queryByTestId('role-row-1')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: /tambah role/i })).toBeVisible()
      expect(
        screen.getByRole('button', { name: 'Hapus role 1' }),
      ).toBeDisabled()
      expect(
        screen.getByRole('button', { name: /buat pengguna/i }),
      ).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should allow adding and removing role rows', async () => {
      const { user } = render(<UserForm />)

      await user.click(screen.getByRole('button', { name: /tambah role/i }))

      expect(screen.getByTestId('role-row-0')).toBeVisible()
      expect(screen.getByTestId('role-row-1')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Hapus role 1' })).toBeEnabled()
      expect(screen.getByRole('button', { name: 'Hapus role 2' })).toBeEnabled()

      await user.click(screen.getByRole('button', { name: 'Hapus role 2' }))

      expect(screen.queryByTestId('role-row-1')).not.toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Hapus role 1' }),
      ).toBeDisabled()
    })

    it('should toggle conditional faculty and program comboboxes when role changes', async () => {
      const { user } = render(<UserForm />)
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

    it('should show validation errors when submitting empty form', async () => {
      const { user } = render(<UserForm />)

      await clickSubmit(user)

      await waitFor(() => {
        expect(screen.getByText('Email tidak valid')).toBeVisible()
        expect(screen.getByText('Minimal 8 karakter')).toBeVisible()
        expect(screen.getAllByText('Wajib diisi')).toHaveLength(2)
      })
      expect(createUserAction).not.toHaveBeenCalled()
    })

    it('should show validation error when scoped roles are missing facultyId or programId', async () => {
      const { user } = render(<UserForm />)

      await user.type(screen.getByLabelText(/^nama$/i), 'Admin Scope')
      await user.type(screen.getByLabelText(/email/i), 'scope@uni.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')

      await selectRoleInRow(user, 0, 'Admin Fakultas')
      await user.click(screen.getByRole('button', { name: /tambah role/i }))
      await selectRoleInRow(user, 1, 'Admin Program Studi')

      await clickSubmit(user)

      await waitFor(() => {
        expect(screen.getAllByText('Wajib diisi')).toHaveLength(2)
      })
      expect(createUserAction).not.toHaveBeenCalled()
    })

    it('should submit valid admin user', async () => {
      vi.mocked(createUserAction).mockResolvedValueOnce({
        data: {
          id: 'user-1',
          name: 'Admin Uni',
          email: 'admin@uni.com',
          roles: [{ role: Role.admin }],
        },
      })
      const { user } = render(<UserForm />)

      await user.type(screen.getByLabelText(/^nama$/i), 'Admin Uni')
      await user.type(screen.getByLabelText(/email/i), 'admin@uni.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await selectRoleInRow(user, 0, 'Admin')

      await clickSubmit(user)

      await waitFor(() => {
        expect(createUserAction).toHaveBeenCalledExactlyOnceWith({
          name: 'Admin Uni',
          email: 'admin@uni.com',
          password: 'password123',
          roles: [
            {
              role: Role.admin,
              facultyId: null,
              programId: null,
            },
          ],
        })
      })
    })

    it('should submit valid multi-role user with faculty and program scopes', async () => {
      vi.mocked(createUserAction).mockResolvedValueOnce({
        data: {
          id: 'user-2',
          name: 'Multi Role',
          email: 'multi@uni.com',
          roles: [
            { role: Role.adminFaculty, facultyId: 'faculty-1' },
            { role: Role.adminProgram, programId: 'program-1' },
          ],
        },
      })
      const { user } = render(<UserForm />)

      await user.type(screen.getByLabelText(/^nama$/i), 'Multi Role')
      await user.type(screen.getByLabelText(/email/i), 'multi@uni.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')

      await selectRoleInRow(user, 0, 'Admin Fakultas')
      await selectFacultyInRow(user, 0, 'Fakultas Teknik')

      await user.click(screen.getByRole('button', { name: /tambah role/i }))
      await selectRoleInRow(user, 1, 'Admin Program Studi')
      await selectProgramInRow(user, 1, 'Sistem Informasi')

      await clickSubmit(user)

      await waitFor(() => {
        expect(createUserAction).toHaveBeenCalledExactlyOnceWith({
          name: 'Multi Role',
          email: 'multi@uni.com',
          password: 'password123',
          roles: [
            {
              role: Role.adminFaculty,
              facultyId: 'faculty-1',
              programId: null,
            },
            {
              role: Role.adminProgram,
              facultyId: null,
              programId: 'program-1',
            },
          ],
        })
      })
    })

    it('should disable submit button and show spinner while pending', async () => {
      let resolveAction!: (v: ActionState<CreateUserRequest, User>) => void
      vi.mocked(createUserAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )
      const { user } = render(<UserForm />)

      await user.type(screen.getByLabelText(/^nama$/i), 'Admin Uni')
      await user.type(screen.getByLabelText(/email/i), 'admin@uni.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await selectRoleInRow(user, 0, 'Admin')

      await clickSubmit(user)

      const submitBtn = screen.getByRole('button', { name: /buat pengguna/i })
      await waitFor(() => {
        expect(submitBtn).toBeDisabled()
        expect(within(submitBtn).getByRole('status')).toBeVisible()
      })

      await act(async () => {
        resolveAction({
          data: {
            id: 'user-1',
            name: 'Admin Uni',
            email: 'admin@uni.com',
            roles: [{ role: Role.admin }],
          },
        })
      })

      await waitFor(() => {
        expect(submitBtn).toBeEnabled()
      })
    })
  })

  describe('Side Effects', () => {
    it('should show success toast when user is created', async () => {
      vi.mocked(createUserAction).mockResolvedValueOnce({
        data: {
          id: 'user-1',
          name: 'Admin Uni',
          email: 'admin@uni.com',
          roles: [{ role: Role.admin }],
        },
      })
      const { user } = render(<UserForm />)

      await user.type(screen.getByLabelText(/^nama$/i), 'Admin Uni')
      await user.type(screen.getByLabelText(/email/i), 'admin@uni.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await selectRoleInRow(user, 0, 'Admin')

      await clickSubmit(user)

      const notifications = screen.getByRole('region', {
        name: /notifications/i,
      })
      await waitFor(() => {
        expect(
          within(notifications).getByText('Admin Uni berhasil dibuat'),
        ).toBeVisible()
      })
    })

    it('should show error toast when creating user fails', async () => {
      vi.mocked(createUserAction).mockResolvedValueOnce({
        error: {
          status: 409,
          title: 'Conflict',
          detail: 'Email already exists',
        },
      })
      const { user } = render(<UserForm />)

      await user.type(screen.getByLabelText(/^nama$/i), 'Admin Uni')
      await user.type(screen.getByLabelText(/email/i), 'admin@uni.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await selectRoleInRow(user, 0, 'Admin')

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

  describe('Scope locking', () => {
    it('should default to Admin Fakultas with locked faculty and allow adding Admin Program Studi in faculty scope', async () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: { id: 'faculty-1', name: 'Fakultas Teknik' },
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'faculty', facultyId: 'faculty-1' }}
        >
          <UserForm />
        </DashboardScopeProvider>,
      )

      const row0 = screen.getByTestId('role-row-0')
      const roleTrigger = within(row0).getByRole('combobox', { name: /role/i })
      expect(roleTrigger).toHaveTextContent('Admin Fakultas')
      expect(roleTrigger).not.toBeDisabled()

      const facultyCombobox = within(row0).getByRole('combobox', {
        name: 'Pilih fakultas',
      })
      expect(facultyCombobox).toBeDisabled()
      expect(facultyCombobox).toHaveValue('Fakultas Teknik')

      await user.click(roleTrigger)
      expect(
        screen.queryByRole('option', { name: 'Admin' }),
      ).not.toBeInTheDocument()
      await user.click(
        screen.getByRole('option', { name: 'Admin Program Studi' }),
      )

      expect(
        within(row0).getByRole('combobox', { name: 'Pilih program studi' }),
      ).not.toBeDisabled()

      expect(
        screen.getByRole('button', { name: /tambah role/i }),
      ).not.toBeDisabled()
    })

    it('should lock role, program combobox, and tambah/hapus role buttons in program scope', async () => {
      vi.mocked(useProgram).mockReturnValue({
        program: {
          id: 'program-1',
          name: 'Sistem Informasi',
          facultyId: 'faculty-1',
          degreeLevel: 'bachelor' as never,
        },
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(createUserAction).mockResolvedValueOnce({
        data: {
          id: 'user-new',
          name: 'Admin Prodi',
          email: 'prodi@uni.com',
          roles: [{ role: Role.adminProgram, programId: 'program-1' }],
        },
      })

      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: 'program-1' }}
        >
          <UserForm />
        </DashboardScopeProvider>,
      )

      expect(
        screen.getByRole('button', { name: /tambah role/i }),
      ).toBeDisabled()

      const row0 = screen.getByTestId('role-row-0')
      expect(
        within(row0).getByRole('button', { name: 'Hapus role 1' }),
      ).toBeDisabled()
      const roleTrigger = within(row0).getByRole('combobox', { name: /role/i })
      expect(roleTrigger).toBeDisabled()
      expect(roleTrigger).toHaveTextContent('Admin Program Studi')

      const programCombobox = within(row0).getByRole('combobox', {
        name: 'Pilih program studi',
      })
      expect(programCombobox).toBeDisabled()
      expect(programCombobox).toHaveValue('Sistem Informasi')

      await user.type(screen.getByLabelText(/^nama$/i), 'Admin Prodi')
      await user.type(screen.getByLabelText(/email/i), 'prodi@uni.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await clickSubmit(user)

      expect(createUserAction).toHaveBeenCalledExactlyOnceWith({
        name: 'Admin Prodi',
        email: 'prodi@uni.com',
        password: 'password123',
        roles: [
          {
            role: Role.adminProgram,
            facultyId: null,
            programId: 'program-1',
          },
        ],
      })
    })
  })
})

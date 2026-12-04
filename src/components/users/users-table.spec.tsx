import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '../../../test/rtl-helper'
import UsersTable from './users-table'
import { Role, type User } from '@/lib/users/user.types'
import { updateUserAction } from '@/lib/users/users.action'

vi.mock('@/lib/users/users.action', () => ({
  updateUserAction: vi.fn(),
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
    faculty: {
      id: 'faculty-1',
      name: 'Fakultas Teknik',
      shortName: 'FT',
    },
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
    program: {
      id: 'program-1',
      name: 'Sistem Informasi',
      facultyId: 'faculty-1',
      degreeLevel: 'bachelor',
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('UsersTable', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const users: User[] = [
    {
      id: 'user-1',
      name: 'Admin Uni',
      email: 'admin@uni.com',
      roles: [{ role: Role.admin }],
    },
    {
      id: 'user-2',
      name: 'Budi Fakultas',
      email: 'budi@uni.com',
      roles: [{ role: Role.adminFaculty, facultyId: 'faculty-1' }],
    },
    {
      id: 'user-3',
      name: 'Siti Prodi',
      email: 'siti@uni.com',
      roles: [{ role: Role.adminProgram, programId: 'program-1' }],
    },
    {
      id: 'user-4',
      name: 'Multi Role',
      email: 'multi@uni.com',
      roles: [
        { role: Role.admin },
        { role: Role.adminFaculty, facultyId: 'faculty-1' },
        { role: Role.adminFaculty, facultyId: 'faculty-2' },
      ],
    },
    {
      id: 'user-5',
      name: 'No Role',
      email: 'norole@uni.com',
      roles: [],
    },
  ]

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<UsersTable users={users} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /nama/i })).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /email/i })).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /role/i })).toBeVisible()
    })

    it('should shows correct data and role labels', () => {
      render(<UsersTable users={users} />)

      const expectedRows = [
        { user: users[0], roleText: 'Admin' },
        { user: users[1], roleText: 'Admin Fakultas' },
        { user: users[2], roleText: 'Admin Program Studi' },
        { user: users[3], roleText: 'Admin, Admin Fakultas' },
        { user: users[4], roleText: '-' },
      ]

      for (const { user, roleText } of expectedRows) {
        const row = screen.getByRole('row', {
          name: new RegExp(user.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(within(row).getByRole('cell', { name: user.name })).toBeVisible()
        expect(
          within(row).getByRole('cell', { name: user.email }),
        ).toBeVisible()
        expect(within(row).getByRole('cell', { name: roleText })).toBeVisible()
      }
    })

    it('should shows empty text when users is empty', () => {
      render(<UsersTable users={[]} />)

      expect(
        screen.getByText('Belum ada pengguna yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each user actions with detail link', async () => {
      const { user } = render(<UsersTable users={users.slice(0, 2)} />)

      for (const item of users.slice(0, 2)) {
        const trigger = screen.getByRole('button', {
          name: `Aksi ${item.name}`,
        })
        expect(trigger).toBeVisible()

        await user.click(trigger)
        const detailItem = screen.getByRole('menuitem', {
          name: `Lihat detail ${item.name}`,
        })
        expect(detailItem).toHaveAttribute(
          'href',
          `/dashboard/users/${item.id}`,
        )
        await user.keyboard('{Escape}')
      }
    })
  })

  describe('Interactions', () => {
    it('should open quick update dialog with UserProfileForm and call updateUserAction keeping dialog open', async () => {
      vi.mocked(updateUserAction).mockResolvedValueOnce({
        data: {
          ...users[0],
          name: 'Admin Uni Updated',
          email: 'admin.updated@uni.com',
        },
      })

      const { user } = render(<UsersTable users={users} />)

      await user.click(
        screen.getByRole('button', { name: `Aksi ${users[0].name}` }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui pengguna/i,
      })
      expect(dialogEl).toBeVisible()
      expect(within(dialogEl).getByTestId('UserProfileForm')).toBeVisible()
      expect(
        within(dialogEl).queryByLabelText(/password/i),
      ).not.toBeInTheDocument()

      const nameEl = within(dialogEl).getByLabelText(/^nama$/i)
      const emailEl = within(dialogEl).getByLabelText(/email/i)
      expect(nameEl).toHaveValue(users[0].name)
      expect(emailEl).toHaveValue(users[0].email)

      await user.clear(nameEl)
      await user.type(nameEl, 'Admin Uni Updated')
      await user.clear(emailEl)
      await user.type(emailEl, 'admin.updated@uni.com')
      await user.click(
        within(dialogEl).getByRole('button', { name: /perbarui pengguna/i }),
      )

      await waitFor(() =>
        expect(updateUserAction).toHaveBeenCalledExactlyOnceWith(users[0].id, {
          name: 'Admin Uni Updated',
          email: 'admin.updated@uni.com',
          roles: [
            {
              role: Role.admin,
              facultyId: null,
              programId: null,
            },
          ],
        }),
      )
      expect(dialogEl).toBeVisible()
    })
  })
})

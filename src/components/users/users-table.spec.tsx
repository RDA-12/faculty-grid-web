import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import UsersTable from './users-table'
import { Role, type User } from '@/lib/users/user.types'

describe('UsersTable', () => {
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
})

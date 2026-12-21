import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import UserRoleSelector from './user-role-selector'
import { Role } from '@/lib/users/user.types'

describe('UserRoleSelector', () => {
  const labels = ['Admin', 'Admin Fakultas', 'Admin Program Studi']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<UserRoleSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const v of labels) {
        expect(screen.getByRole('option', { name: v })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<UserRoleSelector value={Role.adminFaculty} />)

      expect(screen.getByText('Admin Fakultas')).toBeVisible()
    })

    it('should render only allowedRoles', async () => {
      const { user } = render(
        <UserRoleSelector
          allowedRoles={[Role.adminFaculty, Role.adminProgram]}
        />,
      )

      await user.click(screen.getByRole('combobox', { hidden: true }))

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

    it('should disable trigger when disabled is true', () => {
      render(<UserRoleSelector value={Role.adminProgram} disabled={true} />)

      expect(screen.getByRole('combobox', { hidden: true })).toBeDisabled()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when a role is selected', async () => {
      let lastValue: Role | undefined
      const { user } = render(
        <UserRoleSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(Role.admin)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(Role.adminFaculty)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[2] }))
      expect(lastValue).toBe(Role.adminProgram)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<Role | undefined> = []
      const { user } = render(
        <UserRoleSelector
          allowEmpty
          value={Role.admin}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: 'Semua role' }))

      expect(values).toEqual([undefined])
    })
  })
})

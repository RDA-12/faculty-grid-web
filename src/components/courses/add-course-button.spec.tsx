import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddCourseButton from './add-course-button'

vi.mock('@/lib/courses/courses.action', () => ({
  createCourseAction: vi.fn(),
  updateCourseAction: vi.fn(),
}))

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn().mockReturnValue({
    programs: {
      data: [],
      pagination: { page: 1, pageSize: 5, total: 0 },
    },
  }),
  useProgram: vi.fn().mockReturnValue({
    program: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('AddCourseButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should show add button', () => {
      render(<AddCourseButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show CourseForm when pressed', async () => {
      const { user } = render(<AddCourseButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah mata kuliah/i)).toBeVisible()
      expect(screen.getByTestId('CourseForm')).toBeVisible()
    })

    it('allows interaction with CourseForm', async () => {
      const { user } = render(<AddCourseButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const nameInputEl = screen.getByLabelText(/nama mata kuliah/i)
      await user.type(nameInputEl, 'Algoritma dan Pemrograman')
      expect(nameInputEl).toHaveValue('Algoritma dan Pemrograman')
    })
  })
})

import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import CourseOfferingsTable from './course-offerings-table'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import { deleteCourseOfferingAction } from '@/lib/course-offerings/course-offerings.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/course-offerings/course-offerings.action', () => ({
  deleteCourseOfferingAction: vi.fn(),
}))

describe('CourseOfferingsTable', () => {
  const courseOfferings: CourseOffering[] = Array.from(
    { length: 10 },
    (_, index) => ({
      id: `${index}`,
      name: `Kelas ${index}`,
      termId: `term-${index}`,
      courseId: `course-${index}`,
    }),
  )

  async function deleteCourseOffering(
    user: UserEvent,
    courseOffering: CourseOffering,
  ) {
    // open dropdown
    await user.click(
      screen.getByRole('button', {
        name: new RegExp(courseOffering.name, 'i'),
      }),
    )
    // click delete
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus kelas perkuliahan/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    // click delete on dialog
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<CourseOfferingsTable courseOfferings={courseOfferings} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama kelas/i }),
      ).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<CourseOfferingsTable courseOfferings={courseOfferings} />)

      for (const courseOffering of courseOfferings) {
        const row = screen.getByRole('row', {
          name: new RegExp(courseOffering.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: courseOffering.name }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when courseOfferings is empty', () => {
      render(<CourseOfferingsTable courseOfferings={[]} />)

      expect(
        screen.getByText('Belum ada kelas perkuliahan yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each course offering actions', () => {
      render(<CourseOfferingsTable courseOfferings={courseOfferings} />)

      for (const courseOffering of courseOfferings) {
        expect(
          screen.getByRole('button', {
            name: new RegExp(courseOffering.name, 'i'),
          }),
        ).toBeVisible()
      }
    })
  })

  describe('Interactions', () => {
    it('should calls deleteCourseOfferingAction when a course offering is deleted', async () => {
      const { user } = render(
        <CourseOfferingsTable courseOfferings={courseOfferings} />,
      )

      await deleteCourseOffering(user, courseOfferings[0])

      await waitFor(() =>
        expect(deleteCourseOfferingAction).toHaveBeenCalledExactlyOnceWith(
          courseOfferings[0].id,
        ),
      )
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when one of course offerings is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <CourseOfferingsTable courseOfferings={courseOfferings} />,
      )

      await deleteCourseOffering(user, courseOfferings[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${courseOfferings[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${courseOfferings[0].name}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when one of course offerings is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <CourseOfferingsTable courseOfferings={courseOfferings} />,
      )

      await deleteCourseOffering(user, courseOfferings[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${courseOfferings[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(
            `${courseOfferings[0].name} berhasil dihapus`,
          ),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when one of course offerings is failed to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <CourseOfferingsTable courseOfferings={courseOfferings} />,
      )

      await deleteCourseOffering(user, courseOfferings[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${courseOfferings[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ error: { status: 500, ...internalError.error } })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(internalError.error.title),
        ).toBeVisible(),
      )
      await waitFor(() =>
        expect(
          within(toastEl).getByText(internalError.error.detail),
        ).toBeVisible(),
      )
    })
  })
})

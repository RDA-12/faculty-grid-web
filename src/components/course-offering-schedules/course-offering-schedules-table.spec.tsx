import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import CourseOfferingSchedulesTable from './course-offering-schedules-table'
import type { CourseOfferingSchedule } from '@/lib/course-offering-schedules/course-offering-schedule.types'

describe('CourseOfferingSchedulesTable', () => {
  const schedules: CourseOfferingSchedule[] = [
    {
      id: 'schedule-1',
      courseOffering: {
        id: 'offering-1',
        name: 'Kelas A',
        courseId: 'course-1',
        courseName: 'Algoritma dan Pemrograman',
      },
      weekNumber: 1,
      date: '2026-12-08',
      startTime: '08:30',
      endTime: '10:00',
      lecturer: {
        id: 'lecturer-1',
        displayName: 'Dr. Budi Santoso, M.T.',
      },
      room: {
        id: 'room-1',
        name: 'Ruang 101',
      },
    },
    {
      id: 'schedule-2',
      courseOffering: {
        id: 'offering-2',
        name: 'Kelas B',
        courseId: 'course-2',
        courseName: 'Struktur Data',
      },
      weekNumber: 2,
      date: '2026-12-15',
      startTime: '13:00',
      endTime: '15:00',
      lecturer: {
        id: 'lecturer-2',
        displayName: 'Dr. Siti Aminah, M.Kom.',
      },
      room: null,
    },
  ]

  describe('Render', () => {
    it('should shows correct headers', () => {
      render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /mata kuliah & kelas/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /jadwal/i }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /dosen/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /ruangan/i }),
      ).toBeVisible()
    })

    it('should shows correct data including Dimana saja when room is null', () => {
      render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )

      const rows = screen.getAllByRole('row').slice(1)
      expect(rows).toHaveLength(2)

      const firstRow = rows[0]
      expect(within(firstRow).getByRole('cell', { name: '1' })).toBeVisible()
      expect(
        within(firstRow).getByText('Algoritma dan Pemrograman'),
      ).toBeVisible()
      expect(within(firstRow).getByText('Kelas A')).toBeVisible()
      expect(within(firstRow).getByText('Pertemuan 1')).toBeVisible()
      expect(
        within(firstRow).getByText('8 Des 2026, 08:30 - 10:00'),
      ).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Dr. Budi Santoso, M.T.' }),
      ).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Ruang 101' }),
      ).toBeVisible()

      const secondRow = rows[1]
      expect(within(secondRow).getByRole('cell', { name: '2' })).toBeVisible()
      expect(within(secondRow).getByText('Struktur Data')).toBeVisible()
      expect(within(secondRow).getByText('Kelas B')).toBeVisible()
      expect(within(secondRow).getByText('Pertemuan 2')).toBeVisible()
      expect(
        within(secondRow).getByText('15 Des 2026, 13:00 - 15:00'),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', {
          name: 'Dr. Siti Aminah, M.Kom.',
        }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Dimana saja' }),
      ).toBeVisible()
    })

    it('should shows empty state when no schedules', () => {
      render(<CourseOfferingSchedulesTable courseOfferingSchedules={[]} />)

      expect(
        screen.getByText('Belum ada jadwal perkuliahan yang ditambahkan'),
      ).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show Lihat detail link pointing to schedule detail page', async () => {
      const { user } = render(
        <CourseOfferingSchedulesTable courseOfferingSchedules={schedules} />,
      )

      await user.click(
        screen.getByRole('button', {
          name: 'Aksi Algoritma dan Pemrograman - Kelas A (Pertemuan 1)',
        }),
      )

      const detailLink = screen.getByRole('menuitem', {
        name: /lihat detail/i,
      })
      expect(detailLink).toHaveAttribute(
        'href',
        '/dashboard/course-offering-schedules/schedule-1',
      )
    })
  })
})

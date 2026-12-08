import { cloneElement, isValidElement, type ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '../../../test/rtl-helper'
import { SingleMetricCard, TopRankMetricCard } from './metric-card'

vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('recharts')>()
  return {
    ...actual,
    ResponsiveContainer: ({
      children,
    }: {
      children: ReactElement<{ width?: number; height?: number }>
    }) => (
      <div data-testid="responsive-container">
        {isValidElement(children)
          ? cloneElement(children, { width: 320, height: 200 })
          : children}
      </div>
    ),
  }
})

describe('SingleMetricCard', () => {
  describe('Render', () => {
    it('should render the provided label and data', () => {
      render(<SingleMetricCard label="Total Fakultas" data="12" />)

      expect(screen.getByText('Total Fakultas')).toBeVisible()
      expect(screen.getByText('12')).toBeVisible()
    })

    it('should render empty state text when data is null', () => {
      render(<SingleMetricCard label="Total Fakultas" data={null} />)

      expect(screen.getByText('Total Fakultas')).toBeVisible()
      expect(screen.getByText('Tidak ada data')).toBeVisible()
    })
  })
})

describe('TopRankMetricCard', () => {
  describe('Render', () => {
    it('should render label and empty state when ranks is empty', () => {
      const { container } = render(
        <TopRankMetricCard label="Peringkat Teratas" ranks={[]} />,
      )

      expect(screen.getByText('Peringkat Teratas')).toBeVisible()
      expect(screen.getByText('Tidak ada data')).toBeVisible()
      expect(container.querySelector('[data-slot="chart"]')).toBeNull()
    })

    it('should render label, formatted ticks, and bars with expected fills', async () => {
      const ranks = [
        { label: 'Lektor Kepala', data: 20 },
        { label: 'Asisten Ahli', data: 12 },
        { label: 'Guru Besar', data: 8 },
      ]

      const { container } = render(
        <TopRankMetricCard label="Jabatan Fungsional Teratas" ranks={ranks} />,
      )

      expect(screen.getByText('Jabatan Fungsional Teratas')).toBeVisible()
      const chartEl = container.querySelector('[data-slot="chart"]')
      expect(chartEl).toBeVisible()

      for (const rank of ranks) {
        expect(
          within(chartEl as HTMLElement).getByText(rank.label.slice(0, 3)),
        ).toBeInTheDocument()
      }

      await waitFor(() => {
        const barPaths = container.querySelectorAll(
          '.recharts-bar-rectangle path',
        )
        expect(barPaths).toHaveLength(3)
        expect(barPaths[0]).toHaveAttribute('fill', '#1E40AF')
        expect(barPaths[1]).toHaveAttribute('fill', '#3B82F6')
        expect(barPaths[2]).toHaveAttribute('fill', '#93C5FD')
      })
    })

    it('should limit rendered items to at most the top 3 ranks', async () => {
      const ranks = [
        { label: 'Fakultas A', data: 30 },
        { label: 'Fakultas B', data: 25 },
        { label: 'Fakultas C', data: 15 },
        { label: 'Keempat', data: 5 },
      ]

      const { container } = render(
        <TopRankMetricCard label="Fakultas Teratas" ranks={ranks} />,
      )

      expect(screen.getByText('Fakultas Teratas')).toBeVisible()
      expect(screen.queryByText('Kee')).not.toBeInTheDocument()

      await waitFor(() => {
        const barPaths = container.querySelectorAll(
          '.recharts-bar-rectangle path',
        )
        expect(barPaths).toHaveLength(3)
      })
    })
  })
})

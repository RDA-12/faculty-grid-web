'use client'

import { Bar, BarChart, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '../ui/chart'

type SingleMetricCardProps = {
  label: string
  data: string | null
  className?: string
}

export function SingleMetricCard({
  label,
  data,
  className,
}: SingleMetricCardProps) {
  return (
    <Card size="sm" className={className}>
      <CardHeader>
        <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <span className="text-foreground text-xl font-bold">
          {data ?? 'Tidak ada data'}
        </span>
      </CardContent>
    </Card>
  )
}

type RankMetricData = {
  label: string
  data: number
}

type TopRankMetricCardProps = {
  label: string
  ranks: RankMetricData[]
}

const rankColorFill = ['#1E40AF', '#3B82F6', '#93C5FD']

export function TopRankMetricCard({ label, ranks }: TopRankMetricCardProps) {
  const data = ranks.slice(0, 3).map((rank, index) => ({
    label: rank.label,
    data: rank.data,
    fill: rankColorFill[index],
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <span className="text-xl font-bold">Tidak ada data</span>
        ) : (
          <ChartContainer config={{}}>
            <BarChart
              accessibilityLayer
              data={data}
              layout="vertical"
              margin={{
                left: -20,
              }}
            >
              <XAxis type="number" dataKey="data" hide />
              <YAxis
                dataKey="label"
                type="category"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value: string) => value.slice(0, 3)}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel nameKey="label" />}
              />
              <Bar dataKey="data" radius={5} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}

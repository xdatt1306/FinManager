import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts'
import { formatCurrency } from '../../utils/formatters'

interface BarChartProps {
  data: Record<string, unknown>[]
  bars: { key: string; color: string; label: string }[]
  xKey: string
  height?: number
  showGrid?: boolean
  showLegend?: boolean
  currency?: string
  horizontal?: boolean
  rounded?: boolean
}

function CustomTooltip({ active, payload, label, currency }: {
  active?: boolean
  payload?: { name: string; value: number; color: string }[]
  label?: string
  currency?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface border border-border/50 rounded-xl px-4 py-3 shadow-card">
      <p className="text-xs text-text-muted mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-text-secondary">{entry.name}:</span>
          <span className="text-text-primary font-medium">
            {formatCurrency(entry.value, currency)}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function BarChart({
  data,
  bars,
  xKey,
  height = 300,
  showGrid = true,
  showLegend = false,
  currency = 'USD',
  horizontal = false,
  rounded = true,
}: BarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
        barCategoryGap="30%"
      >
        {showGrid && (
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.05)"
            horizontal={!horizontal}
            vertical={horizontal}
          />
        )}
        {horizontal ? (
          <>
            <YAxis
              dataKey={xKey}
              type="category"
              tick={{ fill: '#a0aec0', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={80}
            />
            <XAxis
              type="number"
              tick={{ fill: '#a0aec0', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatCurrency(v, currency, true)}
            />
          </>
        ) : (
          <>
            <XAxis
              dataKey={xKey}
              tick={{ fill: '#a0aec0', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#a0aec0', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatCurrency(v, currency, true)}
            />
          </>
        )}
        <Tooltip content={<CustomTooltip currency={currency} />} />
        {showLegend && <Legend />}
        {bars.map((bar) => (
          <Bar
            key={bar.key}
            dataKey={bar.key}
            name={bar.label}
            fill={bar.color}
            radius={rounded ? [4, 4, 0, 0] : [0, 0, 0, 0]}
          />
        ))}
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}

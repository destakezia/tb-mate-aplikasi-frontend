import { Area, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { KaderWorkload, PhaseDistribution, TrendPoint } from '@/types'

/**
 * Palet grafik — sudah divalidasi (CVD ΔE ≥ 8, kontras ≥ 3:1 di latar putih).
 * Garis LTFU juga dibedakan dengan pola putus-putus (encoding sekunder).
 */
export const CHART = {
  primary: '#0d9488', // kepatuhan / intensif / selesai
  danger: '#dc4c64', // LTFU (garis putus-putus)
  dangerSoft: '#f19aa5', // LTFU (batang)
  secondary: '#22c3dc', // fase lanjutan (lolos validasi CVD vs primary)
  pending: '#d97706', // follow-up tertunda
  grid: '#e5ebf0',
  axis: '#90a1b9',
}

const tooltipStyle = {
  contentStyle: { borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 8px 24px rgb(15 23 42 / .08)', fontSize: 12, padding: '8px 12px' },
  labelStyle: { fontWeight: 700, color: '#1d293d', marginBottom: 4 },
}
const axisTick = { fill: CHART.axis, fontSize: 12 }

/**
 * Tren kepatuhan 6 bulan.
 * variant "area" (Dashboard): area kepatuhan + batang LTFU.  variant "line" (Laporan): dua garis, LTFU putus-putus.
 * Satu sumbu 0–100 (keduanya dalam persen) — tidak memakai sumbu ganda.
 */
export function AdherenceTrendChart({ data, height = 280, variant = 'line' }: { data: TrendPoint[]; height?: number; variant?: 'line' | 'area' }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 10, right: 16, left: -14, bottom: 0 }}>
        <defs>
          <linearGradient id="adhFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART.primary} stopOpacity={0.12} />
            <stop offset="100%" stopColor={CHART.primary} stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} dy={6} />
        <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickLine={false} axisLine={false} tick={axisTick} />
        <Tooltip {...tooltipStyle} formatter={(v, name) => [`${Number(v).toLocaleString('id-ID')}%`, name]} cursor={{ stroke: '#cbd5e1', strokeDasharray: '3 3' }} />
        <Legend iconSize={12} wrapperStyle={{ fontSize: 13, paddingTop: 14 }} />
        {variant === 'area' ? (
          <>
            <Bar dataKey="ltfu" name="LTFU (%)" fill={CHART.dangerSoft} barSize={26} radius={[4, 4, 0, 0]} legendType="square" />
            <Area type="monotone" dataKey="adherence" name="Kepatuhan (%)" stroke={CHART.primary} strokeWidth={2.5} fill="url(#adhFill)" dot={{ r: 5, fill: CHART.primary, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 7, stroke: '#fff', strokeWidth: 2 }} />
          </>
        ) : (
          <>
            <Line type="monotone" dataKey="adherence" name="Kepatuhan (%)" stroke={CHART.primary} strokeWidth={2.5} dot={{ r: 6, fill: CHART.primary, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 7, stroke: '#fff', strokeWidth: 2 }} />
            <Line type="monotone" dataKey="ltfu" name="LTFU (%)" stroke={CHART.dangerSoft} strokeWidth={2.5} strokeDasharray="6 5" dot={{ r: 5, fill: CHART.danger, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 7, stroke: '#fff', strokeWidth: 2 }} />
          </>
        )}
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function KaderWorkloadChart({ data, height = 260 }: { data: KaderWorkload[]; height?: number }) {
  const rows = data.map((d) => ({ name: d.kader.name, wilayah: d.kader.wilayah, Selesai: d.followUpDone, Tertunda: d.followUpPending, patients: d.patients }))
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }} barCategoryGap={10}>
        <CartesianGrid stroke={CHART.grid} horizontal={false} />
        <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 11 }} />
        <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={78} tick={{ fill: '#0f2a2e', fontSize: 12, fontWeight: 600 }} />
        <Tooltip
          {...tooltipStyle}
          cursor={{ fill: '#f1f6f8' }}
          formatter={(v, name) => [`${v} follow-up`, name]}
          labelFormatter={(l, p) => `${l} · ${p?.[0]?.payload?.wilayah ?? ''} · ${p?.[0]?.payload?.patients ?? 0} pasien`}
        />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        <Bar dataKey="Selesai" stackId="a" fill={CHART.primary} stroke="#fff" strokeWidth={2} radius={[0, 0, 0, 0]} />
        <Bar dataKey="Tertunda" stackId="a" fill={CHART.pending} stroke="#fff" strokeWidth={2} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function PhaseDonut({ data }: { data: PhaseDistribution }) {
  const total = data.intensif + data.lanjutan
  const rows = [
    { name: 'Fase Intensif', value: data.intensif, color: CHART.primary },
    { name: 'Fase Lanjutan', value: data.lanjutan, color: CHART.secondary },
  ]
  return (
    <div>
      <div className="mx-auto h-60 w-60">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="value" innerRadius="66%" outerRadius="100%" paddingAngle={2} stroke="#fff" strokeWidth={2} startAngle={0} endAngle={360}>
              {rows.map((r) => (
                <Cell key={r.name} fill={r.color} />
              ))}
            </Pie>
            <Tooltip {...tooltipStyle} formatter={(v, n) => [`${Number(v).toLocaleString('id-ID')} pasien (${Math.round((Number(v) / total) * 100)}%)`, n]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-8 space-y-4">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-3 text-[17px]">
            <span className="size-3.5 rounded-full" style={{ background: r.color }} />
            <span className="flex-1 text-ink/85">{r.name}</span>
            <span className="font-semibold tabular-nums" title={`${Math.round((r.value / total) * 100)}%`}>
              {r.value.toLocaleString('id-ID')}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

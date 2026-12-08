/**
 * Grafik garis sederhana (SVG, tanpa library). series: [{ data: number[], color, dashed? }]
 * bars (opsional): { data: number[], color, label } digambar sebagai batang di bagian bawah (skala sendiri).
 */
export function LineChart({ labels, series, bars, min = 0, max = 100, height = 200, suffix = '%' }) {
  const W = 600, H = height, P = { l: 34, r: 12, t: 12, b: 26 };
  const x = (i) => P.l + (i * (W - P.l - P.r)) / (labels.length - 1);
  const y = (v) => P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => min + t * (max - min));

  return (
    <svg className="nk-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Grafik tren">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#e8eeed" />
          <text x={P.l - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#8a9594">{Math.round(t)}</text>
        </g>
      ))}
      {labels.map((l, i) => <text key={l} x={x(i)} y={H - 6} textAnchor="middle" fontSize="10" fill="#8a9594">{l}</text>)}
      {bars && (() => {
        const bMax = Math.max(...bars.data) || 1;
        const bw = Math.min(26, (W - P.l - P.r) / labels.length / 2.4);
        const base = H - P.b;
        return bars.data.map((v, i) => {
          const h = (v / bMax) * (H - P.t - P.b) * 0.4;
          return (
            <rect key={i} x={x(i) - bw / 2} y={base - h} width={bw} height={h} rx="3" fill={bars.color}>
              <title>{`${labels[i]}: ${v} ${bars.label || ''}`}</title>
            </rect>
          );
        });
      })()}
      {series.map((s, si) => {
        const pts = s.data.map((v, i) => `${x(i)},${y(v)}`).join(' ');
        return (
          <g key={si}>
            {s.area && <polygon points={`${x(0)},${y(min)} ${pts} ${x(s.data.length - 1)},${y(min)}`} fill={s.color} opacity="0.08" />}
            <polyline points={pts} fill="none" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dashed ? '5 5' : undefined} strokeLinejoin="round" />
            {s.data.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="#fff" stroke={s.color} strokeWidth="2"><title>{`${labels[i]}: ${v}${suffix}`}</title></circle>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Donat. parts: [{ label, value, color }] */
export function Donut({ parts, size = 150 }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const r = 52, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" role="img" aria-label="Diagram distribusi">
      <circle cx="70" cy="70" r={r} fill="none" stroke="#eef1f1" strokeWidth="20" />
      {parts.map((p) => {
        const len = (p.value / total) * c;
        const el = (
          <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.color} strokeWidth="20"
            strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-acc} transform="rotate(-90 70 70)">
            <title>{`${p.label}: ${p.value}`}</title>
          </circle>
        );
        acc += len;
        return el;
      })}
      <text x="70" y="68" textAnchor="middle" fontSize="20" fontWeight="700" fill="#1d2524">{total.toLocaleString('id-ID')}</text>
      <text x="70" y="84" textAnchor="middle" fontSize="9" fill="#8a9594">pasien</text>
    </svg>
  );
}

/** Kartu statistik kecil di bagian atas halaman. tone: 'green' | 'blue' | 'red' | 'yellow' */
export function StatCard({ value, label, sub, tone = 'green', Icon }) {
  return (
    <div className={`nk-stat t-${tone}`}>
      {Icon && <span className="nk-stat-ic"><Icon size={16} /></span>}
      <b>{value}</b>
      <span>{label}</span>
      {sub && <small>{sub}</small>}
    </div>
  );
}

/**
 * Kartu ringkasan Dashboard (putih, ikon + badge di kanan atas, sesuai Figma).
 * badge: { text, cls }  ·  danger: garis merah  ·  children: isi tambahan di bawah label.
 */
export function SummaryCard({ Icon, tone = 'green', badge, value, label, danger = false, children }) {
  return (
    <div className={`nk-sum-card t-${tone} ${danger ? 'danger' : ''}`}>
      <div className="nk-row">
        <span className="nk-stat-ic"><Icon size={16} /></span>
        {badge && <span className={`nb ${badge.cls}`}>{badge.text}</span>}
      </div>
      <b>{value}</b>
      <span>{label}</span>
      {children}
    </div>
  );
}

export const RISIKO = {
  tinggi: { label: 'Prioritas Tinggi', cls: 'nb-red' },
  perhatian: { label: 'Perhatian', cls: 'nb-yellow' },
  normal: { label: 'Normal', cls: 'nb-green' },
};

export function RisikoBadge({ risiko }) {
  const r = RISIKO[risiko] || RISIKO.normal;
  return <span className={`nb ${r.cls}`}><i />{r.label}</span>;
}

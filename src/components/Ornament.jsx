/**
 * Ornamen dekoratif (lingkaran & pola titik) untuk header berwarna.
 * Dipasang di dalam elemen yang punya `position: relative; overflow: hidden`.
 */
export default function Ornament({ variant = 'hero' }) {
  return (
    <svg className={`ornament ornament-${variant}`} viewBox="0 0 200 160" aria-hidden="true">
      <circle cx="170" cy="20" r="56" fill="rgba(255,255,255,.08)" />
      <circle cx="190" cy="110" r="30" fill="rgba(243,211,74,.18)" />
      <circle cx="120" cy="-10" r="22" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="2" />
      <g fill="rgba(255,255,255,.22)">
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={20 + (i % 4) * 12} cy={110 + Math.floor(i / 4) * 12} r="1.6" />
        ))}
      </g>
      <path d="M0 150 C 40 120, 80 160, 120 140 S 180 120, 200 135" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2" />
    </svg>
  );
}

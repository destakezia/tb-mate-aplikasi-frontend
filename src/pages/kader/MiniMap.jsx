/** Peta ilustrasi (bukan peta sungguhan). Backend/tahap lanjut: ganti dengan Google Maps / Leaflet memakai koordinat pasien. */
export default function MiniMap({ route = false, height = 90 }) {
  return (
    <svg className="mini-map" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style={{ height }} aria-hidden="true">
      <rect width="320" height="180" fill="#e7f1ef" />
      <g fill="#d5e7e3">
        <rect x="10" y="10" width="70" height="45" rx="6" /><rect x="95" y="10" width="90" height="45" rx="6" />
        <rect x="200" y="10" width="110" height="45" rx="6" /><rect x="10" y="70" width="70" height="50" rx="6" />
        <rect x="95" y="70" width="60" height="50" rx="6" /><rect x="170" y="70" width="60" height="50" rx="6" />
        <rect x="245" y="70" width="65" height="50" rx="6" /><rect x="10" y="135" width="140" height="40" rx="6" />
        <rect x="165" y="135" width="145" height="40" rx="6" />
      </g>
      <rect x="215" y="80" width="40" height="30" rx="6" fill="#cfe9c9" />
      <g stroke="#fff" strokeWidth="7" fill="none">
        <path d="M0 62 H320" /><path d="M0 128 H320" /><path d="M88 0 V180" /><path d="M162 60 V180" /><path d="M238 60 V180" />
      </g>
      {route && <path d="M40 160 L40 128 L162 128 L162 62 L270 62" fill="none" stroke="#23968a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 0" />}
      {route && <circle cx="40" cy="160" r="7" fill="#3b6fd8" stroke="#fff" strokeWidth="3" />}
      <g transform={route ? 'translate(270 62)' : 'translate(160 90)'}>
        <path d="M0 0 C -12 -14, -12 -30, 0 -30 C 12 -30, 12 -14, 0 0 Z" fill="#e5484d" />
        <circle cy="-20" r="4.5" fill="#fff" />
      </g>
    </svg>
  );
}

/** Ilustrasi gedung faskes dengan kartu data (panel kiri halaman masuk dashboard). Warna datar. */
export default function IlustrasiFaskes() {
  return (
    <svg className="nk-illus" viewBox="0 0 320 220" role="img" aria-label="Ilustrasi fasilitas kesehatan">
      <circle cx="160" cy="118" r="100" fill="#fff" opacity=".06" />
      <circle cx="160" cy="118" r="70" fill="#fff" opacity=".07" />
      {/* gedung */}
      <rect x="110" y="70" width="100" height="110" rx="6" fill="#fff" />
      <rect x="140" y="52" width="40" height="22" rx="4" fill="#fff" />
      <rect x="154" y="56" width="12" height="14" fill="#e45b5b" />
      <rect x="149" y="61" width="22" height="4" fill="#e45b5b" />
      <rect x="153" y="57" width="14" height="12" fill="none" />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
        <rect key={`${r}${c}`} x={124 + c * 26} y={86 + r * 24} width="16" height="12" rx="2" fill="#cfe9e5" />
      )))}
      <rect x="148" y="150" width="24" height="30" rx="3" fill="#1b6e68" />
      <rect x="96" y="178" width="128" height="6" rx="3" fill="#fff" opacity=".5" />
      {/* kartu kiri: grafik */}
      <g transform="translate(34 92)">
        <rect width="74" height="50" rx="8" fill="#fff" />
        <rect x="10" y="10" width="30" height="5" rx="2.5" fill="#cfe9e5" />
        <polyline points="10,40 24,30 36,34 50,22 64,26" fill="none" stroke="#23968a" strokeWidth="3" strokeLinejoin="round" />
      </g>
      {/* kartu kanan: kepatuhan */}
      <g transform="translate(214 66)">
        <rect width="74" height="46" rx="8" fill="#fff" />
        <circle cx="20" cy="23" r="10" fill="none" stroke="#cfe9e5" strokeWidth="5" />
        <path d="M20 13 a10 10 0 1 1 -9.5 13" fill="none" stroke="#23968a" strokeWidth="5" />
        <rect x="38" y="15" width="26" height="5" rx="2.5" fill="#cfe9e5" />
        <rect x="38" y="26" width="18" height="5" rx="2.5" fill="#23968a" />
      </g>
      {/* kartu kanan bawah: notifikasi */}
      <g transform="translate(222 130)">
        <rect width="66" height="34" rx="8" fill="#fff" />
        <circle cx="16" cy="17" r="7" fill="#fde6e6" />
        <rect x="14.5" y="12" width="3" height="7" rx="1.5" fill="#e45b5b" />
        <rect x="14.5" y="20.5" width="3" height="3" rx="1.5" fill="#e45b5b" />
        <rect x="28" y="12" width="28" height="4" rx="2" fill="#cfe9e5" />
        <rect x="28" y="20" width="18" height="4" rx="2" fill="#cfe9e5" />
      </g>
    </svg>
  );
}

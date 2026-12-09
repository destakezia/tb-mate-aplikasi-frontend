/** Satu kartu laporan keluhan (dipakai di Kesehatan & Riwayat Laporan). */
export default function LaporanCard({ data }) {
  return (
    <article className="report">
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div>
          <h3>{data.judul}</h3>
          <time>{data.tanggal} | {data.jam}</time>
        </div>
        <span className={`badge badge-tingkat-${data.tingkat}`}>{data.tingkat}</span>
      </div>
      <div className="label">Keluhan</div>
      <div className="chips">
        {data.keluhan.map((k) => <span className="chip" key={k}>{k}</span>)}
      </div>
      {data.catatan && (
        <>
          <div className="label">Catatan tambahan</div>
          <p>{data.catatan}</p>
        </>
      )}
      {data.saran && (
        <>
          <div className="label">Tindak lanjut · {data.penanganan}</div>
          <p>{data.saran}</p>
        </>
      )}
      {data.foto && (
        <>
          <div className="label">Foto kondisi</div>
          <img src={data.foto} alt="Foto kondisi fisik" />
        </>
      )}
    </article>
  );
}

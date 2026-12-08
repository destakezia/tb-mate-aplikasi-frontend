import { useEffect, useState } from 'react';
import { nakes } from '../../services/api.js';
import { inisialSapaan } from '../../utils/tanggal.js';
import Dialog from './Dialog.jsx';

/** Pindahkan pendamping (kader) seorang pasien. */
export default function Reassign({ pasien, onClose, onDone }) {
  const [list, setList] = useState([]);
  const [kaderId, setKaderId] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!pasien) return;
    setKaderId('');
    nakes.kader().then((r) => setList(r.data));
  }, [pasien]);

  if (!pasien) return null;

  const simpan = async () => {
    setSaving(true);
    await nakes.reassign(pasien.id, kaderId);
    setSaving(false);
    onDone(pasien);
  };

  return (
    <Dialog open title="Re-assign Kader" onClose={onClose}
      footer={<><button className="nk-btn" onClick={onClose}>Batal</button><button className="nk-btn primary" disabled={!kaderId || saving} onClick={simpan}>{saving ? 'Menyimpan…' : 'Simpan'}</button></>}>
      <p className="nk-muted">Pindahkan pendamping <b>{pasien.nama}</b> dari {pasien.kader} ke:</p>
      <div className="nk-pick">
        {list.filter((k) => k.nama !== pasien.kader).map((k) => (
          <label key={k.id} className={kaderId === k.id ? 'active' : ''}>
            <input type="radio" name="kader" value={k.id} checked={kaderId === k.id} onChange={() => setKaderId(k.id)} />
            <span className="nk-av sm dark">{k.inisial || inisialSapaan(k.nama)}</span>
            <div><b>{k.nama}</b><small>{k.wilayah} · {k.pasien} pasien</small></div>
          </label>
        ))}
      </div>
    </Dialog>
  );
}

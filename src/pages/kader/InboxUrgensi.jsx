import { useState } from 'react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import TopBar from '../../components/TopBar.jsx';
import { InboxItem } from './KaderBeranda.jsx';

const FILTER = [
  ['semua', 'Semua'],
  ['darurat', 'Darurat'],
  ['sedang', 'Sedang'],
  ['ringan', 'Ringan'],
];

export default function InboxUrgensi() {
  const { data, loading } = useApi(() => kader.inbox(), []);
  const [f, setF] = useState('semua');
  const all = data || [];
  const list = all.filter((i) => f === 'semua' || i.tingkat === f);

  return (
    <>
      <TopBar title="Inbox Urgensi" back />
      <div className="content">
        <div className="pills scroll-x">
          {FILTER.map(([id, label]) => {
            const n = id === 'semua' ? all.length : all.filter((i) => i.tingkat === id).length;
            return (
              <button key={id} className={f === id ? 'active' : ''} onClick={() => setF(id)}>
                {label} <span className="count">{n}</span>
              </button>
            );
          })}
        </div>
        {loading ? <div className="empty">Memuat…</div> : (
          <div className="card stack">
            {list.length === 0 ? <div className="empty">Tidak ada pesan pada kategori ini.</div> : list.map((i) => <InboxItem key={i.id} item={i} />)}
          </div>
        )}
      </div>
    </>
  );
}

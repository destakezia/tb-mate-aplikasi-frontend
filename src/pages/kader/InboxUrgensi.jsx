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
  const { data = [], loading } = useApi(() => kader.inbox(), []);
  const [f, setF] = useState('semua');
  const list = (data || []).filter((i) => f === 'semua' || i.tingkat === f);

  return (
    <>
      <TopBar title="Inbox Urgensi" back />
      <div className="content">
        <div className="chips scroll-x">
          {FILTER.map(([id, label]) => {
            const n = id === 'semua' ? data?.length : data?.filter((i) => i.tingkat === id).length;
            return (
              <button key={id} className={`chip ${f === id ? 'active' : ''}`} onClick={() => setF(id)}>
                {label} {n ? <b className="count">{n}</b> : null}
              </button>
            );
          })}
        </div>
        {loading ? <div className="empty">Memuat…</div> : list.length === 0 ? (
          <div className="empty">Tidak ada pesan pada kategori ini.</div>
        ) : (
          <div className="stack">{list.map((i) => <InboxItem key={i.id} item={i} />)}</div>
        )}
      </div>
    </>
  );
}

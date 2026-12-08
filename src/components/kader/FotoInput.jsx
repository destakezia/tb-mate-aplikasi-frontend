import { useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';

/** Input foto opsional dengan pratinjau. */
export default function FotoInput({ file, onChange, label = 'Unggah foto' }) {
  const ref = useRef(null);
  return (
    <div>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => onChange(e.target.files?.[0] || null)} />
      {file ? (
        <div className="foto-preview">
          <img src={URL.createObjectURL(file)} alt="Pratinjau foto" />
          <button type="button" aria-label="Hapus foto" onClick={() => onChange(null)}><X size={14} /></button>
        </div>
      ) : (
        <button type="button" className="foto-drop" onClick={() => ref.current?.click()}>
          <ImagePlus size={22} />
          <span>{label}</span>
          <small>JPG/PNG, maks. 5 MB</small>
        </button>
      )}
    </div>
  );
}

/**
 * Kecilkan foto profil di HP sebelum diunggah: foto kamera bisa 5–10 MB, sedangkan avatar cukup 512 px.
 * Hasilnya JPEG kecil (±50 KB) sehingga unggah cepat dan tidak melewati batas ukuran server.
 * Bila browser tidak bisa membaca gambarnya (mis. HEIC di Chrome), berkas asli yang dikirim.
 */
export async function kecilkanFoto(file, maks = 512) {
  try {
    const bitmap = await createImageBitmap(file);
    const skala = Math.min(1, maks / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * skala);
    canvas.height = Math.round(bitmap.height * skala);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
    return blob ? new File([blob], 'foto-profil.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

/** Blob -> data URL (dipakai mode mock agar foto tetap ada setelah halaman dimuat ulang). */
export const keDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('Foto tidak bisa dibaca.'));
    r.readAsDataURL(blob);
  });

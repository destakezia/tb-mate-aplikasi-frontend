/**
 * Kecilkan foto profil sebelum diunggah (avatar cukup 512 px, JPEG ±50 KB) agar cepat dan
 * tidak melewati batas ukuran server. Bila browser tidak bisa membaca gambarnya, berkas asli dikirim.
 */
export async function shrinkImage(file: File, max = 512): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
    return blob ? new File([blob], 'foto-profil.jpg', { type: 'image/jpeg' }) : file
  } catch {
    return file
  }
}

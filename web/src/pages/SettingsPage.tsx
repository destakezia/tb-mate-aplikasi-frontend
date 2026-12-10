import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { BellRing, Building2, Camera, KeyRound, LogOut, Plug, Save, ScrollText, UserRound } from 'lucide-react'
import { Avatar, Badge, Button, Card, Field, Input, Skeleton, Toggle } from '@/components/ui'
import { PageHeader } from '@/components/shared'
import { useSettings, useUpdateFaskes, useUpdatePreferensi } from '@/hooks/queries'
import { settingsApi } from '@/api/services'
import { useAuth } from '@/context/AuthContext'
import { env } from '@/lib/env'
import { getErrorMessage } from '@/lib/utils'
import type { NakesSettings } from '@/types'
import type { Tone } from '@/lib/constants'

/** Status integrasi dari backend: hijau bila tersambung, kuning bila belum. */
function toneIntegrasi(status: string): Tone {
  if (/belum|tidak|gagal|offline|putus/i.test(status)) return 'warn'
  if (/online|terhubung|tersambung|aktif/i.test(status)) return 'ok'
  return 'neutral'
}

export default function SettingsPage() {
  const { data, isLoading } = useSettings()
  const [faskes, setFaskes] = useState<NakesSettings['faskes'] | null>(null)
  const saveFaskes = useUpdateFaskes()
  const savePref = useUpdatePreferensi()
  useEffect(() => setFaskes(data?.faskes ?? null), [data])
  const dirty = !!data && JSON.stringify(faskes) !== JSON.stringify(data.faskes)

  const submit = async () => {
    if (!faskes) return
    try {
      await saveFaskes.mutateAsync(faskes)
      toast.success('Informasi faskes disimpan')
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }
  /** Toggle preferensi langsung tersimpan (PUT /nakes/pengaturan/preferensi) */
  const togglePref = (key: keyof NakesSettings['preferensi'], v: boolean) =>
    savePref.mutate({ [key]: v }, { onSuccess: () => toast.success('Preferensi disimpan'), onError: (e) => toast.error(getErrorMessage(e)) })

  return (
    <>
      <PageHeader
        title="Pengaturan"
        subtitle="Informasi faskes, integrasi sistem, preferensi, dan jejak audit"
        actions={<Button icon={<Save className="size-4" />} disabled={!dirty} loading={saveFaskes.isPending} onClick={submit}>Simpan Perubahan</Button>}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ProfileSection />
        <div className="space-y-6">
          {isLoading || !data || !faskes ? (
            <Skeleton className="h-96" />
          ) : (
            <>
              <Card className="p-6">
                <SectionTitle icon={Building2} title="Informasi Fasilitas Kesehatan" />
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <Field label="Kode Faskes"><Input value={faskes.kode} disabled className="font-mono" /></Field>
                  <Field label="Nama Faskes"><Input value={faskes.nama} onChange={(e) => setFaskes({ ...faskes, nama: e.target.value })} /></Field>
                  <Field label="Alamat" className="col-span-2"><Input value={faskes.alamat} onChange={(e) => setFaskes({ ...faskes, alamat: e.target.value })} /></Field>
                  <Field label="Telepon"><Input value={faskes.telepon} onChange={(e) => setFaskes({ ...faskes, telepon: e.target.value })} /></Field>
                  <Field label="Email"><Input type="email" value={faskes.email} onChange={(e) => setFaskes({ ...faskes, email: e.target.value })} /></Field>
                  <Field label="Penanggung Jawab" className="col-span-2"><Input value={faskes.penanggungJawab} onChange={(e) => setFaskes({ ...faskes, penanggungJawab: e.target.value })} /></Field>
                </div>
              </Card>
              <Card className="p-6">
                <SectionTitle icon={Plug} title="Integrasi Sistem" />
                <ul className="mt-3 divide-y divide-line">
                  {data.integrasi.map((i) => (
                    <li key={i.nama} className="flex items-center justify-between py-3 text-sm">
                      <span className="font-medium">{i.nama}</span>
                      <Badge tone={toneIntegrasi(i.status)}>{i.status}</Badge>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card className="p-6">
                <SectionTitle icon={BellRing} title="Preferensi" />
                <div className="mt-2 divide-y divide-line">
                  <Toggle label="Notifikasi push darurat" description="Kirim peringatan segera untuk kasus prioritas tinggi" checked={data.preferensi.notifikasiPushDarurat} onChange={(v) => togglePref('notifikasiPushDarurat', v)} />
                  <Toggle label="Sinkronisasi otomatis SITB" description="Sinkronkan data dengan SITB nasional secara berkala" checked={data.preferensi.sinkronOtomatis} onChange={(v) => togglePref('sinkronOtomatis', v)} />
                  <Toggle label="Wajibkan bukti Video VDOT" description="Konfirmasi minum obat harus disertai video" checked={data.preferensi.wajibVdot} onChange={(v) => togglePref('wajibVdot', v)} />
                </div>
              </Card>
              <Card className="p-6">
                <SectionTitle icon={ScrollText} title="Audit Log" desc="Jejak aktivitas pengguna faskes ini" />
                <ul className="mt-3 divide-y divide-line">
                  {data.auditLog.map((l, i) => (
                    <li key={i} className="py-2.5 text-sm">
                      <div className="font-medium">{l.aksi}</div>
                      <div className="text-[11px] text-muted">{l.waktu} · {l.user}</div>
                    </li>
                  ))}
                  {data.auditLog.length === 0 && <li className="py-3 text-xs text-muted">Belum ada aktivitas.</li>}
                </ul>
              </Card>
            </>
          )}
        </div>
      </div>
      <p className="mt-6 text-center text-[11px] text-muted">
        TB Mate Dashboard Faskes · Mode {env.useMock ? 'data contoh (mock)' : 'terhubung backend'} · API {env.apiBaseUrl}
      </p>
    </>
  )
}

function SectionTitle({ icon: Icon, title, desc }: { icon: typeof Building2; title: string; desc?: string }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-[15px] font-bold"><Icon className="size-4 text-brand-500" /> {title}</h3>
      {desc && <p className="mt-1 text-xs text-muted">{desc}</p>}
    </div>
  )
}

function ProfileSection() {
  const { user, setUser, logout } = useAuth()
  const [form, setForm] = useState({ name: user?.name ?? '', title: user?.title ?? '', email: user?.email ?? '' })
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const profile = useMutation({ mutationFn: settingsApi.updateProfile, onSuccess: (u) => (setUser(u), toast.success('Profil diperbarui')), onError: (e) => toast.error(getErrorMessage(e)) })
  const fileInput = useRef<HTMLInputElement>(null)
  const avatar = useMutation({ mutationFn: settingsApi.uploadAvatar, onSuccess: (u) => (setUser(u), toast.success('Foto profil diperbarui')), onError: (e) => toast.error(getErrorMessage(e)) })
  const removeAvatar = useMutation({ mutationFn: settingsApi.removeAvatar, onSuccess: (u) => (setUser(u), toast.success('Foto profil dihapus')), onError: (e) => toast.error(getErrorMessage(e)) })
  const pickAvatar = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return void toast.error('Pilih berkas gambar (JPG/PNG).')
    avatar.mutate(file)
  }
  const password = useMutation({
    mutationFn: settingsApi.changePassword,
    onSuccess: () => (setPw({ currentPassword: '', newPassword: '', confirm: '' }), toast.success('Kata sandi diubah')),
    onError: (e) => toast.error(getErrorMessage(e)),
  })
  if (!user) return null
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <SectionTitle icon={UserRound} title="Profil Saya" />
        <div className="mt-4 flex items-center gap-4">
          <Avatar name={user.name} src={user.avatarUrl} size="xl" />
          <div>
            <div className="font-bold">{user.name}</div>
            <div className="text-xs text-muted">{user.title} · {user.facility.name}</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <input ref={fileInput} type="file" accept="image/*" hidden onChange={pickAvatar} />
              <Button variant="outline-brand" size="xs" icon={<Camera className="size-3.5" />} loading={avatar.isPending} disabled={removeAvatar.isPending} onClick={() => fileInput.current?.click()}>
                {user.avatarUrl ? 'Ganti foto' : 'Tambah foto'}
              </Button>
              {user.avatarUrl && (
                <Button variant="soft-danger" size="xs" loading={removeAvatar.isPending} disabled={avatar.isPending} onClick={() => removeAvatar.mutate()}>
                  Hapus foto
                </Button>
              )}
            </div>
          </div>
        </div>
        <div className="mt-5 space-y-4">
          <Field label="Nama"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Jabatan"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Button variant="secondary" loading={profile.isPending} onClick={() => profile.mutate(form)}>Simpan Profil</Button>
        </div>
      </Card>
      <Card className="p-6">
        <SectionTitle icon={KeyRound} title="Ubah Kata Sandi" />
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (pw.newPassword.length < 8) return toast.error('Kata sandi baru minimal 8 karakter')
            if (pw.newPassword !== pw.confirm) return toast.error('Konfirmasi kata sandi tidak sama')
            password.mutate({ currentPassword: pw.currentPassword, newPassword: pw.newPassword })
          }}
        >
          <Field label="Kata sandi saat ini"><Input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
          <Field label="Kata sandi baru" hint="Minimal 8 karakter"><Input type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
          <Field label="Ulangi kata sandi baru"><Input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
          <Button type="submit" variant="secondary" loading={password.isPending}>Ubah Kata Sandi</Button>
        </form>
      </Card>
      <Button variant="ghost" className="w-full text-danger-600 hover:bg-danger-50" icon={<LogOut className="size-4" />} onClick={() => logout()}>Keluar dari akun</Button>
    </div>
  )
}

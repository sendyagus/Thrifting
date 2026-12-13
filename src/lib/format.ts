export const rupiah = (n: number): string =>
  'Rp' + Math.round(n).toLocaleString('id-ID')

export const tanggalWaktu = (iso: string): string =>
  new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso)) + ' WIB'

export const tanggal = (iso: string): string =>
  new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date(iso))

/** Kunci tanggal (YYYY-MM-DD) menurut zona Asia/Jakarta. */
export const jakartaDateKey = (d: Date): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(d)

export const uid = (): string =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export const slugify = (s: string): string =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Placeholder foto lokal: SVG gradasi + emoji pakaian, tanpa hotlink eksternal. */
export function placeholderImage(emoji: string, hue: number, label: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'>
<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
<stop offset='0' stop-color='hsl(${hue},65%,82%)'/>
<stop offset='1' stop-color='hsl(${(hue + 40) % 360},60%,62%)'/>
</linearGradient></defs>
<rect width='800' height='1000' fill='url(#g)'/>
<text x='400' y='500' font-size='300' text-anchor='middle'>${emoji}</text>
<text x='400' y='640' font-family='sans-serif' font-size='34' fill='rgba(0,0,0,0.55)' text-anchor='middle'>${label}</text>
</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

/** Kompresi foto unggahan di klien: maks sisi 1600px, JPEG kualitas 0.82. */
export function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Gagal memproses foto'))
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => reject(new Error('Berkas foto tidak dapat dibaca'))
    img.src = url
  })
}

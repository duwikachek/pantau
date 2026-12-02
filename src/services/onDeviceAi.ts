import { AiIncident } from '../types'

interface ClassificationResult {
  isRisky: boolean
  severity: 'critical' | 'warning' | 'info'
  category: AiIncident['category']
  title: string
  summary: string
  contextExplanation: string
  actionAdvice: string[]
}

const RULES: {
  category: AiIncident['category']
  severity: 'critical' | 'warning'
  keywords: string[]
  title: string
  summary: string
  contextExplanation: string
  actionAdvice: string[]
}[] = [
  {
    category: 'cyberbullying',
    severity: 'critical',
    keywords: [
      'bodoh', 'tolol', 'cupu', 'jelek', 'mati aja', 'gak usah diajak',
      'benci', 'pecundang', 'sampah', 'ancaman', 'awas ya', 'hajar', 'bully'
    ],
    title: 'Terdeteksi Kata Kasar & Perundungan',
    summary: 'Pesan mengandung ejekan, penghinaan, atau tekanan sosial terhadap anak.',
    contextExplanation: 'Model AI lokal mendeteksi pola bahasa perundungan (cyberbullying) pada notifikasi masuk.',
    actionAdvice: [
      'Ajak anak mengobrol dengan tenang tanpa menghakimi atau langsung menyita HP.',
      'Tanyakan apakah ada teman sekolah atau grup chat yang membuatnya tidak nyaman.',
      'Simpan bukti tangkapan layar jika perundungan berlanjut dan hubungi pihak sekolah.',
    ],
  },
  {
    category: 'grooming',
    severity: 'critical',
    keywords: [
      'kirim foto', 'pap dong', 'jangan bilang mama', 'jangan bilang ibu',
      'rahasia kita', 'ketemuan yuk', 'sendiri di rumah', 'video call berdua'
    ],
    title: 'Peringatan Kritis: Indikasi Grooming / Ajakan Mencurigakan',
    summary: 'Pesan meminta kerahasiaan, foto pribadi, atau ajakan bertemu secara diam-diam.',
    contextExplanation: 'Pola kalimat mengarah pada manipulasi atau pendekatan tidak wajar oleh orang asing.',
    actionAdvice: [
      'Segera periksa pengirim pesan bersama anak dan blokir akun tersebut.',
      'Jelaskan dengan lembut bahwa orang dewasa/asing yang meminta rahasia dari orang tua tidak aman.',
      'Laporkan akun ke platform terkait dan pertimbangkan laporan resmi jika ada ancaman.',
    ],
  },
  {
    category: 'stranger',
    severity: 'warning',
    keywords: [
      'diamond gratis', 'top up gratis', 'klik link', 'hadiah gratis',
      'menang undian', 'pinjam akun', 'kirim otp', 'kode otp'
    ],
    title: 'Potensi Phishing / Penipuan Tautan Asing',
    summary: 'Pesan menawarkan hadiah gratis atau meminta kode/akun secara mencurigakan.',
    contextExplanation: 'Terdeteksi kata kunci penipuan online atau pencurian akun game/sosial.',
    actionAdvice: [
      'Ingatkan anak untuk tidak pernah mengklik tautan hadiah gratis atau membagikan kode OTP.',
      'Blokir kontak pengirim pesan tersebut.',
    ],
  },
]

export function classifyNotificationOnDevice(
  text: string,
  appName: string,
  childId: string
): AiIncident | null {
  const lower = text.toLowerCase()
  let matched: (typeof RULES)[number] | null = null

  for (const rule of RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      matched = rule
      break
    }
  }

  if (!matched) return null

  return {
    id: `inc-${Date.now()}`,
    childId,
    timestamp: `Hari ini • ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`,
    severity: matched.severity,
    category: matched.category,
    appName,
    title: matched.title,
    summary: matched.summary,
    quoteSnippet: `“${text}”`,
    contextExplanation: matched.contextExplanation,
    actionAdvice: matched.actionAdvice,
    status: 'pending',
  }
}

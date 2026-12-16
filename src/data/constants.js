export const KAPRODI_NAME = 'Gema Kharismajati, S.Kom., M.Kom.'

export const VALIDATION_ITEMS = [
  {
    id: 1,
    text: 'Soal ujian sesuai dan selaras dengan CPL dan CPMK, sehingga setiap butir soal benar-benar mengukur kompetensi yang ditargetkan dalam kurikulum berbasis OBE.'
  },
  {
    id: 2,
    text: 'Soal disusun dengan format yang rapi, jelas, dan mudah dipahami, sehingga tidak menimbulkan interpretasi ganda bagi mahasiswa.'
  },
  {
    id: 3,
    text: 'Soal mampu memotivasi mahasiswa untuk belajar lebih baik, sekaligus mendorong pencapaian capaian pembelajaran mata kuliah (CPMK).'
  },
  {
    id: 4,
    text: 'Soal berorientasi pada proses dan hasil belajar, mencerminkan kemampuan mahasiswa sesuai level kompetensi yang ditargetkan.'
  },
  {
    id: 5,
    text: 'Soal disusun berdasarkan standar asesmen yang telah disepakati antara dosen dan mahasiswa sejak awal perkuliahan.'
  },
  {
    id: 6,
    text: 'Soal sesuai dengan kriteria yang jelas dan transparan, dipahami oleh mahasiswa, dan sejalan dengan prinsip penilaian yang adil, terukur, dan akuntabel.'
  }
]

export const SIFAT_UJIAN_OPTIONS = [
  'Open Book',
  'Close Book',
  'Project',
  'Presentasi',
  'Speaking',
  'Take Home'
]

export const STATUS_CONFIG = {
  belum_upload: {
    label: 'Belum Upload',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400'
  },
  menunggu_rmk: {
    label: 'Menunggu Validasi RMK',
    color: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500'
  },
  revisi: {
    label: 'Perlu Revisi',
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500'
  },
  disetujui_rmk: {
    label: 'Disetujui RMK (Menunggu Kaprodi)',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-500'
  },
  disahkan_kaprodi: {
    label: 'Disahkan Kaprodi (Siap Cetak)',
    color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500'
  }
}

export const DEFAULT_OBE_DATA = {
  semester_ta: 'Gasal 2026/2027',
  sks: '3 SKS',
  hari_tanggal: '',
  waktu_evaluasi: '',
  sifat_ujian: ['Take Home'],
  catatan_akademik: 'Soal Tidak Digandakan / Tidak Memakai LJU',
  cpl: '',
  cpmk_list: [
    { kode: 'CPMK-1', deskripsi: '', bobot: '100%', nomor_soal: '1 - selesai' }
  ],
  petunjuk: '1. Kerjakan secara mandiri dan jujur. \n2. Kumpulkan sesuai jadwal Evaluasi Akhir Semester (UAS).',
  butir_soal: '',
  rubrik: [
    { aspek: 'Ketepatan Analisis / Solusi', indikator: 'Jawaban sesuai konsep dan memecahkan studi kasus dengan tepat', bobot: '40%' },
    { aspek: 'Kelengkapan & Sistematika', indikator: 'Struktur jawaban rapi, lengkap, dan mudah dipahami', bobot: '30%' },
    { aspek: 'Kreativitas / Kualitas Implementasi', indikator: 'Menunjukkan pendalaman kompetensi sesuai target CPMK', bobot: '30%' }
  ]
}

export const DEFAULT_VALIDASI_RMK = {
  items: VALIDATION_ITEMS.map((item) => ({
    id: item.id,
    valid: 'ya',
    keterangan: ''
  })),
  catatan: '',
  tanggal: '',
  validator: ''
}

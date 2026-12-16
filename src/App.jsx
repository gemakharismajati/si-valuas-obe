import React, { useEffect, useMemo, useState } from 'react'
import {
  BookOpen, ShieldCheck, Award, Users, LogOut, Printer,
  Upload, CheckCircle2, Clock, AlertTriangle, Search,
  Download, Database, RefreshCw, Settings, Edit3
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from './lib/supabase'
import { KAPRODI_NAME, STATUS_CONFIG } from './data/constants'
import CourseModal from './components/CourseModal'
import PrintModal from './components/PrintModal'

export default function App() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedUser, setSelectedUser] = useState(() => localStorage.getItem('sivaluas_user') || '')
  const [activeTab, setActiveTab] = useState('mengampu')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [modalState, setModalState] = useState({ course: null, mode: 'view' })
  const [printCourse, setPrintCourse] = useState(null)
  const [editingMaster, setEditingMaster] = useState(null)

  const fetchCourses = async () => {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    const { data, error: fetchErr } = await supabase
      .from('courses_uas')
      .select('*')
      .order('id', { ascending: true })

    if (fetchErr) {
      setError(`Gagal mengambil data dari Supabase: ${fetchErr.message}`)
    } else {
      setCourses(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchCourses()
    if (!supabase) return

    const channel = supabase
      .channel('courses_uas_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'courses_uas' }, () => {
        fetchCourses()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const handleSelectUser = (name) => {
    setSelectedUser(name)
    localStorage.setItem('sivaluas_user', name)
    setActiveTab(name === 'SUPER_ADMIN' ? 'admin' : 'mengampu')
  }

  const handleLogout = () => {
    setSelectedUser('')
    localStorage.removeItem('sivaluas_user')
  }

  const handleSaveCourse = async (id, payload) => {
    const { error: updateErr } = await supabase
      .from('courses_uas')
      .update(payload)
      .eq('id', id)

    if (updateErr) throw updateErr
    await fetchCourses()
  }

  // Daftar unik semua dosen (pengampu + ketua RMK)
  const lecturerList = useMemo(() => {
    const map = new Map()
    courses.forEach((c) => {
      if (c.dosen_pengampu) {
        if (!map.has(c.dosen_pengampu)) map.set(c.dosen_pengampu, { name: c.dosen_pengampu, mengampu: 0, rmk: 0 })
        map.get(c.dosen_pengampu).mengampu += 1
      }
      if (c.ketua_rmk) {
        if (!map.has(c.ketua_rmk)) map.set(c.ketua_rmk, { name: c.ketua_rmk, mengampu: 0, rmk: 0 })
        map.get(c.ketua_rmk).rmk += 1
      }
    })
    return Array.from(map.values()).sort((a, b) => {
      if (a.name === KAPRODI_NAME) return -1
      if (b.name === KAPRODI_NAME) return 1
      return b.rmk - a.rmk || a.name.localeCompare(b.name)
    })
  }, [courses])

  const isSuperAdmin = selectedUser === 'SUPER_ADMIN'
  const isKaprodi = selectedUser === KAPRODI_NAME
  const myCourses = useMemo(() => courses.filter((c) => c.dosen_pengampu === selectedUser), [courses, selectedUser])
  const myRmkCourses = useMemo(() => courses.filter((c) => c.ketua_rmk === selectedUser), [courses, selectedUser])
  const hasRmkRole = myRmkCourses.length > 0

  const exportCSV = () => {
    const headers = ['No', 'Kode MK', 'Matakuliah', 'Kelas', 'Dosen Pengampu', 'Ketua RMK', 'Status', 'RPS', 'File Soal']
    const rows = courses.map((c) => [
      c.id,
      c.kode_mk,
      `"${c.nama_mk}"`,
      `"${c.kelas}"`,
      `"${c.dosen_pengampu}"`,
      `"${c.ketua_rmk || 'Langsung Kaprodi'}"`,
      STATUS_CONFIG[c.status]?.label || c.status,
      c.rps_file_name ? 'Ada' : 'Belum',
      c.soal_file_name || c.obe_data?.butir_soal ? 'Ada' : 'Belum'
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rekap-validasi-uas-si-upy-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  // SETUP SCREEN JIKA SUPABASE BELUM DIKONFIGURASI
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
        <div className="max-w-xl w-full bg-slate-800 border border-slate-700 rounded-2xl p-8 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3 text-amber-400">
            <Database className="w-8 h-8" />
            <h1 className="text-xl font-bold">Konfigurasi Supabase Diperlukan</h1>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Aplikasi <strong>SI-VALUAS OBE</strong> siap berjalan, namun variabel environment Supabase belum terdeteksi.
            Tambahkan 2 variabel berikut di file <code className="bg-slate-700 px-1.5 py-0.5 rounded">.env</code> (lokal) atau di menu <strong>Settings → Environment Variables</strong> pada Vercel:
          </p>
          <pre className="bg-slate-950 p-4 rounded-xl text-xs text-emerald-400 overflow-x-auto border border-slate-700">
{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...`}
          </pre>
          <p className="text-xs text-slate-400">
            Pastikan Anda juga sudah menjalankan file <code>supabase_schema.sql</code> di menu <strong>SQL Editor</strong> Supabase agar tabel <code>courses_uas</code> (29 matakuliah) dan storage bucket <code>uas-files</code> otomatis terbuat.
          </p>
        </div>
      </div>
    )
  }

  // HALAMAN PILIH NAMA (TANPA LOGIN / PASSWORD)
  if (!selectedUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100">
        <header className="bg-white/90 backdrop-blur border-b sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md">
                SI
              </div>
              <div>
                <h1 className="font-bold text-slate-900 leading-tight">SI-VALUAS OBE</h1>
                <p className="text-xs text-slate-500">Sistem Pengumpulan & Validasi Soal UAS • Prodi Sistem Informasi UPY</p>
              </div>
            </div>
            <button
              onClick={() => handleSelectUser('SUPER_ADMIN')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-sm transition"
            >
              <Settings className="w-4 h-4" />
              Super Admin Prodi
            </button>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold mb-3">
              <CheckCircle2 className="w-3.5 h-3.5" /> Akses Instan 1-Klik Tanpa Password
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Pilih Nama Anda untuk Masuk Dashboard
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Peran <strong>Dosen Pengampu</strong>, <strong>Ketua Rumpun Matakuliah (RMK)</strong>, dan <strong>Kaprodi</strong> akan digabungkan otomatis sesuai penugasan Anda.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-20 text-slate-500 text-sm">Memuat data dosen & matakuliah dari Supabase...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {lecturerList.map((lect) => {
                const isKap = lect.name === KAPRODI_NAME
                return (
                  <button
                    key={lect.name}
                    onClick={() => handleSelectUser(lect.name)}
                    className={`text-left p-5 rounded-2xl border transition-all hover:shadow-lg hover:-translate-y-0.5 bg-white ${
                      isKap ? 'border-indigo-300 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-slate-900 text-sm leading-snug">{lect.name}</div>
                      {isKap && (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-full shrink-0">
                          KAPRODI
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {lect.mengampu > 0 && (
                        <span className="px-2 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded-md">
                          Pengampu ({lect.mengampu} MK)
                        </span>
                      )}
                      {lect.rmk > 0 && (
                        <span className="px-2 py-0.5 text-[11px] font-medium bg-indigo-50 text-indigo-700 rounded-md">
                          Ketua RMK ({lect.rmk} MK)
                        </span>
                      )}
                      {isKap && (
                        <span className="px-2 py-0.5 text-[11px] font-medium bg-emerald-50 text-emerald-700 rounded-md">
                          Validasi Akhir
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </main>
      </div>
    )
  }

  // FILTER LIST BERDASARKAN TAB AKTIF
  const baseList = isSuperAdmin
    ? courses
    : activeTab === 'mengampu'
      ? myCourses
      : activeTab === 'rmk'
        ? myRmkCourses
        : courses // tab kaprodi menampilkan semua MK untuk validasi akhir

  const filteredList = baseList.filter((c) => {
    const matchSearch =
      c.nama_mk.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.kode_mk.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.dosen_pengampu.toLowerCase().includes(searchQuery.toLowerCase())
    const matchStatus = statusFilter === 'all' || c.status === statusFilter
    return matchSearch && matchStatus
  })

  // STATISTIK RINGKAS
  const stats = {
    total: baseList.length,
    belum: baseList.filter((c) => c.status === 'belum_upload').length,
    proses: baseList.filter((c) => c.status === 'menunggu_rmk' || c.status === 'disetujui_rmk').length,
    revisi: baseList.filter((c) => c.status === 'revisi').length,
    selesai: baseList.filter((c) => c.status === 'disahkan_kaprodi').length
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="bg-white border-b sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
              SI
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-sm sm:text-base leading-tight">SI-VALUAS OBE</h1>
              <p className="text-xs text-slate-500">
                Masuk sebagai: <strong className="text-indigo-700">{isSuperAdmin ? 'Super Admin Prodi' : selectedUser}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchCourses}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg"
              title="Refresh data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            {(isSuperAdmin || isKaprodi) && (
              <button
                onClick={exportCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg border border-emerald-200"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            )}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200"
            >
              <LogOut className="w-3.5 h-3.5" /> Ganti Akun
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Role Merged Otomatis) */}
        {!isSuperAdmin && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto border-t bg-slate-50/70">
            <button
              onClick={() => setActiveTab('mengampu')}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                activeTab === 'mengampu'
                  ? 'border-indigo-600 text-indigo-700 bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Matakuliah Saya ({myCourses.length})
            </button>

            {hasRmkRole && (
              <button
                onClick={() => setActiveTab('rmk')}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  activeTab === 'rmk'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Validasi Ketua RMK ({myRmkCourses.length})
                {myRmkCourses.filter((c) => c.status === 'menunggu_rmk').length > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] bg-amber-500 text-white rounded-full">
                    {myRmkCourses.filter((c) => c.status === 'menunggu_rmk').length}
                  </span>
                )}
              </button>
            )}

            {isKaprodi && (
              <button
                onClick={() => setActiveTab('kaprodi')}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  activeTab === 'kaprodi'
                    ? 'border-emerald-600 text-emerald-700 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Award className="w-4 h-4" />
                Validasi Akhir Kaprodi ({courses.length})
                {courses.filter((c) => c.status === 'disetujui_rmk').length > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] bg-blue-600 text-white rounded-full">
                    {courses.filter((c) => c.status === 'disetujui_rmk').length}
                  </span>
                )}
              </button>
            )}
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">Total MK</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">Belum Upload</div>
            <div className="text-2xl font-extrabold text-slate-600 mt-1">{stats.belum}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-amber-200">
            <div className="text-xs text-amber-700">Dalam Validasi</div>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">{stats.proses}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-rose-200">
            <div className="text-xs text-rose-700">Perlu Revisi</div>
            <div className="text-2xl font-extrabold text-rose-600 mt-1">{stats.revisi}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-emerald-200 col-span-2 sm:col-span-1">
            <div className="text-xs text-emerald-700">Disahkan Kaprodi</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">{stats.selesai}</div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama matakuliah, kode MK, atau nama dosen..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Semua Status</option>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.label}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Matakuliah & Kelas</th>
                  <th className="px-4 py-3">Dosen Pengampu</th>
                  <th className="px-4 py-3">Ketua RMK</th>
                  <th className="px-4 py-3">Kelengkapan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredList.map((course) => {
                  const st = STATUS_CONFIG[course.status] || STATUS_CONFIG.belum_upload
                  return (
                    <tr key={course.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">
                            {course.kode_mk}
                          </span>
                          <span className="text-xs text-slate-500">{course.kelas}</span>
                        </div>
                        <div className="font-semibold text-slate-900 mt-0.5">{course.nama_mk}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">{course.dosen_pengampu}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        {course.ketua_rmk || <span className="italic text-slate-400">Langsung Kaprodi</span>}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 text-[11px]">
                          <span className={course.rps_file_url ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                            {course.rps_file_url ? '✓ RPS PDF' : '○ RPS Belum'}
                          </span>
                          <span className={(course.soal_file_url || course.obe_data?.butir_soal) ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                            {(course.soal_file_url || course.obe_data?.butir_soal) ? '✓ Soal OBE' : '○ Soal Belum'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${st.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {activeTab === 'mengampu' && !isSuperAdmin && (
                            <button
                              onClick={() => setModalState({ course, mode: 'upload' })}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              {course.status === 'belum_upload' ? 'Upload Soal' : 'Edit / Revisi'}
                            </button>
                          )}

                          {activeTab === 'rmk' && !isSuperAdmin && (
                            <button
                              onClick={() => setModalState({ course, mode: 'validate_rmk' })}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Validasi RMK
                            </button>
                          )}

                          {activeTab === 'kaprodi' && !isSuperAdmin && (
                            <button
                              onClick={() => setModalState({ course, mode: 'validate_kaprodi' })}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                            >
                              <Award className="w-3.5 h-3.5" />
                              Sahkan
                            </button>
                          )}

                          {isSuperAdmin && (
                            <button
                              onClick={() => setEditingMaster(course)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                              title="Edit Master MK"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                          )}

                          <button
                            onClick={() => setPrintCourse(course)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg border border-slate-200"
                            title="Cetak Soal & Lembar Validasi"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filteredList.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-400">
                      Tidak ada data matakuliah yang cocok dengan filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Course Upload / Validation Modal */}
      {modalState.course && (
        <CourseModal
          course={modalState.course}
          mode={modalState.mode}
          currentUser={selectedUser}
          onClose={() => setModalState({ course: null, mode: 'view' })}
          onSave={handleSaveCourse}
        />
      )}

      {/* Print Modal */}
      {printCourse && (
        <PrintModal
          course={printCourse}
          onClose={() => setPrintCourse(null)}
        />
      )}

      {/* Super Admin Quick Edit Master MK */}
      {editingMaster && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-slate-900">Edit Master Matakuliah</h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Matakuliah</label>
                <input
                  value={editingMaster.nama_mk}
                  onChange={(e) => setEditingMaster({ ...editingMaster, nama_mk: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Kelas</label>
                <input
                  value={editingMaster.kelas}
                  onChange={(e) => setEditingMaster({ ...editingMaster, kelas: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Dosen Pengampu</label>
                <input
                  value={editingMaster.dosen_pengampu}
                  onChange={(e) => setEditingMaster({ ...editingMaster, dosen_pengampu: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Ketua Rumpun Matakuliah (RMK)</label>
                <input
                  value={editingMaster.ketua_rmk}
                  placeholder="Kosongkan jika validasi langsung ke Kaprodi"
                  onChange={(e) => setEditingMaster({ ...editingMaster, ketua_rmk: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingMaster(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await handleSaveCourse(editingMaster.id, {
                    nama_mk: editingMaster.nama_mk,
                    kelas: editingMaster.kelas,
                    dosen_pengampu: editingMaster.dosen_pengampu,
                    ketua_rmk: editingMaster.ketua_rmk
                  })
                  setEditingMaster(null)
                }}
                className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

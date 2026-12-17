import React, { useState } from 'react'
import { Printer, X, SlidersHorizontal } from 'lucide-react'
import { VALIDATION_ITEMS, KAPRODI_NAME, DEFAULT_OBE_DATA, DEFAULT_VALIDASI_RMK } from '../data/constants'

function KopSurat() {
  return (
    <div className="flex items-center gap-4 border-b-[3px] border-double border-slate-900 pb-3 mb-4">
      <img
        src="/Logo_UPY.png"
        alt="Logo UPY"
        className="w-20 h-20 object-contain shrink-0"
      />
      <div className="flex-1 text-center pr-6">
        <div className="font-bold text-[15px] tracking-wide leading-tight">
          UNIVERSITAS PGRI YOGYAKARTA
        </div>
        <div className="font-bold text-[13px] leading-tight mt-0.5">
          FAKULTAS SAINS DAN TEKNOLOGI
        </div>
        <div className="font-bold text-[13px] leading-tight mt-0.5">
          PROGRAM STUDI SISTEM INFORMASI
        </div>
        <div className="text-[10.5px] text-slate-700 mt-1 leading-snug">
          Jl. PGRI I Sonosewu No. 117 Kotak Pos 1123 Yogyakarta 55182
          <br />
          Telp. (0274) 376808, 373198, 373038 • Fax. (0274) 376808
        </div>
      </div>
    </div>
  )
}

export default function PrintModal({ course, onClose }) {
  const [fontSize, setFontSize] = useState(11)       // pt
  const [lineHeight, setLineHeight] = useState(1.4)  // spasi baris
  const [marginMm, setMarginMm] = useState(16)       // margin kertas (mm)
  const [printMode, setPrintMode] = useState('all')  // 'all' | 'soal' | 'validasi'
  const [separatePages, setSeparatePages] = useState(true)

  if (!course) return null

  const obe = { ...DEFAULT_OBE_DATA, ...(course.obe_data || {}) }
  const valRmk = { ...DEFAULT_VALIDASI_RMK, ...(course.validasi_rmk || {}) }
  const valItems = (valRmk.items && valRmk.items.length === 6) ? valRmk.items : DEFAULT_VALIDASI_RMK.items
  const sifatList = Array.isArray(obe.sifat_ujian) ? obe.sifat_ujian : []

  const showSoal = printMode === 'all' || printMode === 'soal'
  const showValidasi = printMode === 'all' || printMode === 'validasi'

  return (
    <div className="print-root fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="print-container bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Toolbar Atas */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900">Pratinjau & Pengaturan Cetak Dokumen UAS (A4)</h3>
            <p className="text-xs text-slate-500">{course.kode_mk} — {course.nama_mk}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan PDF
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Panel Pengaturan Layout, Font, Spasi & Margin */}
        <div className="no-print px-6 py-3 bg-indigo-50/60 border-b border-indigo-100 flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-indigo-900">
            <SlidersHorizontal className="w-4 h-4" /> Pengaturan Cetak:
          </div>

          <label className="flex items-center gap-1.5">
            <span className="text-slate-600 font-medium">Dokumen:</span>
            <select
              value={printMode}
              onChange={(e) => setPrintMode(e.target.value)}
              className="px-2 py-1 bg-white border border-slate-300 rounded-md font-medium"
            >
              <option value="all">Lengkap (Soal + Validasi)</option>
              <option value="soal">Hanya Naskah Soal</option>
              <option value="validasi">Hanya Lembar Validasi</option>
            </select>
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-slate-600 font-medium">Font:</span>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="px-2 py-1 bg-white border border-slate-300 rounded-md font-medium"
            >
              <option value={9.5}>9.5 pt (Padat)</option>
              <option value={10}>10 pt</option>
              <option value={11}>11 pt (Standar)</option>
              <option value={12}>12 pt (Besar)</option>
            </select>
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-slate-600 font-medium">Spasi:</span>
            <select
              value={lineHeight}
              onChange={(e) => setLineHeight(Number(e.target.value))}
              className="px-2 py-1 bg-white border border-slate-300 rounded-md font-medium"
            >
              <option value={1.15}>1.15 (Rapat)</option>
              <option value={1.3}>1.30</option>
              <option value={1.4}>1.40 (Standar)</option>
              <option value={1.6}>1.60 (Lega)</option>
            </select>
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-slate-600 font-medium">Margin:</span>
            <select
              value={marginMm}
              onChange={(e) => setMarginMm(Number(e.target.value))}
              className="px-2 py-1 bg-white border border-slate-300 rounded-md font-medium"
            >
              <option value={12}>12 mm (Tipis)</option>
              <option value={16}>16 mm (Standar)</option>
              <option value={22}>22 mm (Lebar)</option>
            </select>
          </label>

          {printMode === 'all' && (
            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={separatePages}
                onChange={(e) => setSeparatePages(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span className="text-slate-700 font-medium">Lembar Validasi di Halaman Baru</span>
            </label>
          )}
        </div>

        {/* Area Dokumen Siap Cetak */}
        <div
          id="printable-area"
          className="overflow-y-auto text-slate-900 font-serif bg-white"
          style={{
            fontSize: `${fontSize}pt`,
            lineHeight: lineHeight,
            padding: `${marginMm}mm`
          }}
        >
          {/* BAGIAN 1: NASKAH SOAL OBE */}
          {showSoal && (
            <div>
              <KopSurat />

              <div className="text-center font-bold uppercase tracking-wide mb-4" style={{ fontSize: `${fontSize + 1}pt` }}>
                EVALUASI AKHIR SEMESTER ({obe.semester_ta || 'Gasal 2026/2027'})
              </div>

              <table className="w-full mb-4 border-collapse">
                <tbody>
                  <tr>
                    <td className="py-0.5 w-48 font-semibold align-top">Mata Kuliah / Kode / SKS</td>
                    <td className="py-0.5 align-top">: {course.nama_mk} ({course.kode_mk}) / {obe.sks || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 font-semibold align-top">Hari / Tanggal</td>
                    <td className="py-0.5 align-top">: {obe.hari_tanggal || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 font-semibold align-top">Jam / Waktu Evaluasi</td>
                    <td className="py-0.5 align-top">: {obe.waktu_evaluasi || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 font-semibold align-top">Kelas</td>
                    <td className="py-0.5 align-top">: {course.kelas}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 font-semibold align-top">Sifat Evaluasi</td>
                    <td className="py-0.5 align-top">: {sifatList.join(', ') || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 font-semibold align-top">Dosen Pengampu / Penguji</td>
                    <td className="py-0.5 align-top">: {course.dosen_pengampu}</td>
                  </tr>
                </tbody>
              </table>

              {obe.cpl && (
                <div className="avoid-break border border-slate-800 p-2.5 mb-3 bg-slate-50">
                  <span className="font-bold">Capaian Pembelajaran Lulusan (CPL): </span>
                  {obe.cpl}
                </div>
              )}

              {/* Pemetaan CPMK */}
              <table className="w-full border border-slate-800 border-collapse mb-4">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-800 px-2 py-1.5 text-left w-24">CPMK</th>
                    <th className="border border-slate-800 px-2 py-1.5 text-left">Deskripsi CPMK</th>
                    <th className="border border-slate-800 px-2 py-1.5 text-center w-20">Bobot</th>
                    <th className="border border-slate-800 px-2 py-1.5 text-center w-24">No. Soal</th>
                  </tr>
                </thead>
                <tbody>
                  {(obe.cpmk_list || []).map((c, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-800 px-2 py-1.5 font-semibold align-top">{c.kode}</td>
                      <td className="border border-slate-800 px-2 py-1.5 align-top">{c.deskripsi || '-'}</td>
                      <td className="border border-slate-800 px-2 py-1.5 text-center align-top">{c.bobot}</td>
                      <td className="border border-slate-800 px-2 py-1.5 text-center align-top">{c.nomor_soal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {obe.petunjuk && (
                <div className="avoid-break mb-4">
                  <div className="font-bold mb-1">Perintah atau Petunjuk Pengerjaan Soal:</div>
                  <div className="whitespace-pre-line pl-2">{obe.petunjuk}</div>
                </div>
              )}

              <div className="mb-5">
                <div className="font-bold mb-1.5 uppercase">Butir Soal Evaluasi Akhir Semester:</div>
                <div className="whitespace-pre-line border border-slate-400 rounded p-3.5 min-h-[80px]">
                  {obe.butir_soal || (course.soal_file_name ? `[Lihat lampiran file soal: ${course.soal_file_name}]` : 'Belum ada butir soal tertulis.')}
                </div>
              </div>

              {/* Rubrik Penilaian */}
              {(obe.rubrik && obe.rubrik.length > 0) && (
                <div className="mb-6">
                  <div className="font-bold mb-1.5 uppercase">Rubrik Penilaian Evaluasi Akhir Semester:</div>
                  <table className="w-full border border-slate-800 border-collapse">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-800 px-2 py-1.5 w-8 text-center">No</th>
                        <th className="border border-slate-800 px-2 py-1.5 text-left w-44">Aspek Penilaian</th>
                        <th className="border border-slate-800 px-2 py-1.5 text-left">Indikator Penilaian</th>
                        <th className="border border-slate-800 px-2 py-1.5 text-center w-16">Bobot</th>
                      </tr>
                    </thead>
                    <tbody>
                      {obe.rubrik.map((r, i) => (
                        <tr key={i}>
                          <td className="border border-slate-800 px-2 py-1 text-center align-top">{i + 1}</td>
                          <td className="border border-slate-800 px-2 py-1 font-semibold align-top">{r.aspek}</td>
                          <td className="border border-slate-800 px-2 py-1 align-top">{r.indikator}</td>
                          <td className="border border-slate-800 px-2 py-1 text-center align-top">{r.bobot}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* BAGIAN 2: LEMBAR VALIDASI SOAL EAS */}
          {showValidasi && (
            <div className={`${(showSoal && separatePages) ? 'page-break' : ''} ${showSoal ? 'mt-8 pt-6 border-t-2 border-dashed border-slate-300 print:border-none print:mt-0 print:pt-0' : ''}`}>
              <KopSurat />

              <div className="text-center font-bold uppercase tracking-wide mb-4" style={{ fontSize: `${fontSize + 1}pt` }}>
                LEMBAR VALIDASI SOAL EVALUASI AKHIR SEMESTER
              </div>

              <div className="font-bold mb-1.5">A. IDENTITAS MATA KULIAH</div>
              <table className="w-full border border-slate-800 border-collapse mb-4">
                <tbody>
                  <tr>
                    <td className="border border-slate-800 px-2 py-1 w-8 text-center">1.</td>
                    <td className="border border-slate-800 px-2 py-1 w-52 font-semibold">Fakultas</td>
                    <td className="border border-slate-800 px-2 py-1">Sains dan Teknologi</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 px-2 py-1 text-center">2.</td>
                    <td className="border border-slate-800 px-2 py-1 font-semibold">Program Studi</td>
                    <td className="border border-slate-800 px-2 py-1">Sistem Informasi</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 px-2 py-1 text-center">3.</td>
                    <td className="border border-slate-800 px-2 py-1 font-semibold">Mata Kuliah / Kode / Kelas</td>
                    <td className="border border-slate-800 px-2 py-1">{course.nama_mk} ({course.kode_mk}) / {course.kelas}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 px-2 py-1 text-center">4.</td>
                    <td className="border border-slate-800 px-2 py-1 font-semibold">Semester / Tahun Akademik</td>
                    <td className="border border-slate-800 px-2 py-1">{obe.semester_ta || 'Gasal 2026/2027'}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 px-2 py-1 text-center">5.</td>
                    <td className="border border-slate-800 px-2 py-1 font-semibold">Dosen Pengampu</td>
                    <td className="border border-slate-800 px-2 py-1">{course.dosen_pengampu}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 px-2 py-1 text-center">6.</td>
                    <td className="border border-slate-800 px-2 py-1 font-semibold">Validator (Ketua RMK)</td>
                    <td className="border border-slate-800 px-2 py-1">{course.ketua_rmk || KAPRODI_NAME}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 px-2 py-1 text-center">7.</td>
                    <td className="border border-slate-800 px-2 py-1 font-semibold">Sifat Ujian</td>
                    <td className="border border-slate-800 px-2 py-1">{sifatList.map((s) => `✓ ${s}`).join('   ') || '-'}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 px-2 py-1 text-center">8.</td>
                    <td className="border border-slate-800 px-2 py-1 font-semibold">Hal-hal yang perlu dicatat</td>
                    <td className="border border-slate-800 px-2 py-1">{obe.catatan_akademik || '-'}</td>
                  </tr>
                </tbody>
              </table>

              <div className="font-bold mb-1.5">B. ITEM VALIDASI</div>
              <table className="w-full border border-slate-800 border-collapse mb-5">
                <thead>
                  <tr className="bg-slate-100">
                    <th rowSpan={2} className="border border-slate-800 px-2 py-1.5 w-8 text-center">No</th>
                    <th rowSpan={2} className="border border-slate-800 px-2 py-1.5 text-left">Aspek Validasi</th>
                    <th colSpan={2} className="border border-slate-800 px-2 py-1 text-center">Valid</th>
                    <th rowSpan={2} className="border border-slate-800 px-2 py-1.5 text-left w-36">Keterangan</th>
                  </tr>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-800 px-2 py-1 w-10 text-center">Ya</th>
                    <th className="border border-slate-800 px-2 py-1 w-10 text-center">Tidak</th>
                  </tr>
                </thead>
                <tbody>
                  {VALIDATION_ITEMS.map((item, idx) => {
                    const ans = valItems[idx] || { valid: 'ya', keterangan: '' }
                    return (
                      <tr key={item.id}>
                        <td className="border border-slate-800 px-2 py-1.5 text-center align-top">{item.id}.</td>
                        <td className="border border-slate-800 px-2 py-1.5 align-top">{item.text}</td>
                        <td className="border border-slate-800 px-2 py-1.5 text-center font-bold align-top">
                          {ans.valid === 'ya' ? '✓' : ''}
                        </td>
                        <td className="border border-slate-800 px-2 py-1.5 text-center font-bold align-top">
                          {ans.valid === 'tidak' ? '✓' : ''}
                        </td>
                        <td className="border border-slate-800 px-2 py-1.5 align-top">{ans.keterangan || '-'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              {/* Blok Tanda Tangan */}
              <div className="avoid-break grid grid-cols-2 gap-6 mt-6">
                <div className="border border-slate-400 p-3.5 rounded">
                  <div>Tanggal Validasi RMK: <strong>{valRmk.tanggal || '-'}</strong></div>
                  <div className="mt-1">Koordinator Rumpun Mata Kuliah (RMK),</div>
                  <div className="h-14 flex items-center text-emerald-700 font-sans text-[11px] font-semibold">
                    {(course.status === 'disetujui_rmk' || course.status === 'disahkan_kaprodi')
                      ? '[Tervalidasi Digital melalui SI-VALUAS OBE]'
                      : '[Menunggu Validasi]'}
                  </div>
                  <div className="font-bold underline">{course.ketua_rmk || KAPRODI_NAME}</div>
                </div>

                <div className="border border-slate-400 p-3.5 rounded">
                  <div>Tanggal Pengesahan: <strong>{course.tanggal_pengesahan_kaprodi || '-'}</strong></div>
                  <div className="mt-1">Ketua Program Studi Sistem Informasi,</div>
                  <div className="h-14 flex items-center text-emerald-700 font-sans text-[11px] font-semibold">
                    {course.status === 'disahkan_kaprodi'
                      ? '[Disahkan Digital melalui SI-VALUAS OBE]'
                      : '[Menunggu Pengesahan Kaprodi]'}
                  </div>
                  <div className="font-bold underline">{KAPRODI_NAME}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

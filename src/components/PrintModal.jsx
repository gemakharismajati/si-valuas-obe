import React from 'react'
import { Printer, X } from 'lucide-react'
import { VALIDATION_ITEMS, KAPRODI_NAME, DEFAULT_OBE_DATA, DEFAULT_VALIDASI_RMK } from '../data/constants'

export default function PrintModal({ course, onClose }) {
  if (!course) return null
  const obe = { ...DEFAULT_OBE_DATA, ...(course.obe_data || {}) }
  const valRmk = { ...DEFAULT_VALIDASI_RMK, ...(course.validasi_rmk || {}) }
  const valItems = (valRmk.items && valRmk.items.length === 6) ? valRmk.items : DEFAULT_VALIDASI_RMK.items
  const sifatList = Array.isArray(obe.sifat_ujian) ? obe.sifat_ujian : []

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="no-print flex items-center justify-between px-6 py-4 border-b bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900">Pratinjau Cetak Dokumen UAS & Lembar Validasi OBE</h3>
            <p className="text-xs text-slate-500">{course.kode_mk} — {course.nama_mk}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm"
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

        {/* Printable Document */}
        <div id="printable-area" className="p-8 overflow-y-auto text-slate-900 text-[13px] leading-relaxed font-serif">
          {/* HALAMAN 1: NASKAH SOAL OBE */}
          <div className="border-b-4 border-double border-slate-900 pb-3 mb-4 text-center">
            <div className="font-bold text-base tracking-wide">UNIVERSITAS PGRI YOGYAKARTA</div>
            <div className="font-bold text-sm">FAKULTAS SAINS DAN TEKNOLOGI</div>
            <div className="font-bold text-sm">PROGRAM STUDI SISTEM INFORMASI</div>
            <div className="text-[11px] text-slate-700 mt-0.5">
              Jl. PGRI I Sonosewu No. 117 Kotak Pos 1123 Yogyakarta 55182 Telp. (0274) 376808, 373198, 373038
            </div>
          </div>

          <div className="text-center font-bold text-sm uppercase mb-4">
            EVALUASI AKHIR SEMESTER ({obe.semester_ta || 'Gasal 2026/2027'})
          </div>

          <table className="w-full text-xs mb-4 border-collapse">
            <tbody>
              <tr>
                <td className="py-1 w-44 font-semibold">Mata Kuliah / Kode / SKS</td>
                <td className="py-1">: {course.nama_mk} ({course.kode_mk}) / {obe.sks || '-'}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Hari / Tanggal</td>
                <td className="py-1">: {obe.hari_tanggal || '-'}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Jam / Waktu Evaluasi</td>
                <td className="py-1">: {obe.waktu_evaluasi || '-'}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Kelas</td>
                <td className="py-1">: {course.kelas}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Sifat Evaluasi</td>
                <td className="py-1">: {sifatList.join(', ') || '-'}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Dosen Pengampu / Penguji</td>
                <td className="py-1">: {course.dosen_pengampu}</td>
              </tr>
            </tbody>
          </table>

          {obe.cpl && (
            <div className="border border-slate-800 p-2.5 mb-3 text-xs bg-slate-50">
              <span className="font-bold">Capaian Pembelajaran Lulusan (CPL): </span>
              {obe.cpl}
            </div>
          )}

          {/* Pemetaan CPMK */}
          <table className="w-full border border-slate-800 border-collapse text-xs mb-4">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-800 px-2 py-1.5 text-left w-24">CPMK</th>
                <th className="border border-slate-800 px-2 py-1.5 text-left">Deskripsi CPMK</th>
                <th className="border border-slate-800 px-2 py-1.5 text-center w-20">Bobot</th>
                <th className="border border-slate-800 px-2 py-1.5 text-center w-24">Nomor Soal</th>
              </tr>
            </thead>
            <tbody>
              {(obe.cpmk_list || []).map((c, idx) => (
                <tr key={idx}>
                  <td className="border border-slate-800 px-2 py-1.5 font-semibold">{c.kode}</td>
                  <td className="border border-slate-800 px-2 py-1.5">{c.deskripsi || '-'}</td>
                  <td className="border border-slate-800 px-2 py-1.5 text-center">{c.bobot}</td>
                  <td className="border border-slate-800 px-2 py-1.5 text-center">{c.nomor_soal}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {obe.petunjuk && (
            <div className="mb-4">
              <div className="font-bold text-xs mb-1">Perintah atau Petunjuk Pengerjaan Soal:</div>
              <div className="whitespace-pre-line text-xs pl-2">{obe.petunjuk}</div>
            </div>
          )}

          <div className="mb-5">
            <div className="font-bold text-xs mb-1.5 uppercase">Butir Soal Evaluasi Akhir Semester:</div>
            <div className="whitespace-pre-line text-xs border border-slate-300 rounded p-3 min-h-[100px]">
              {obe.butir_soal || (course.soal_file_name ? `[Lihat lampiran file soal: ${course.soal_file_name}]` : 'Belum ada butir soal tertulis.')}
            </div>
          </div>

          {/* Rubrik Penilaian */}
          {(obe.rubrik && obe.rubrik.length > 0) && (
            <div className="mb-6">
              <div className="font-bold text-xs mb-1.5 uppercase">Rubrik Penilaian Evaluasi Akhir Semester:</div>
              <table className="w-full border border-slate-800 border-collapse text-xs">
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
                      <td className="border border-slate-800 px-2 py-1 text-center">{i + 1}</td>
                      <td className="border border-slate-800 px-2 py-1 font-semibold">{r.aspek}</td>
                      <td className="border border-slate-800 px-2 py-1">{r.indikator}</td>
                      <td className="border border-slate-800 px-2 py-1 text-center">{r.bobot}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* HALAMAN 2: LEMBAR VALIDASI SOAL EAS */}
          <div className="page-break pt-6 border-t-2 border-dashed border-slate-300 mt-8">
            <div className="border-b-4 border-double border-slate-900 pb-3 mb-4 text-center">
              <div className="font-bold text-base tracking-wide">UNIVERSITAS PGRI YOGYAKARTA</div>
              <div className="font-bold text-sm">FAKULTAS SAINS DAN TEKNOLOGI</div>
              <div className="font-bold text-sm">PROGRAM STUDI SISTEM INFORMASI</div>
              <div className="text-[11px] text-slate-700 mt-0.5">
                Jl. PGRI I Sonosewu No. 117 Kotak Pos 1123 Yogyakarta 55182 Telp. (0274) 376808, 373198, 373038
              </div>
            </div>

            <div className="text-center font-bold text-sm uppercase mb-4">
              LEMBAR VALIDASI SOAL EVALUASI AKHIR SEMESTER
            </div>

            <div className="font-bold text-xs mb-1.5">A. IDENTITAS MATA KULIAH</div>
            <table className="w-full border border-slate-800 border-collapse text-xs mb-4">
              <tbody>
                <tr>
                  <td className="border border-slate-800 px-2 py-1 w-8 text-center">1.</td>
                  <td className="border border-slate-800 px-2 py-1 w-48 font-semibold">Fakultas</td>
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

            <div className="font-bold text-xs mb-1.5">B. ITEM VALIDASI</div>
            <table className="w-full border border-slate-800 border-collapse text-xs mb-5">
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
                      <td className="border border-slate-800 px-2 py-1.5 text-center">{item.id}.</td>
                      <td className="border border-slate-800 px-2 py-1.5">{item.text}</td>
                      <td className="border border-slate-800 px-2 py-1.5 text-center font-bold">
                        {ans.valid === 'ya' ? '✓' : ''}
                      </td>
                      <td className="border border-slate-800 px-2 py-1.5 text-center font-bold">
                        {ans.valid === 'tidak' ? '✓' : ''}
                      </td>
                      <td className="border border-slate-800 px-2 py-1.5">{ans.keterangan || '-'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            <div className="grid grid-cols-2 gap-6 text-xs mt-6">
              <div className="border border-slate-300 p-3 rounded">
                <div>Tanggal Validasi RMK: <strong>{valRmk.tanggal || '-'}</strong></div>
                <div className="mt-1">Koordinator Rumpun Mata Kuliah (RMK),</div>
                <div className="h-14 flex items-center text-emerald-700 font-sans text-[11px] font-semibold">
                  {(course.status === 'disetujui_rmk' || course.status === 'disahkan_kaprodi')
                    ? '[Tervalidasi Digital melalui SI-VALUAS OBE]'
                    : '[Menunggu Validasi]'}
                </div>
                <div className="font-bold underline">{course.ketua_rmk || KAPRODI_NAME}</div>
              </div>

              <div className="border border-slate-300 p-3 rounded">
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
        </div>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import {
  X, Upload, FileText, CheckCircle2, AlertTriangle,
  Plus, Trash2, ExternalLink, ShieldCheck, Save, Loader2
} from 'lucide-react'
import {
  VALIDATION_ITEMS, SIFAT_UJIAN_OPTIONS,
  DEFAULT_OBE_DATA, DEFAULT_VALIDASI_RMK, KAPRODI_NAME
} from '../data/constants'
import { uploadFileToStorage } from '../lib/supabase'
import RichSoalEditor from './RichSoalEditor'

export default function CourseModal({
  course,
  mode, // 'upload' | 'validate_rmk' | 'validate_kaprodi' | 'view'
  currentUser,
  onClose,
  onSave
}) {
  const [obe, setObe] = useState({
    ...DEFAULT_OBE_DATA,
    ...(course.obe_data || {}),
    cpmk_list: (course.obe_data?.cpmk_list?.length ? course.obe_data.cpmk_list : DEFAULT_OBE_DATA.cpmk_list),
    rubrik: (course.obe_data?.rubrik?.length ? course.obe_data.rubrik : DEFAULT_OBE_DATA.rubrik),
    sifat_ujian: (course.obe_data?.sifat_ujian?.length ? course.obe_data.sifat_ujian : DEFAULT_OBE_DATA.sifat_ujian)
  })

  const [rpsFileUrl, setRpsFileUrl] = useState(course.rps_file_url || '')
  const [rpsFileName, setRpsFileName] = useState(course.rps_file_name || '')
  const [soalFileUrl, setSoalFileUrl] = useState(course.soal_file_url || '')
  const [soalFileName, setSoalFileName] = useState(course.soal_file_name || '')
  const [uploadingField, setUploadingField] = useState(null)

  const [valRmk, setValRmk] = useState({
    ...DEFAULT_VALIDASI_RMK,
    ...(course.validasi_rmk || {}),
    items: (course.validasi_rmk?.items?.length === 6 ? course.validasi_rmk.items : DEFAULT_VALIDASI_RMK.items)
  })
  const [catatanKaprodi, setCatatanKaprodi] = useState(course.catatan_kaprodi || '')
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleFileUpload = async (e, type) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingField(type)
    setErrorMsg('')
    try {
      const res = await uploadFileToStorage(file, type, course.kode_mk)
      if (type === 'rps') {
        setRpsFileUrl(res.url)
        setRpsFileName(res.name)
      } else {
        setSoalFileUrl(res.url)
        setSoalFileName(res.name)
      }
    } catch (err) {
      setErrorMsg(`Gagal mengunggah file ${type.toUpperCase()}: ${err.message}`)
    } finally {
      setUploadingField(null)
    }
  }

  const toggleSifat = (opt) => {
    setObe((prev) => {
      const exists = prev.sifat_ujian.includes(opt)
      return {
        ...prev,
        sifat_ujian: exists
          ? prev.sifat_ujian.filter((x) => x !== opt)
          : [...prev.sifat_ujian, opt]
      }
    })
  }

  const handleSubmitUpload = async () => {
    setSaving(true)
    setErrorMsg('')
    try {
      // Jika MK tidak punya ketua RMK, langsung ke status disetujui_rmk agar masuk antrian Kaprodi
      const nextStatus = course.ketua_rmk ? 'menunggu_rmk' : 'disetujui_rmk'
      await onSave(course.id, {
        status: nextStatus,
        rps_file_url: rpsFileUrl || null,
        rps_file_name: rpsFileName || null,
        soal_file_url: soalFileUrl || null,
        soal_file_name: soalFileName || null,
        obe_data: obe,
        updated_at: new Date().toISOString()
      })
      onClose()
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleSubmitRmk = async (decision) => {
    setSaving(true)
    setErrorMsg('')
    try {
      const today = new Date().toLocaleDateString('id-ID', {
        day: '2-digit', month: 'long', year: 'numeric'
      })
      const nextStatus = decision === 'approve' ? 'disetujui_rmk' : 'revisi'
      await onSave(course.id, {
        status: nextStatus,
        validasi_rmk: {
          ...valRmk,
          tanggal: today,
          validator: currentUser
        },
        updated_at: new Date().toISOString()
      })
      onClose()
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleSubmitKaprodi = async (decision) => {
    setSaving(true)
    setErrorMsg('')
    try {
      const today = new Date().toLocaleDateString('id-ID', {
        day: '2-digit', month: 'long', year: 'numeric'
      })
      const nextStatus = decision === 'approve' ? 'disahkan_kaprodi' : 'revisi'
      await onSave(course.id, {
        status: nextStatus,
        catatan_kaprodi: catatanKaprodi,
        tanggal_pengesahan_kaprodi: decision === 'approve' ? today : '',
        updated_at: new Date().toISOString()
      })
      onClose()
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSaving(false)
    }
  }

  const isReadOnlyUpload = mode !== 'upload'

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-indigo-100 text-indigo-700 rounded">
                {course.kode_mk}
              </span>
              <span className="text-xs text-slate-500">Kelas {course.kelas}</span>
            </div>
            <h3 className="font-bold text-lg text-slate-900 mt-0.5">{course.nama_mk}</h3>
            <p className="text-xs text-slate-500">
              Pengampu: <strong>{course.dosen_pengampu}</strong> • Ketua RMK: <strong>{course.ketua_rmk || 'Langsung Kaprodi'}</strong>
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Catatan Revisi Jika Ada */}
          {course.status === 'revisi' && (course.validasi_rmk?.catatan || course.catatan_kaprodi) && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl">
              <div className="font-semibold text-rose-800 text-sm mb-1 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Catatan Revisi Validator:
              </div>
              {course.validasi_rmk?.catatan && (
                <p className="text-sm text-rose-700"><strong>Ketua RMK:</strong> {course.validasi_rmk.catatan}</p>
              )}
              {course.catatan_kaprodi && (
                <p className="text-sm text-rose-700 mt-1"><strong>Kaprodi:</strong> {course.catatan_kaprodi}</p>
              )}
            </div>
          )}

          {/* SECTION 1: LAMPIRAN FILE RPS & SOAL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/70">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">1. Dokumen RPS (PDF)</span>
                {rpsFileUrl && (
                  <a
                    href={rpsFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Buka File <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <p className="text-xs text-slate-600 mb-3 truncate">
                {rpsFileName ? `📄 ${rpsFileName}` : 'Belum ada file RPS diunggah'}
              </p>
              {!isReadOnlyUpload && (
                <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 hover:border-indigo-500 rounded-lg text-xs font-medium cursor-pointer shadow-sm">
                  {uploadingField === 'rps' ? <Loader2 className="w-4 h-4 animate-spin text-indigo-600" /> : <Upload className="w-4 h-4 text-indigo-600" />}
                  {uploadingField === 'rps' ? 'Mengunggah...' : 'Upload PDF RPS'}
                  <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleFileUpload(e, 'rps')} />
                </label>
              )}
            </div>

            <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/70">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">2. File Soal UAS (PDF/DOCX)</span>
                {soalFileUrl && (
                  <a
                    href={soalFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Buka File <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <p className="text-xs text-slate-600 mb-3 truncate">
                {soalFileName ? `📝 ${soalFileName}` : 'Opsional jika soal ditulis langsung di form OBE di bawah'}
              </p>
              {!isReadOnlyUpload && (
                <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 hover:border-indigo-500 rounded-lg text-xs font-medium cursor-pointer shadow-sm">
                  {uploadingField === 'soal' ? <Loader2 className="w-4 h-4 animate-spin text-indigo-600" /> : <Upload className="w-4 h-4 text-indigo-600" />}
                  {uploadingField === 'soal' ? 'Mengunggah...' : 'Upload File Soal'}
                  <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => handleFileUpload(e, 'soal')} />
                </label>
              )}
            </div>
          </div>

          {/* SECTION 2: FORM SOAL OBE */}
          <div className="space-y-4 border border-slate-200 rounded-xl p-5">
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              Detail & Pemetaan OBE Soal Evaluasi Akhir Semester
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Semester / TA</label>
                <input
                  disabled={isReadOnlyUpload}
                  value={obe.semester_ta}
                  onChange={(e) => setObe({ ...obe, semester_ta: e.target.value })}
                  className="w-full px-3 py-2 text-sm border rounded-lg disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Hari / Tanggal Ujian</label>
                <input
                  disabled={isReadOnlyUpload}
                  placeholder="Contoh: Rabu, 13 Januari 2027"
                  value={obe.hari_tanggal}
                  onChange={(e) => setObe({ ...obe, hari_tanggal: e.target.value })}
                  className="w-full px-3 py-2 text-sm border rounded-lg disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Waktu / SKS</label>
                <input
                  disabled={isReadOnlyUpload}
                  placeholder="13.15 - 14.45 WIB"
                  value={obe.waktu_evaluasi}
                  onChange={(e) => setObe({ ...obe, waktu_evaluasi: e.target.value })}
                  className="w-full px-3 py-2 text-sm border rounded-lg disabled:bg-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Sifat Ujian</label>
              <div className="flex flex-wrap gap-2">
                {SIFAT_UJIAN_OPTIONS.map((opt) => {
                  const active = obe.sifat_ujian.includes(opt)
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isReadOnlyUpload}
                      onClick={() => toggleSifat(opt)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {active ? '✓ ' : ''}{opt}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">CPL yang Dibebankan (Sesuai RPS)</label>
              <textarea
                disabled={isReadOnlyUpload}
                rows={2}
                placeholder="Contoh: CPL-7: Mampu menganalisis perkembangan teknologi informasi..."
                value={obe.cpl}
                onChange={(e) => setObe({ ...obe, cpl: e.target.value })}
                className="w-full px-3 py-2 text-sm border rounded-lg disabled:bg-slate-100"
              />
            </div>

            {/* Tabel Pemetaan CPMK */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-600">Pemetaan CPMK terhadap Butir Soal</label>
                {!isReadOnlyUpload && (
                  <button
                    type="button"
                    onClick={() => setObe({
                      ...obe,
                      cpmk_list: [...obe.cpmk_list, { kode: `CPMK-${obe.cpmk_list.length + 1}`, deskripsi: '', bobot: '', nomor_soal: '' }]
                    })}
                    className="inline-flex items-center gap-1 text-xs text-indigo-600 font-semibold hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah CPMK
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {obe.cpmk_list.map((c, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-start">
                    <input
                      disabled={isReadOnlyUpload}
                      value={c.kode}
                      placeholder="CPMK-1"
                      onChange={(e) => {
                        const next = [...obe.cpmk_list]
                        next[idx] = { ...next[idx], kode: e.target.value }
                        setObe({ ...obe, cpmk_list: next })
                      }}
                      className="col-span-2 px-2 py-1.5 text-xs border rounded-lg disabled:bg-slate-100"
                    />
                    <input
                      disabled={isReadOnlyUpload}
                      value={c.deskripsi}
                      placeholder="Deskripsi CPMK sesuai RPS..."
                      onChange={(e) => {
                        const next = [...obe.cpmk_list]
                        next[idx] = { ...next[idx], deskripsi: e.target.value }
                        setObe({ ...obe, cpmk_list: next })
                      }}
                      className="col-span-6 px-2 py-1.5 text-xs border rounded-lg disabled:bg-slate-100"
                    />
                    <input
                      disabled={isReadOnlyUpload}
                      value={c.bobot}
                      placeholder="Bobot"
                      onChange={(e) => {
                        const next = [...obe.cpmk_list]
                        next[idx] = { ...next[idx], bobot: e.target.value }
                        setObe({ ...obe, cpmk_list: next })
                      }}
                      className="col-span-2 px-2 py-1.5 text-xs border rounded-lg disabled:bg-slate-100"
                    />
                    <div className="col-span-2 flex gap-1">
                      <input
                        disabled={isReadOnlyUpload}
                        value={c.nomor_soal}
                        placeholder="No. Soal"
                        onChange={(e) => {
                          const next = [...obe.cpmk_list]
                          next[idx] = { ...next[idx], nomor_soal: e.target.value }
                          setObe({ ...obe, cpmk_list: next })
                        }}
                        className="w-full px-2 py-1.5 text-xs border rounded-lg disabled:bg-slate-100"
                      />
                      {!isReadOnlyUpload && obe.cpmk_list.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setObe({ ...obe, cpmk_list: obe.cpmk_list.filter((_, i) => i !== idx) })}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Petunjuk Pengerjaan Soal</label>
              <textarea
                disabled={isReadOnlyUpload}
                rows={3}
                value={obe.petunjuk}
                onChange={(e) => setObe({ ...obe, petunjuk: e.target.value })}
                className="w-full px-3 py-2 text-sm border rounded-lg disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Butir Soal UAS (Mendukung Tabel, Gambar & Grafik)</label>
              <RichSoalEditor
                disabled={isReadOnlyUpload}
                kodeMk={course.kode_mk}
                value={obe.butir_soal}
                onChange={(html) => setObe({ ...obe, butir_soal: html })}
              />
          </div>
            <div>
  <label className="block text-xs font-semibold text-slate-600 mb-1">
    Rubrik Penilaian UAS (Input Manual — Tabel, Kriteria &amp; Bobot)
  </label>
  <RichSoalEditor
    disabled={isReadOnlyUpload}
    kodeMk={course.kode_mk}
    value={obe.rubrik_html || ''}
    onChange={(html) => setObe({ ...obe, rubrik_html: html })}
  />
</div>
          </div>

          {/* SECTION 3: PANEL VALIDASI KETUA RMK */}
          {(mode === 'validate_rmk' || mode === 'validate_kaprodi' || course.validasi_rmk?.tanggal) && (
            <div className="border-2 border-indigo-200 bg-indigo-50/30 rounded-xl p-5 space-y-4">
              <h4 className="font-bold text-indigo-900 text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                Instrumen Validasi Soal EAS (Ketua Rumpun Matakuliah — 6 Item OBE)
              </h4>

              <div className="space-y-3">
                {VALIDATION_ITEMS.map((item, idx) => {
                  const ans = valRmk.items[idx] || { id: item.id, valid: 'ya', keterangan: '' }
                  const isDisabled = mode !== 'validate_rmk'
                  return (
                    <div key={item.id} className="bg-white p-3 rounded-lg border border-slate-200 space-y-2">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-xs text-slate-700 leading-relaxed">
                          <span className="font-bold">{item.id}.</span> {item.text}
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isDisabled}
                            onClick={() => {
                              const next = [...valRmk.items]
                              next[idx] = { ...ans, valid: 'ya' }
                              setValRmk({ ...valRmk, items: next })
                            }}
                            className={`px-3 py-1 rounded text-xs font-semibold border ${
                              ans.valid === 'ya'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white text-slate-500 border-slate-300'
                            }`}
                          >
                            Ya
                          </button>
                          <button
                            type="button"
                            disabled={isDisabled}
                            onClick={() => {
                              const next = [...valRmk.items]
                              next[idx] = { ...ans, valid: 'tidak' }
                              setValRmk({ ...valRmk, items: next })
                            }}
                            className={`px-3 py-1 rounded text-xs font-semibold border ${
                              ans.valid === 'tidak'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white text-slate-500 border-slate-300'
                            }`}
                          >
                            Tidak
                          </button>
                        </div>
                      </div>
                      <input
                        disabled={isDisabled}
                        placeholder="Keterangan / catatan khusus item ini (opsional)..."
                        value={ans.keterangan}
                        onChange={(e) => {
                          const next = [...valRmk.items]
                          next[idx] = { ...ans, keterangan: e.target.value }
                          setValRmk({ ...valRmk, items: next })
                        }}
                        className="w-full px-2.5 py-1.5 text-xs border rounded bg-slate-50 disabled:text-slate-500"
                      />
                    </div>
                  )
                })}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Umum / Arahan Revisi dari Ketua RMK
                </label>
                <textarea
                  disabled={mode !== 'validate_rmk'}
                  rows={2}
                  placeholder="Tuliskan catatan perbaikan jika ada bagian soal yang perlu direvisi..."
                  value={valRmk.catatan}
                  onChange={(e) => setValRmk({ ...valRmk, catatan: e.target.value })}
                  className="w-full px-3 py-2 text-sm border rounded-lg bg-white disabled:bg-slate-100"
                />
              </div>
            </div>
          )}

          {/* SECTION 4: PANEL VALIDASI AKHIR KAPRODI */}
          {mode === 'validate_kaprodi' && (
            <div className="border-2 border-emerald-200 bg-emerald-50/40 rounded-xl p-5 space-y-3">
              <h4 className="font-bold text-emerald-900 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Validasi Akhir Ketua Program Studi ({KAPRODI_NAME})
              </h4>
              <textarea
                rows={2}
                placeholder="Catatan pengesahan atau revisi dari Kaprodi (opsional)..."
                value={catatanKaprodi}
                onChange={(e) => setCatatanKaprodi(e.target.value)}
                className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t bg-slate-50 flex flex-wrap items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg"
          >
            Tutup
          </button>

          {mode === 'upload' && (
            <button
              disabled={saving || uploadingField !== null}
              onClick={handleSubmitUpload}
              className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg shadow-sm"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Simpan & Ajukan Validasi
            </button>
          )}

          {mode === 'validate_rmk' && (
            <>
              <button
                disabled={saving}
                onClick={() => handleSubmitRmk('revisi')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-lg"
              >
                <AlertTriangle className="w-4 h-4" />
                Minta Revisi
              </button>
              <button
                disabled={saving}
                onClick={() => handleSubmitRmk('approve')}
                className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg"
              >
                <CheckCircle2 className="w-4 h-4" />
                Setujui (Teruskan ke Kaprodi)
              </button>
            </>
          )}

          {mode === 'validate_kaprodi' && (
            <>
              <button
                disabled={saving}
                onClick={() => handleSubmitKaprodi('revisi')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-lg"
              >
                <AlertTriangle className="w-4 h-4" />
                Kembalikan untuk Revisi
              </button>
              <button
                disabled={saving}
                onClick={() => handleSubmitKaprodi('approve')}
                className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg"
              >
                <CheckCircle2 className="w-4 h-4" />
                Sahkan Soal UAS (Siap Cetak)
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

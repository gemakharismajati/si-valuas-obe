import React, { useState } from 'react'
import { Printer, X, SlidersHorizontal, AlertCircle } from 'lucide-react'
import { VALIDATION_ITEMS, KAPRODI_NAME, DEFAULT_OBE_DATA, DEFAULT_VALIDASI_RMK } from '../data/constants'

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br/>')
}

function buildQrUrl(text) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=${encodeURIComponent(text)}`
}

function KopSuratPreview({ onLogoError, logoError }) {
  return (
    <div className="flex items-center gap-4 border-b-[3px] border-double border-slate-900 pb-3 mb-4">
      {!logoError ? (
        <img
          src="/Logo_UPY.png"
          alt="Logo UPY"
          onError={onLogoError}
          className="w-20 h-20 object-contain shrink-0"
        />
      ) : (
        <div className="w-20 h-20 border border-dashed border-rose-400 bg-rose-50 text-rose-600 text-[10px] flex items-center justify-center text-center p-1 shrink-0 rounded">
          Logo_UPY.png belum terbaca
        </div>
      )}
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
  const [marginMm, setMarginMm] = useState(18)       // margin kertas A4 (mm)
  const [printMode, setPrintMode] = useState('all')  // 'all' | 'soal' | 'rubrik' | 'validasi'
  const [logoError, setLogoError] = useState(false)

  if (!course) return null

  const obe = { ...DEFAULT_OBE_DATA, ...(course.obe_data || {}) }
  const valRmk = { ...DEFAULT_VALIDASI_RMK, ...(course.validasi_rmk || {}) }
  const valItems = (valRmk.items && valRmk.items.length === 6) ? valRmk.items : DEFAULT_VALIDASI_RMK.items
  const sifatList = Array.isArray(obe.sifat_ujian) ? obe.sifat_ujian : []

  const hasRubrikHtml = obe.rubrik_html && obe.rubrik_html.replace(/<[^>]*>/g, '').trim() !== ''
  const hasLegacyRubrik = !hasRubrikHtml && Array.isArray(obe.rubrik) && obe.rubrik.length > 0
  const hasAnyRubrik = hasRubrikHtml || hasLegacyRubrik

  const showSoal = printMode === 'all' || printMode === 'soal'
  const showRubrik = printMode === 'rubrik' || (printMode === 'all' && hasAnyRubrik)
  const showValidasi = printMode === 'all' || printMode === 'validasi'

  const isRmkValid = course.status === 'disetujui_rmk' || course.status === 'disahkan_kaprodi'
  const isKaprodiValid = course.status === 'disahkan_kaprodi'

  const rmkSignerName = course.ketua_rmk || KAPRODI_NAME
  const rmkQrUrl = buildQrUrl(
    `TERVALIDASI DIGITAL | SI-VALUAS OBE Prodi SI UPY | MK: ${course.kode_mk} - ${course.nama_mk} (${course.kelas}) | Koordinator RMK: ${rmkSignerName} | Tgl: ${valRmk.tanggal || '-'}`
  )
  const kaprodiQrUrl = buildQrUrl(
    `DISAHKAN DIGITAL | SI-VALUAS OBE Prodi SI UPY | MK: ${course.kode_mk} - ${course.nama_mk} (${course.kelas}) | Kaprodi SI: ${KAPRODI_NAME} | Tgl: ${course.tanggal_pengesahan_kaprodi || '-'}`
  )

  const handlePrint = () => {
    const logoUrl = `${window.location.origin}/Logo_UPY.png`

    const kopHtml = `
      <div class="kop-surat">
        <img src="${logoUrl}" alt="Logo UPY" class="kop-logo" />
        <div class="kop-text">
          <div class="kop-univ">UNIVERSITAS PGRI YOGYAKARTA</div>
          <div class="kop-fak">FAKULTAS SAINS DAN TEKNOLOGI</div>
          <div class="kop-prodi">PROGRAM STUDI SISTEM INFORMASI</div>
          <div class="kop-alamat">
            Jl. PGRI I Sonosewu No. 117 Kotak Pos 1123 Yogyakarta 55182<br/>
            Telp. (0274) 376808, 373198, 373038 &bull; Fax. (0274) 376808
          </div>
        </div>
      </div>
    `

    const cpmkRows = (obe.cpmk_list || []).map((c) => `
      <tr>
        <td class="bold">${escapeHtml(c.kode)}</td>
        <td>${escapeHtml(c.deskripsi || '-')}</td>
        <td class="center">${escapeHtml(c.bobot)}</td>
        <td class="center">${escapeHtml(c.nomor_soal)}</td>
      </tr>
    `).join('')

    const soalContentHtml = obe.butir_soal
      ? (/<\/?[a-z][\s\S]*>/i.test(obe.butir_soal) ? obe.butir_soal : escapeHtml(obe.butir_soal))
      : (course.soal_file_name
          ? `[Lihat lampiran file soal: ${escapeHtml(course.soal_file_name)}]`
          : 'Belum ada butir soal tertulis.')

    // BAGIAN 1: LEMBAR SOAL UAS
    const soalHtml = showSoal ? `
      <section class="doc-section">
        ${kopHtml}
        <div class="doc-title">EVALUASI AKHIR SEMESTER (${escapeHtml(obe.semester_ta || 'Gasal 2026/2027')})</div>

        <table class="info-table">
          <tr><td class="info-label">Mata Kuliah / Kode / SKS</td><td>: ${escapeHtml(course.nama_mk)} (${escapeHtml(course.kode_mk)}) / ${escapeHtml(obe.sks || '-')}</td></tr>
          <tr><td class="info-label">Hari / Tanggal</td><td>: ${escapeHtml(obe.hari_tanggal || '-')}</td></tr>
          <tr><td class="info-label">Jam / Waktu Evaluasi</td><td>: ${escapeHtml(obe.waktu_evaluasi || '-')}</td></tr>
          <tr><td class="info-label">Kelas</td><td>: ${escapeHtml(course.kelas)}</td></tr>
          <tr><td class="info-label">Sifat Evaluasi</td><td>: ${escapeHtml(sifatList.join(', ') || '-')}</td></tr>
          <tr><td class="info-label">Dosen Pengampu / Penguji</td><td>: ${escapeHtml(course.dosen_pengampu)}</td></tr>
        </table>

        ${obe.cpl ? `
          <div class="cpl-box">
            <strong>Capaian Pembelajaran Lulusan (CPL):</strong> ${escapeHtml(obe.cpl)}
          </div>
        ` : ''}

        <table class="grid-table">
          <thead>
            <tr>
              <th style="width:85px;">CPMK</th>
              <th>Deskripsi CPMK</th>
              <th style="width:65px;" class="center">Bobot</th>
              <th style="width:85px;" class="center">No. Soal</th>
            </tr>
          </thead>
          <tbody>${cpmkRows}</tbody>
        </table>

        ${obe.petunjuk ? `
          <div class="section-block avoid-break">
            <div class="section-title">Perintah atau Petunjuk Pengerjaan Soal:</div>
            <div class="petunjuk-text">${escapeHtml(obe.petunjuk)}</div>
          </div>
        ` : ''}

        <div class="section-block">
          <div class="section-title">BUTIR SOAL EVALUASI AKHIR SEMESTER:</div>
          <div class="soal-box">${soalContentHtml}</div>
        </div>
      </section>
    ` : ''

    // BAGIAN 2: LEMBAR RUBRIK PENILAIAN (TERPISAH DI HALAMAN SENDIRI)
    const rubrikBodyHtml = hasRubrikHtml
      ? `<div class="soal-box">${obe.rubrik_html}</div>`
      : hasLegacyRubrik
        ? `
          <table class="grid-table">
            <thead>
              <tr>
                <th style="width:32px;" class="center">No</th>
                <th style="width:170px;">Aspek Penilaian</th>
                <th>Indikator Penilaian</th>
                <th style="width:65px;" class="center">Bobot</th>
              </tr>
            </thead>
            <tbody>
              ${obe.rubrik.map((r, i) => `
                <tr>
                  <td class="center">${i + 1}</td>
                  <td class="bold">${escapeHtml(r.aspek)}</td>
                  <td>${escapeHtml(r.indikator)}</td>
                  <td class="center">${escapeHtml(r.bobot)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `
        : `<div class="soal-box"><em>Belum ada rubrik penilaian tertulis.</em></div>`

    const rubrikHtml = showRubrik ? `
      <section class="doc-section ${showSoal ? 'new-page' : ''}">
        ${kopHtml}
        <div class="doc-title">RUBRIK PENILAIAN EVALUASI AKHIR SEMESTER (${escapeHtml(obe.semester_ta || 'Gasal 2026/2027')})</div>

        <table class="info-table">
          <tr><td class="info-label">Mata Kuliah / Kode / SKS</td><td>: ${escapeHtml(course.nama_mk)} (${escapeHtml(course.kode_mk)}) / ${escapeHtml(obe.sks || '-')}</td></tr>
          <tr><td class="info-label">Kelas</td><td>: ${escapeHtml(course.kelas)}</td></tr>
          <tr><td class="info-label">Dosen Pengampu / Penguji</td><td>: ${escapeHtml(course.dosen_pengampu)}</td></tr>
        </table>

        <div class="section-block" style="margin-top: 10px;">
          ${rubrikBodyHtml}
        </div>
      </section>
    ` : ''

    // BAGIAN 3: LEMBAR VALIDASI SOAL UAS (TERPISAH DI HALAMAN SENDIRI + QR CODE TTE)
    const validasiRows = VALIDATION_ITEMS.map((item, idx) => {
      const ans = valItems[idx] || { valid: 'ya', keterangan: '' }
      return `
        <tr>
          <td class="center">${item.id}.</td>
          <td>${escapeHtml(item.text)}</td>
          <td class="center bold">${ans.valid === 'ya' ? '✓' : ''}</td>
          <td class="center bold">${ans.valid === 'tidak' ? '✓' : ''}</td>
          <td>${escapeHtml(ans.keterangan || '-')}</td>
        </tr>
      `
    }).join('')

    const validasiHtml = showValidasi ? `
      <section class="doc-section ${(showSoal || showRubrik) ? 'new-page' : ''}">
        ${kopHtml}
        <div class="doc-title">LEMBAR VALIDASI SOAL EVALUASI AKHIR SEMESTER</div>

        <div class="section-title">A. IDENTITAS MATA KULIAH</div>
        <table class="grid-table">
          <tbody>
            <tr><td class="center" style="width:32px;">1.</td><td class="bold" style="width:190px;">Fakultas</td><td>Sains dan Teknologi</td></tr>
            <tr><td class="center">2.</td><td class="bold">Program Studi</td><td>Sistem Informasi</td></tr>
            <tr><td class="center">3.</td><td class="bold">Mata Kuliah / Kode / Kelas</td><td>${escapeHtml(course.nama_mk)} (${escapeHtml(course.kode_mk)}) / ${escapeHtml(course.kelas)}</td></tr>
            <tr><td class="center">4.</td><td class="bold">Semester / Tahun Akademik</td><td>${escapeHtml(obe.semester_ta || 'Gasal 2026/2027')}</td></tr>
            <tr><td class="center">5.</td><td class="bold">Dosen Pengampu</td><td>${escapeHtml(course.dosen_pengampu)}</td></tr>
            <tr><td class="center">6.</td><td class="bold">Validator (Ketua RMK)</td><td>${escapeHtml(rmkSignerName)}</td></tr>
            <tr><td class="center">7.</td><td class="bold">Sifat Ujian</td><td>${escapeHtml(sifatList.map((s) => `✓ ${s}`).join('   ') || '-')}</td></tr>
            <tr><td class="center">8.</td><td class="bold">Hal-hal yang perlu dicatat</td><td>${escapeHtml(obe.catatan_akademik || '-')}</td></tr>
          </tbody>
        </table>

        <div class="section-title" style="margin-top:14px;">B. ITEM VALIDASI</div>
        <table class="grid-table">
          <thead>
            <tr>
              <th rowspan="2" style="width:32px;" class="center">No</th>
              <th rowspan="2">Aspek Validasi</th>
              <th colspan="2" class="center">Valid</th>
              <th rowspan="2" style="width:130px;">Keterangan</th>
            </tr>
            <tr>
              <th style="width:36px;" class="center">Ya</th>
              <th style="width:42px;" class="center">Tidak</th>
            </tr>
          </thead>
          <tbody>${validasiRows}</tbody>
        </table>

        <div class="ttd-grid avoid-break">
          <div class="ttd-box">
            <div>Tanggal Validasi RMK: <strong>${escapeHtml(valRmk.tanggal || '-')}</strong></div>
            <div style="margin-top:4px;">Koordinator Rumpun Mata Kuliah (RMK),</div>
            <div class="ttd-qr-wrap">
              ${isRmkValid
                ? `<img src="${rmkQrUrl}" alt="QR Validasi RMK" class="ttd-qr" />
                   <div class="ttd-qr-meta">
                     <div class="ttd-qr-badge">TERVALIDASI DIGITAL</div>
                     <div>SI-VALUAS OBE • Prodi SI UPY</div>
                   </div>`
                : `<div class="ttd-pending">[Menunggu Validasi RMK]</div>`}
            </div>
            <div class="ttd-name">${escapeHtml(rmkSignerName)}</div>
          </div>

          <div class="ttd-box">
            <div>Tanggal Pengesahan: <strong>${escapeHtml(course.tanggal_pengesahan_kaprodi || '-')}</strong></div>
            <div style="margin-top:4px;">Ketua Program Studi Sistem Informasi,</div>
            <div class="ttd-qr-wrap">
              ${isKaprodiValid
                ? `<img src="${kaprodiQrUrl}" alt="QR Pengesahan Kaprodi" class="ttd-qr" />
                   <div class="ttd-qr-meta">
                     <div class="ttd-qr-badge">DISAHKAN DIGITAL</div>
                     <div>SI-VALUAS OBE • Prodi SI UPY</div>
                   </div>`
                : `<div class="ttd-pending">[Menunggu Pengesahan Kaprodi]</div>`}
            </div>
            <div class="ttd-name">${escapeHtml(KAPRODI_NAME)}</div>
          </div>
        </div>
      </section>
    ` : ''

    const fullHtml = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(course.kode_mk)} - ${escapeHtml(course.nama_mk)}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: ${marginMm}mm;
          }
          * {
            box-sizing: border-box;
          }
          body {
            font-family: "Times New Roman", Times, Georgia, serif;
            font-size: ${fontSize}pt;
            line-height: ${lineHeight};
            color: #111827;
            margin: 0;
            padding: 0;
            background: #ffffff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .doc-section {
            display: block;
            width: 100%;
          }
          .new-page {
            page-break-before: always;
            break-before: page;
          }
          .kop-surat {
            display: flex;
            align-items: center;
            gap: 14px;
            border-bottom: 3px double #111827;
            padding-bottom: 10px;
            margin-bottom: 14px;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .kop-logo {
            width: 72px;
            height: 72px;
            object-fit: contain;
            flex-shrink: 0;
          }
          .kop-text {
            flex: 1;
            text-align: center;
            padding-right: 20px;
          }
          .kop-univ {
            font-weight: bold;
            font-size: 14pt;
            letter-spacing: 0.5px;
            line-height: 1.2;
          }
          .kop-fak, .kop-prodi {
            font-weight: bold;
            font-size: 12pt;
            line-height: 1.25;
          }
          .kop-alamat {
            font-size: 9pt;
            color: #374151;
            margin-top: 3px;
            line-height: 1.3;
          }
          .doc-title {
            text-align: center;
            font-weight: bold;
            font-size: ${fontSize + 1}pt;
            text-transform: uppercase;
            margin-bottom: 12px;
          }
          .info-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
          }
          .info-table td {
            padding: 2px 4px;
            vertical-align: top;
          }
          .info-label {
            width: 185px;
            font-weight: bold;
          }
          .cpl-box {
            border: 1px solid #111827;
            background: #f8fafc;
            padding: 8px 10px;
            margin-bottom: 12px;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .grid-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
            page-break-inside: auto;
          }
          .grid-table thead {
            display: table-header-group;
          }
          .grid-table tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .grid-table th, .grid-table td {
            border: 1px solid #111827;
            padding: 5px 7px;
            vertical-align: top;
            text-align: left;
          }
          .grid-table th {
            background: #f1f5f9;
            font-weight: bold;
          }
          .center { text-align: center !important; }
          .bold { font-weight: bold; }
          .section-block {
            margin-bottom: 12px;
          }
          .section-title {
            font-weight: bold;
            margin-bottom: 5px;
          }
          .petunjuk-text {
            padding-left: 8px;
          }
          .soal-box {
            border: 1px solid #6b7280;
            border-radius: 4px;
            padding: 10px 12px;
            min-height: 60px;
          }
          .soal-box table {
            width: 100%;
            border-collapse: collapse;
            margin: 6px 0;
          }
          .soal-box th, .soal-box td {
            border: 1px solid #111827;
            padding: 4px 6px;
            vertical-align: top;
          }
          .soal-box img {
            max-width: 100%;
            height: auto;
          }
          .avoid-break {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .ttd-grid {
            display: flex;
            gap: 18px;
            margin-top: 18px;
          }
          .ttd-box {
            flex: 1;
            border: 1px solid #6b7280;
            border-radius: 4px;
            padding: 10px 12px;
          }
          .ttd-qr-wrap {
            min-height: 76px;
            display: flex;
            align-items: center;
            gap: 10px;
            margin: 8px 0;
          }
          .ttd-qr {
            width: 68px;
            height: 68px;
            object-fit: contain;
            border: 1px solid #cbd5e1;
            padding: 2px;
            background: #ffffff;
          }
          .ttd-qr-meta {
            font-family: Arial, sans-serif;
            font-size: 8pt;
            color: #334155;
            line-height: 1.35;
          }
          .ttd-qr-badge {
            font-weight: bold;
            color: #047857;
            letter-spacing: 0.3px;
            margin-bottom: 2px;
          }
          .ttd-pending {
            color: #64748b;
            font-family: Arial, sans-serif;
            font-size: 9pt;
            font-style: italic;
          }
          .ttd-name {
            font-weight: bold;
            text-decoration: underline;
          }
        </style>
      </head>
      <body>
        ${soalHtml}
        ${rubrikHtml}
        ${validasiHtml}
        <script>
          window.addEventListener('load', function () {
            const imgs = Array.from(document.images);
            Promise.all(imgs.map(img => {
              if (img.complete) return Promise.resolve();
              return new Promise(res => { img.onload = res; img.onerror = res; });
            })).then(() => {
              setTimeout(() => {
                window.focus();
                window.print();
              }, 300);
            });
          });
        </script>
      </body>
      </html>
    `

    const printWin = window.open('', '_blank')
    if (!printWin) {
      alert('Pop-up diblokir browser. Izinkan pop-up untuk situs ini agar bisa mencetak.')
      return
    }
    printWin.document.open()
    printWin.document.write(fullHtml)
    printWin.document.close()
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Toolbar Atas */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900">Pratinjau & Pengaturan Cetak Dokumen UAS (A4)</h3>
            <p className="text-xs text-slate-500">{course.kode_mk} — {course.nama_mk}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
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

        {/* Panel Pengaturan Layout */}
        <div className="px-6 py-3 bg-indigo-50/60 border-b border-indigo-100 flex flex-wrap items-center gap-4 text-xs">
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
              <option value="all">Lengkap (Soal + Rubrik + Validasi)</option>
              <option value="soal">Hanya Naskah Soal</option>
              <option value="rubrik">Hanya Rubrik Penilaian</option>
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
            <span className="text-slate-600 font-medium">Margin A4:</span>
            <select
              value={marginMm}
              onChange={(e) => setMarginMm(Number(e.target.value))}
              className="px-2 py-1 bg-white border border-slate-300 rounded-md font-medium"
            >
              <option value={12}>12 mm (Tipis)</option>
              <option value={18}>18 mm (Standar)</option>
              <option value={24}>24 mm (Lebar)</option>
            </select>
          </label>
        </div>

        {logoError && (
          <div className="px-6 py-2 bg-amber-50 border-b border-amber-200 text-amber-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>File <strong>public/Logo_UPY.png</strong> belum terbaca di pratinjau. Coba refresh dengan Ctrl + Shift + R.</span>
          </div>
        )}

        {/* Pratinjau Visual */}
        <div
          className="overflow-y-auto text-slate-900 font-serif bg-white"
          style={{ fontSize: `${fontSize}pt`, lineHeight: lineHeight, padding: `${marginMm}mm` }}
        >
          {/* PRATINJAU 1: NASKAH SOAL */}
          {showSoal && (
            <div>
              <KopSuratPreview logoError={logoError} onLogoError={() => setLogoError(true)} />
              <div className="text-center font-bold uppercase mb-4" style={{ fontSize: `${fontSize + 1}pt` }}>
                EVALUASI AKHIR SEMESTER ({obe.semester_ta || 'Gasal 2026/2027'})
              </div>

              <table className="w-full mb-4 border-collapse">
                <tbody>
                  <tr><td className="py-0.5 w-48 font-semibold">Mata Kuliah / Kode / SKS</td><td className="py-0.5">: {course.nama_mk} ({course.kode_mk}) / {obe.sks || '-'}</td></tr>
                  <tr><td className="py-0.5 font-semibold">Hari / Tanggal</td><td className="py-0.5">: {obe.hari_tanggal || '-'}</td></tr>
                  <tr><td className="py-0.5 font-semibold">Jam / Waktu Evaluasi</td><td className="py-0.5">: {obe.waktu_evaluasi || '-'}</td></tr>
                  <tr><td className="py-0.5 font-semibold">Kelas</td><td className="py-0.5">: {course.kelas}</td></tr>
                  <tr><td className="py-0.5 font-semibold">Sifat Evaluasi</td><td className="py-0.5">: {sifatList.join(', ') || '-'}</td></tr>
                  <tr><td className="py-0.5 font-semibold">Dosen Pengampu / Penguji</td><td className="py-0.5">: {course.dosen_pengampu}</td></tr>
                </tbody>
              </table>

              {obe.cpl && (
                <div className="border border-slate-800 p-2.5 mb-3 bg-slate-50">
                  <span className="font-bold">Capaian Pembelajaran Lulusan (CPL): </span>{obe.cpl}
                </div>
              )}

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
                  <div className="font-bold mb-1">Perintah atau Petunjuk Pengerjaan Soal:</div>
                  <div className="whitespace-pre-line pl-2">{obe.petunjuk}</div>
                </div>
              )}

              <div className="mb-5">
                <div className="font-bold mb-1.5 uppercase">Butir Soal Evaluasi Akhir Semester:</div>
                <div
                  className="border border-slate-400 rounded p-3.5 min-h-[80px] [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
                  dangerouslySetInnerHTML={{
                    __html: obe.butir_soal
                      ? (/<\/?[a-z][\s\S]*>/i.test(obe.butir_soal) ? obe.butir_soal : escapeHtml(obe.butir_soal))
                      : (course.soal_file_name ? `[Lihat lampiran file soal: ${escapeHtml(course.soal_file_name)}]` : 'Belum ada butir soal tertulis.')
                  }}
                />
              </div>
            </div>
          )}

          {/* PRATINJAU 2: RUBRIK PENILAIAN (TERPISAH DI HALAMAN SENDIRI) */}
          {showRubrik && (
            <div className={showSoal ? 'mt-10 pt-8 border-t-4 border-dashed border-indigo-200' : ''}>
              {showSoal && (
                <div className="text-center text-[11px] font-sans font-semibold text-indigo-600 mb-4 uppercase tracking-wider">
                  — Halaman Baru: Rubrik Penilaian (Otomatis Terpisah Saat Dicetak) —
                </div>
              )}
              <KopSuratPreview logoError={logoError} onLogoError={() => setLogoError(true)} />
              <div className="text-center font-bold uppercase mb-4" style={{ fontSize: `${fontSize + 1}pt` }}>
                RUBRIK PENILAIAN EVALUASI AKHIR SEMESTER ({obe.semester_ta || 'Gasal 2026/2027'})
              </div>

              <table className="w-full mb-4 border-collapse">
                <tbody>
                  <tr><td className="py-0.5 w-48 font-semibold">Mata Kuliah / Kode / SKS</td><td className="py-0.5">: {course.nama_mk} ({course.kode_mk}) / {obe.sks || '-'}</td></tr>
                  <tr><td className="py-0.5 font-semibold">Kelas</td><td className="py-0.5">: {course.kelas}</td></tr>
                  <tr><td className="py-0.5 font-semibold">Dosen Pengampu / Penguji</td><td className="py-0.5">: {course.dosen_pengampu}</td></tr>
                </tbody>
              </table>

              {hasRubrikHtml ? (
                <div
                  className="border border-slate-400 rounded p-3.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
                  dangerouslySetInnerHTML={{ __html: obe.rubrik_html }}
                />
              ) : hasLegacyRubrik ? (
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
                        <td className="border border-slate-800 px-2 py-1 text-center">{i + 1}</td>
                        <td className="border border-slate-800 px-2 py-1 font-semibold">{r.aspek}</td>
                        <td className="border border-slate-800 px-2 py-1">{r.indikator}</td>
                        <td className="border border-slate-800 px-2 py-1 text-center">{r.bobot}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="border border-slate-400 rounded p-3.5 italic text-slate-500">
                  Belum ada rubrik penilaian tertulis.
                </div>
              )}
            </div>
          )}

          {/* PRATINJAU 3: LEMBAR VALIDASI (TERPISAH DI HALAMAN SENDIRI + QR CODE TTE) */}
          {showValidasi && (
            <div className={(showSoal || showRubrik) ? 'mt-10 pt-8 border-t-4 border-dashed border-indigo-200' : ''}>
              {(showSoal || showRubrik) && (
                <div className="text-center text-[11px] font-sans font-semibold text-indigo-600 mb-4 uppercase tracking-wider">
                  — Halaman Baru: Lembar Validasi (Otomatis Terpisah Saat Dicetak) —
                </div>
              )}
              <KopSuratPreview logoError={logoError} onLogoError={() => setLogoError(true)} />
              <div className="text-center font-bold uppercase mb-4" style={{ fontSize: `${fontSize + 1}pt` }}>
                LEMBAR VALIDASI SOAL EVALUASI AKHIR SEMESTER
              </div>

              <div className="font-bold mb-1.5">A. IDENTITAS MATA KULIAH</div>
              <table className="w-full border border-slate-800 border-collapse mb-4">
                <tbody>
                  <tr><td className="border border-slate-800 px-2 py-1 w-8 text-center">1.</td><td className="border border-slate-800 px-2 py-1 w-52 font-semibold">Fakultas</td><td className="border border-slate-800 px-2 py-1">Sains dan Teknologi</td></tr>
                  <tr><td className="border border-slate-800 px-2 py-1 text-center">2.</td><td className="border border-slate-800 px-2 py-1 font-semibold">Program Studi</td><td className="border border-slate-800 px-2 py-1">Sistem Informasi</td></tr>
                  <tr><td className="border border-slate-800 px-2 py-1 text-center">3.</td><td className="border border-slate-800 px-2 py-1 font-semibold">Mata Kuliah / Kode / Kelas</td><td className="border border-slate-800 px-2 py-1">{course.nama_mk} ({course.kode_mk}) / {course.kelas}</td></tr>
                  <tr><td className="border border-slate-800 px-2 py-1 text-center">4.</td><td className="border border-slate-800 px-2 py-1 font-semibold">Semester / Tahun Akademik</td><td className="border border-slate-800 px-2 py-1">{obe.semester_ta || 'Gasal 2026/2027'}</td></tr>
                  <tr><td className="border border-slate-800 px-2 py-1 text-center">5.</td><td className="border border-slate-800 px-2 py-1 font-semibold">Dosen Pengampu</td><td className="border border-slate-800 px-2 py-1">{course.dosen_pengampu}</td></tr>
                  <tr><td className="border border-slate-800 px-2 py-1 text-center">6.</td><td className="border border-slate-800 px-2 py-1 font-semibold">Validator (Ketua RMK)</td><td className="border border-slate-800 px-2 py-1">{rmkSignerName}</td></tr>
                  <tr><td className="border border-slate-800 px-2 py-1 text-center">7.</td><td className="border border-slate-800 px-2 py-1 font-semibold">Sifat Ujian</td><td className="border border-slate-800 px-2 py-1">{sifatList.map((s) => `✓ ${s}`).join('   ') || '-'}</td></tr>
                  <tr><td className="border border-slate-800 px-2 py-1 text-center">8.</td><td className="border border-slate-800 px-2 py-1 font-semibold">Hal-hal yang perlu dicatat</td><td className="border border-slate-800 px-2 py-1">{obe.catatan_akademik || '-'}</td></tr>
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
                        <td className="border border-slate-800 px-2 py-1.5 text-center">{item.id}.</td>
                        <td className="border border-slate-800 px-2 py-1.5">{item.text}</td>
                        <td className="border border-slate-800 px-2 py-1.5 text-center font-bold">{ans.valid === 'ya' ? '✓' : ''}</td>
                        <td className="border border-slate-800 px-2 py-1.5 text-center font-bold">{ans.valid === 'tidak' ? '✓' : ''}</td>
                        <td className="border border-slate-800 px-2 py-1.5">{ans.keterangan || '-'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              <div className="grid grid-cols-2 gap-6 mt-6">
                <div className="border border-slate-400 p-3.5 rounded">
                  <div>Tanggal Validasi RMK: <strong>{valRmk.tanggal || '-'}</strong></div>
                  <div className="mt-1">Koordinator Rumpun Mata Kuliah (RMK),</div>
                  <div className="min-h-[76px] flex items-center gap-3 my-2">
                    {isRmkValid ? (
                      <>
                        <img
                          src={rmkQrUrl}
                          alt="QR Validasi RMK"
                          className="w-[68px] h-[68px] object-contain border border-slate-300 p-0.5 bg-white shrink-0"
                        />
                        <div className="font-sans text-[10px] text-slate-600 leading-snug">
                          <div className="font-bold text-emerald-700 tracking-wide">TERVALIDASI DIGITAL</div>
                          <div>SI-VALUAS OBE • Prodi SI UPY</div>
                        </div>
                      </>
                    ) : (
                      <div className="text-slate-400 font-sans text-[11px] italic">[Menunggu Validasi RMK]</div>
                    )}
                  </div>
                  <div className="font-bold underline">{rmkSignerName}</div>
                </div>

                <div className="border border-slate-400 p-3.5 rounded">
                  <div>Tanggal Pengesahan: <strong>{course.tanggal_pengesahan_kaprodi || '-'}</strong></div>
                  <div className="mt-1">Ketua Program Studi Sistem Informasi,</div>
                  <div className="min-h-[76px] flex items-center gap-3 my-2">
                    {isKaprodiValid ? (
                      <>
                        <img
                          src={kaprodiQrUrl}
                          alt="QR Pengesahan Kaprodi"
                          className="w-[68px] h-[68px] object-contain border border-slate-300 p-0.5 bg-white shrink-0"
                        />
                        <div className="font-sans text-[10px] text-slate-600 leading-snug">
                          <div className="font-bold text-emerald-700 tracking-wide">DISAHKAN DIGITAL</div>
                          <div>SI-VALUAS OBE • Prodi SI UPY</div>
                        </div>
                      </>
                    ) : (
                      <div className="text-slate-400 font-sans text-[11px] italic">[Menunggu Pengesahan Kaprodi]</div>
                    )}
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

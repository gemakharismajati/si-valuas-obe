import React, { useEffect, useRef, useState } from 'react'
import mammoth from 'mammoth'
import {
  Bold, Italic, Underline, List, ListOrdered,
  AlignLeft, AlignCenter, AlignRight, Table,
  Image as ImageIcon, Subscript, Superscript,
  Undo, Redo, Loader2, FileUp
} from 'lucide-react'
import { uploadFileToStorage } from '../lib/supabase'

const MATH_TEMPLATES = [
  { label: 'Pecahan', latex: '\\frac{a}{b}' },
  { label: 'Akar', latex: '\\sqrt{x^2 + y^2}' },
  { label: 'Sigma', latex: '\\sum_{i=1}^{n} x_i' },
  { label: 'Integral', latex: '\\int_{a}^{b} f(x)\\,dx' },
  { label: 'Limit', latex: '\\lim_{x \\to \\infty} f(x)' },
  { label: 'Logika', latex: '(p \\land q) \\implies r' },
  { label: 'Matriks', latex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
  { label: 'Statistika', latex: '\\bar{x} = \\frac{1}{n} \\sum_{i=1}^{n} x_i' }
]

export default function RichSoalEditor({ value, onChange, disabled, kodeMk }) {
  const editorRef = useRef(null)
  const fileInputRef = useRef(null)
  const docxInputRef = useRef(null)

  const [uploadingImg, setUploadingImg] = useState(false)
  const [importingDocx, setImportingDocx] = useState(false)

  // State menu Tabel
  const [showTableMenu, setShowTableMenu] = useState(false)
  const [tableRows, setTableRows] = useState(3)
  const [tableCols, setTableCols] = useState(3)

  // State menu Rumus / Equation
  const [showMathMenu, setShowMathMenu] = useState(false)
  const [latexInput, setLatexInput] = useState('\\frac{a + b}{c}')

  useEffect(() => {
    if (!editorRef.current) return
    const currentHtml = editorRef.current.innerHTML
    const incoming = value || ''
    if (currentHtml !== incoming) {
      const isHtml = /<\/?[a-z][\s\S]*>/i.test(incoming)
      editorRef.current.innerHTML = isHtml ? incoming : incoming.replace(/\n/g, '<br/>')
    }
  }, [value])

  const emitChange = () => {
    if (editorRef.current && onChange) {
      onChange(editorRef.current.innerHTML)
    }
  }

  const execCmd = (command, val = null) => {
    if (disabled) return
    editorRef.current?.focus()
    document.execCommand(command, false, val)
    emitChange()
  }

  const insertTable = () => {
    if (disabled) return
    const r = Math.max(1, Math.min(20, Number(tableRows) || 3))
    const c = Math.max(1, Math.min(10, Number(tableCols) || 3))

    let html = '<table style="width:100%; border-collapse:collapse; margin:8px 0;"><tbody>'
    for (let i = 0; i < r; i++) {
      html += '<tr>'
      for (let j = 0; j < c; j++) {
        const bg = i === 0 ? 'background:#f1f5f9; font-weight:bold;' : ''
        html += `<td style="border:1px solid #334155; padding:6px 8px; min-width:40px; ${bg}">${i === 0 ? `Header ${j + 1}` : '&nbsp;'}</td>`
      }
      html += '</tr>'
    }
    html += '</tbody></table><p><br/></p>'

    execCmd('insertHTML', html)
    setShowTableMenu(false)
  }

  const insertEquation = () => {
    if (disabled || !latexInput.trim()) return
    const encoded = encodeURIComponent(latexInput.trim())
    const svgUrl = `https://latex.codecogs.com/svg.image?\\dpi{120}${encoded}`
    const safeAlt = latexInput.trim().replace(/"/g, '&quot;')
    const eqHtml = `<img src="${svgUrl}" alt="${safeAlt}" style="display:inline-block; vertical-align:middle; margin:2px 4px; max-height:80px;" />&nbsp;`
    execCmd('insertHTML', eqHtml)
    setShowMathMenu(false)
  }

  const uploadAndInsertImage = async (file) => {
    if (!file || disabled) return
    setUploadingImg(true)
    try {
      const res = await uploadFileToStorage(file, 'soal-images', kodeMk || 'MK')
      const imgHtml = `<div style="margin:8px 0;"><img src="${res.url}" alt="${file.name}" style="max-width:100%; max-height:380px; height:auto; border-radius:4px; border:1px solid #e2e8f0;" /></div><p><br/></p>`
      execCmd('insertHTML', imgHtml)
    } catch (err) {
      alert(`Gagal mengunggah gambar: ${err.message}`)
    } finally {
      setUploadingImg(false)
    }
  }

  // Import file Microsoft Word (.docx) lengkap dengan teks, tabel, dan gambar
  const handleImportDocx = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || disabled) return

    setImportingDocx(true)
    try {
      const arrayBuffer = await file.arrayBuffer()
      const result = await mammoth.convertToHtml(
        { arrayBuffer },
        {
          convertImage: mammoth.images.imgElement(async (image) => {
            const contentType = image.contentType || 'image/png'
            const base64 = await image.read('base64')
            try {
              const byteChars = atob(base64)
              const byteNums = new Array(byteChars.length)
              for (let i = 0; i < byteChars.length; i++) {
                byteNums[i] = byteChars.charCodeAt(i)
              }
              const ext = contentType.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'png'
              const imgFile = new File(
                [new Uint8Array(byteNums)],
                `word_img_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`,
                { type: contentType }
              )
              const uploaded = await uploadFileToStorage(imgFile, 'soal-images', kodeMk || 'MK')
              return {
                src: uploaded.url,
                style: 'max-width:100%; max-height:380px; height:auto; margin:8px 0; border-radius:4px;'
              }
            } catch {
              // Fallback ke base64 jika upload storage gagal
              return {
                src: `data:${contentType};base64,${base64}`,
                style: 'max-width:100%; max-height:380px; height:auto; margin:8px 0; border-radius:4px;'
              }
            }
          })
        }
      )

      let html = result.value || ''
      // Rapikan gaya border tabel agar langsung tampil jelas di editor & hasil cetak PDF
      html = html
        .replace(/<table>/g, '<table style="width:100%; border-collapse:collapse; margin:8px 0;">')
        .replace(/<td>/g, '<td style="border:1px solid #334155; padding:6px 8px; vertical-align:top;">')
        .replace(/<td /g, '<td style="border:1px solid #334155; padding:6px 8px; vertical-align:top;" ')
        .replace(/<th>/g, '<th style="border:1px solid #334155; padding:6px 8px; background:#f1f5f9; font-weight:bold; vertical-align:top;">')
        .replace(/<th /g, '<th style="border:1px solid #334155; padding:6px 8px; background:#f1f5f9; font-weight:bold; vertical-align:top;" ')

      if (editorRef.current) {
        const currentText = editorRef.current.innerText.trim()
        if (!currentText) {
          editorRef.current.innerHTML = html
        } else {
          editorRef.current.innerHTML = `${editorRef.current.innerHTML}<p><br/></p>${html}`
        }
        emitChange()
      }
    } catch (err) {
      alert(`Gagal mengimpor file Word (.docx): ${err.message}`)
    } finally {
      setImportingDocx(false)
    }
  }

  // Mendukung Paste Gambar (Ctrl+V), MathML, dan deteksi gambar lokal file:/// dari MS Word
  const handlePaste = async (e) => {
    if (disabled) return

    const files = e.clipboardData?.files
    if (files && files.length > 0) {
      for (const file of files) {
        if (file.type.startsWith('image/')) {
          e.preventDefault()
          await uploadAndInsertImage(file)
          return
        }
      }
    }

    const items = e.clipboardData?.items
    if (items) {
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault()
          const file = item.getAsFile()
          if (file) await uploadAndInsertImage(file)
          return
        }
      }
    }

    const plain = e.clipboardData?.getData('text/plain') || ''
    if (plain.trim().startsWith('<math') && plain.includes('</math>')) {
      e.preventDefault()
      execCmd('insertHTML', `${plain}&nbsp;`)
      return
    }

    const html = e.clipboardData?.getData('text/html') || ''
    if (html.includes('file:///')) {
      alert(
        'Gambar/Equation yang di-copy langsung bersama teks dari Word diblokir oleh browser.\n\n' +
        'Gunakan tombol "Import Word (.docx)" di toolbar atas agar teks, tabel, dan gambar langsung masuk utuh.'
      )
    }
  }

  if (disabled) {
    const isHtml = /<\/?[a-z][\s\S]*>/i.test(value || '')
    return (
      <div
        className="w-full px-3.5 py-3 text-sm border rounded-lg bg-slate-100 text-slate-800 min-h-[120px] [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
        dangerouslySetInnerHTML={{
          __html: value
            ? (isHtml ? value : value.replace(/\n/g, '<br/>'))
            : '<span class="text-slate-400 italic">Belum ada butir soal tertulis.</span>'
        }}
      />
    )
  }

  return (
    <div className="border border-slate-300 rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-indigo-500">
      {/* Toolbar ala MS Word */}
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-slate-50 border-b border-slate-200 relative">
        <button type="button" onClick={() => execCmd('bold')} title="Tebal (Bold)" className="p-1.5 hover:bg-slate-200 rounded"><Bold className="w-4 h-4" /></button>
        <button type="button" onClick={() => execCmd('italic')} title="Miring (Italic)" className="p-1.5 hover:bg-slate-200 rounded"><Italic className="w-4 h-4" /></button>
        <button type="button" onClick={() => execCmd('underline')} title="Garis Bawah" className="p-1.5 hover:bg-slate-200 rounded"><Underline className="w-4 h-4" /></button>

        <div className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={() => execCmd('superscript')} title="Pangkat (x²)" className="p-1.5 hover:bg-slate-200 rounded"><Superscript className="w-4 h-4" /></button>
        <button type="button" onClick={() => execCmd('subscript')} title="Indeks (H₂O)" className="p-1.5 hover:bg-slate-200 rounded"><Subscript className="w-4 h-4" /></button>

        <div className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={() => execCmd('insertOrderedList')} title="Daftar Bernomor" className="p-1.5 hover:bg-slate-200 rounded"><ListOrdered className="w-4 h-4" /></button>
        <button type="button" onClick={() => execCmd('insertUnorderedList')} title="Daftar Poin" className="p-1.5 hover:bg-slate-200 rounded"><List className="w-4 h-4" /></button>

        <div className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={() => execCmd('justifyLeft')} title="Rata Kiri" className="p-1.5 hover:bg-slate-200 rounded"><AlignLeft className="w-4 h-4" /></button>
        <button type="button" onClick={() => execCmd('justifyCenter')} title="Rata Tengah" className="p-1.5 hover:bg-slate-200 rounded"><AlignCenter className="w-4 h-4" /></button>
        <button type="button" onClick={() => execCmd('justifyRight')} title="Rata Kanan" className="p-1.5 hover:bg-slate-200 rounded"><AlignRight className="w-4 h-4" /></button>

        <div className="w-px h-5 bg-slate-300 mx-1" />

        {/* Tombol Sisipkan Tabel */}
        <div className="relative">
          <button
            type="button"
            onClick={() => { setShowTableMenu(!showTableMenu); setShowMathMenu(false) }}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-white border border-slate-300 hover:bg-indigo-50 hover:border-indigo-400 rounded-md text-slate-700"
          >
            <Table className="w-3.5 h-3.5 text-indigo-600" /> Tabel
          </button>

          {showTableMenu && (
            <div className="absolute left-0 top-9 z-30 bg-white border border-slate-200 shadow-xl rounded-xl p-3 w-52 space-y-2.5">
              <div className="text-xs font-bold text-slate-700">Sisipkan Tabel</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label>
                  <span className="text-slate-500">Baris:</span>
                  <input
                    type="number" min={1} max={20}
                    value={tableRows}
                    onChange={(e) => setTableRows(e.target.value)}
                    className="w-full mt-0.5 px-2 py-1 border rounded"
                  />
                </label>
                <label>
                  <span className="text-slate-500">Kolom:</span>
                  <input
                    type="number" min={1} max={10}
                    value={tableCols}
                    onChange={(e) => setTableCols(e.target.value)}
                    className="w-full mt-0.5 px-2 py-1 border rounded"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-1.5">
                <button type="button" onClick={() => setShowTableMenu(false)} className="px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 rounded">Batal</button>
                <button type="button" onClick={insertTable} className="px-2.5 py-1 text-xs font-semibold bg-indigo-600 text-white rounded hover:bg-indigo-700">Sisipkan</button>
              </div>
            </div>
          )}
        </div>

        {/* Tombol Sisipkan Rumus / Equation */}
        <div className="relative">
          <button
            type="button"
            onClick={() => { setShowMathMenu(!showMathMenu); setShowTableMenu(false) }}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-white border border-slate-300 hover:bg-indigo-50 hover:border-indigo-400 rounded-md text-slate-700"
          >
            <span className="font-serif font-bold text-indigo-600 text-sm leading-none">∑</span> Rumus
          </button>

          {showMathMenu && (
            <div className="absolute left-0 sm:left-auto sm:right-0 top-9 z-30 bg-white border border-slate-200 shadow-2xl rounded-xl p-3.5 w-80 space-y-3">
              <div className="text-xs font-bold text-slate-800">Sisipkan Rumus Matematika (Equation)</div>
              <div className="flex flex-wrap gap-1">
                {MATH_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => setLatexInput(tpl.latex)}
                    className="px-2 py-0.5 text-[11px] bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-700 rounded border border-slate-200"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                value={latexInput}
                onChange={(e) => setLatexInput(e.target.value)}
                placeholder="Ketik rumus LaTeX, misal: \frac{a}{b}"
                className="w-full px-2.5 py-1.5 text-xs font-mono border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="p-2.5 bg-slate-50 border rounded-lg min-h-[48px] flex items-center justify-center">
                {latexInput.trim() ? (
                  <img
                    src={`https://latex.codecogs.com/svg.image?\\dpi{120}${encodeURIComponent(latexInput.trim())}`}
                    alt="Pratinjau Rumus"
                    className="max-h-16"
                  />
                ) : (
                  <span className="text-[11px] text-slate-400">Pratinjau rumus muncul di sini</span>
                )}
              </div>
              <div className="flex justify-end gap-1.5">
                <button type="button" onClick={() => setShowMathMenu(false)} className="px-2.5 py-1 text-xs text-slate-500 hover:bg-slate-100 rounded">Batal</button>
                <button type="button" onClick={insertEquation} className="px-3 py-1 text-xs font-semibold bg-indigo-600 text-white rounded hover:bg-indigo-700">Sisipkan Rumus</button>
              </div>
            </div>
          )}
        </div>

        {/* Tombol Sisipkan Gambar / Grafik */}
        <button
          type="button"
          disabled={uploadingImg}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-white border border-slate-300 hover:bg-indigo-50 hover:border-indigo-400 rounded-md text-slate-700 disabled:opacity-50"
        >
          {uploadingImg ? <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" /> : <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />}
          {uploadingImg ? 'Mengunggah...' : 'Gambar'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) uploadAndInsertImage(file)
            e.target.value = ''
          }}
        />

        {/* Tombol Import File Word (.docx) */}
        <button
          type="button"
          disabled={importingDocx}
          onClick={() => docxInputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow-sm disabled:opacity-50"
          title="Impor langsung soal dari file Microsoft Word (.docx)"
        >
          {importingDocx ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5" />}
          {importingDocx ? 'Mengimpor...' : 'Import Word (.docx)'}
        </button>
        <input
          ref={docxInputRef}
          type="file"
          accept=".docx"
          className="hidden"
          onChange={handleImportDocx}
        />

        <div className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={() => execCmd('undo')} title="Undo" className="p-1.5 hover:bg-slate-200 rounded"><Undo className="w-4 h-4" /></button>
        <button type="button" onClick={() => execCmd('redo')} title="Redo" className="p-1.5 hover:bg-slate-200 rounded"><Redo className="w-4 h-4" /></button>
      </div>

      {/* Area Ketik */}
      <div
        ref={editorRef}
        contentEditable
        onInput={emitChange}
        onPaste={handlePaste}
        className="p-3.5 min-h-[200px] max-h-[420px] overflow-y-auto text-sm text-slate-900 focus:outline-none leading-relaxed [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_table]:my-2"
      />
      <div className="px-3 py-1.5 bg-slate-50 border-t text-[11px] text-slate-500">
        Gunakan tombol biru <strong>Import Word (.docx)</strong> untuk memasukkan teks, tabel &amp; gambar dari Word secara otomatis. Khusus rumus Equation kompleks, lengkapi dengan tombol <strong>∑ Rumus</strong> atau screenshot (<strong>Win + Shift + S</strong> lalu <strong>Ctrl + V</strong>).
      </div>
    </div>
  )
}

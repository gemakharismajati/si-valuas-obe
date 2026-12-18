import React, { useEffect, useRef, useState } from 'react'
import {
  Bold, Italic, Underline, List, ListOrdered,
  AlignLeft, AlignCenter, AlignRight, Table,
  Image as ImageIcon, Subscript, Superscript,
  Undo, Redo, Loader2
} from 'lucide-react'
import { uploadFileToStorage } from '../lib/supabase'

export default function RichSoalEditor({ value, onChange, disabled, kodeMk }) {
  const editorRef = useRef(null)
  const fileInputRef = useRef(null)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [showTableMenu, setShowTableMenu] = useState(false)
  const [tableRows, setTableRows] = useState(3)
  const [tableCols, setTableCols] = useState(3)

  // Sinkronisasi nilai awal saat modal dibuka
  useEffect(() => {
    if (!editorRef.current) return
    const currentHtml = editorRef.current.innerHTML
    const incoming = value || ''
    if (currentHtml !== incoming) {
      // Jika data lama berupa teks biasa tanpa tag HTML, ubah newline jadi <br>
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

  // Mendukung Paste (Ctrl+V) screenshot grafik/gambar langsung ke editor
  const handlePaste = async (e) => {
    if (disabled) return
    const items = e.clipboardData?.items
    if (!items) return
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault()
        const file = item.getAsFile()
        if (file) await uploadAndInsertImage(file)
        return
      }
    }
  }

  if (disabled) {
    const isHtml = /<\/?[a-z][\s\S]*>/i.test(value || '')
    return (
      <div
        className="w-full px-3.5 py-3 text-sm border rounded-lg bg-slate-100 text-slate-800 min-h-[120px] prose-soal"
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
            onClick={() => setShowTableMenu(!showTableMenu)}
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

        {/* Tombol Sisipkan Gambar / Grafik */}
        <button
          type="button"
          disabled={uploadingImg}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-white border border-slate-300 hover:bg-indigo-50 hover:border-indigo-400 rounded-md text-slate-700 disabled:opacity-50"
        >
          {uploadingImg ? <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" /> : <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />}
          {uploadingImg ? 'Mengunggah...' : 'Gambar / Grafik'}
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
        Tips: Anda juga bisa langsung <strong>Copy-Paste (Ctrl+V)</strong> screenshot grafik, diagram, atau tabel dari Excel/Word ke dalam kotak di atas.
      </div>
    </div>
  )
}

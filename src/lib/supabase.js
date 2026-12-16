import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('xxxxxxxxxxxx')
)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export const STORAGE_BUCKET = 'uas-files'

export async function uploadFileToStorage(file, folder, kodeMk) {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.')
  }
  const ext = file.name.split('.').pop()
  const safeKode = (kodeMk || 'MK').replace(/[^a-zA-Z0-9_-]/g, '_')
  const fileName = `${folder}/${safeKode}_${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, file, { upsert: true })

  if (uploadError) throw uploadError

  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(fileName)

  return {
    url: data.publicUrl,
    name: file.name,
    path: fileName
  }
}

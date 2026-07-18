import { supabase } from './supabaseClient'

/**
 * Uploads a file to the given Supabase Storage bucket under `path`,
 * and returns its public URL. Throws on failure.
 */
export async function uploadFile(bucket, path, file) {
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: true,
  })
  if (error) throw error

  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

/** Builds a reasonably unique storage path for an uploaded file. */
export function buildStoragePath(prefix, file) {
  const ext = file.name.split('.').pop() || 'bin'
  const random = Math.random().toString(36).slice(2, 10)
  return `${prefix}/${Date.now()}-${random}.${ext}`
}

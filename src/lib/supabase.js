
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

console.log('Supabase diagnostic:', {
  urlLoaded: Boolean(supabaseUrl),
  urlHost: supabaseUrl ? new URL(supabaseUrl).host : 'Missing',
  keyLoaded: Boolean(supabaseKey),
  keyPrefix: supabaseKey?.slice(0, 16),
  keyLength: supabaseKey?.length,
})

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables.')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

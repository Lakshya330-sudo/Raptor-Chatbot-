import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export function createClient() {
  return createSupabaseClient(
    "https://vosrsxlfuepnxbqnbxcw.supabase.co",
    "sb_publishable_f3NT1ED1gY9Pqi6G-Aerbg_InIaXrZK?"
  )
}

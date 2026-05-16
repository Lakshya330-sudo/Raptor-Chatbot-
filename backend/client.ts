import { createClient } from '@supabase/supabase-js'
import "dotenv/config"
export function createSupabaseClient() {
    return createClient(
        "https://vosrsxlfuepnxbqnbxcw.supabase.co",
        process.env.SUPABASE_SECRET_KEY!
    )
}


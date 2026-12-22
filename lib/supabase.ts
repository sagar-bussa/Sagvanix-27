import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Same public project URL and anon key the existing Bolt site uses, so registrations
// keep flowing into the existing `registrations` table and `payment-screenshots` bucket.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://bfyilmdwtkihjhxyssvx.supabase.co'
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJmeWlsbWR3dGtpaGpoeHlzc3Z4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NTc2NDEsImV4cCI6MjExMzQzMzY0MX0.wodPW7j1_zH3vwX7QvisFG_KFTHSHbtp7yKLLBfQNyw'

let client: SupabaseClient | null = null

export function getSupabase() {
  if (!client) client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  return client
}

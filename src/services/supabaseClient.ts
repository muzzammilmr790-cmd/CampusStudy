import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://tudcooxqplzmwxzqlnjk.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_1Kyl67UU848xDagr_zgJzg_2KKwWDUn';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

/**
 * Checks if Supabase connection is live and the requested table exists
 */
export async function checkSupabaseConnection(): Promise<boolean> {
  try {
    const { data, error } = await supabase.from('study_groups').select('id').limit(1);
    if (error) {
      console.warn('Supabase table check notice (using local storage fallback if needed):', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Supabase connection check caught error:', err);
    return false;
  }
}

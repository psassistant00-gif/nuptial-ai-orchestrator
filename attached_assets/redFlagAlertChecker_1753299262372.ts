
import { supabase } from './supabaseClient';

export async function checkRedFlags() {
  const { data, error } = await supabase
    .from('screenshot_logs')
    .select('*')
    .eq('ai_flag', 'red_flag')
    .eq('reviewed', false);

  if (data?.length) {
    // Notify admin (email, dashboard, etc.)
    console.warn('Red flag screenshots found:', data.length);
  }
}

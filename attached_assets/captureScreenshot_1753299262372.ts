
import html2canvas from 'html2canvas';
import { supabase } from './supabaseClient';

export async function captureScreenshot(userId, screenName) {
  const canvas = await html2canvas(document.body);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  const filePath = `screenshots/${userId}/screenshot-${Date.now()}.png`;

  const { data, error } = await supabase.storage.from('screenshot_records').upload(filePath, blob, {
    contentType: 'image/png'
  });

  await supabase.from('screenshot_logs').insert({
    user_id: userId,
    screen_name: screenName,
    trigger_type: 'printscr',
    image_url: data?.path,
    ai_flag: 'pending'
  });
}

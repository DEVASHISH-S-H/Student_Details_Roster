import { createClient } from '@supabase/supabase-js';

// Replace these placeholders with your actual Supabase URL and Anon Key 
// found in your Supabase Dashboard under Project Settings -> API
const supabaseUrl = 'https://chmhzkpmjlspmpieeetk.supabase.co';
const supabaseKey = 'sb_publishable_juOZ6zStvQD1Ihtljy5ciw_751Qx4eq';

export const supabase = createClient(supabaseUrl, supabaseKey);
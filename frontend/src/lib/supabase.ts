import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://bwgnhoijwmjehvjqesje.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Vx0DgcufVIRag4z4EbqOfw_QmP4baTP';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

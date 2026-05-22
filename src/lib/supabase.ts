import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yqrhkuskjtcrwbdzxook.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlxcmhrdXNranRjcndiZHp4b29rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2Njk5MDQsImV4cCI6MjA5MTI0NTkwNH0.jQQhXGGJYqZNOOL0kNAoB1cIofp3muCvBZiau3wucLA';

export const supabase = createClient(supabaseUrl, supabaseKey);
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jrefagxcyqhltwctvpsf.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpyZWZhZ3hjeXFobHR3Y3R2cHNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxNjYyMjgsImV4cCI6MjA4ODc0MjIyOH0.PJHt0totJMpNVsp1lFfjmGxP7j7Xw3zTMjI401641Ng';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};

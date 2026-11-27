import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta?.env?.VITE_SUPABASE_URL || 'https://nnzsdtgaymvzijzfbgvb.supabase.co';
const supabaseAnonKey = import.meta?.env?.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5uenNkdGdheW12emlqemZiZ3ZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2NjcxMDAsImV4cCI6MjExMTI0MzEwMH0.hXAT64E6be5uppUxLASW0z3PWxgMQBxrSdliSvFdnBw';

// Always enforce live Supabase mode
export const getActiveDataMode = () => 'supabase';
export const setActiveDataMode = () => {};

export const isDummyMode = false;
export const isSupabaseConfigured = true;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);


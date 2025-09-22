// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://swyermsmqsrdgvphgqbn.supabase.co'   // from Supabase dashboard
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3eWVybXNtcXNyZGd2cGhncWJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU5MjczODEsImV4cCI6MjA3MTUwMzM4MX0.kmk14rcdBq3lCRPePKeRGZR6D4GkpbzXwGbIeQweezY'                     // from Supabase dashboard

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
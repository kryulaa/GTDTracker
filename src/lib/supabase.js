import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://dolvcjxiixcgnlueuayi.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRvbHZjanhpaXhjZ25sdWV1YXlpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1ODI3MDgsImV4cCI6MjA5MDE1ODcwOH0.srOhK7Ah55VyCOWPsje0jf4rUvDzIOPDl3kO554kVz4'

export const supabase = createClient(supabaseUrl, supabaseKey);
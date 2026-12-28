import { createClient } from "@supabase/supabase-js";

// Supabase publishable keys are designed for browser use. Database access is protected by RLS.
export const supabase = createClient(
  "https://bkvsmdjmkmkklznecuae.supabase.co",
  "sb_publishable_7q2qAV4XItx9LgMTufLjBw_xRFl98Mg",
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  }
);

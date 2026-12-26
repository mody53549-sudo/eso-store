
const SUPABASE_URL = "https://odlbwvcmahfsypjrhcik.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_M60DyQyxs6bGsBjP-iSxig_X_zPcBJi";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

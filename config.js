// Supabase-Verbindung für die Synchronisierung zwischen Computer und iPhone.
// Trage hier die Werte aus Supabase ein (Project Settings → API), dann müssen sie
// nicht auf jedem Gerät einzeln eingegeben werden.
// Der "anon"/"publishable" Schlüssel ist öffentlich gedacht – geschützt werden die
// Daten durch die Zugriffsregeln (RLS) aus supabase-setup.sql.
window.ORGA_CONFIG = {
  supabaseUrl: '',  // z. B. 'https://abcdefgh.supabase.co'
  supabaseKey: '',  // anon / publishable key
};

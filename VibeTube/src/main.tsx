import '@fontsource/staatliches/latin-400.css'
import './styles/GeneralStyle.css'

// Separate entry point. The demo never imports the production Supabase client.
if (/^\/demo\/?$/.test(location.pathname)) {
  void import('./demo')
} else {
  void import('./authenticated')
}

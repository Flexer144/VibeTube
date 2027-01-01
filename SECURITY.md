# Security

The main branch is the current development line. There is no supported stable release yet.

## Reporting a concern

Use [GitHub private vulnerability reporting](https://github.com/Flexer144/VibeTube/security/advisories/new) if available. If unavailable, open a public issue requesting a private contact channel without disclosing details. Include the affected commit, expected behavior and a minimal reproduction using synthetic local data in the private report. Never send live credentials, cookies, user records or private media.

## Operating a deployment

- Only a Supabase publishable or legacy anon key belongs in the browser. Keep service-role and OpenRouter keys in the Edge Function environment. Rotate exposed credentials immediately and review logs before considering any history cleanup.
- Keep row-level security and storage policies enabled. UI redirects are navigation aids. PostgreSQL permissions and storage ownership enforce access.
- Media buckets use public URLs. Anyone with a link can read uploaded files. Use non-sensitive media you own. Configure backups, deletion procedures, MIME restrictions and usage budgets before opening registrations.
- The optional assistant sends prompts, recent conversation and video metadata to OpenRouter. Review provider terms, user notice and retention before enabling it. Model output is untrusted.
- Run database changes on a disposable instance first. Test as two unrelated users. Keep authorization checks independent of client-supplied profile fields.

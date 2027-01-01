# Changelog

## Unreleased

### Added

- MIT license for original VibeTube source code owned by Nikita Lopata.

- A standalone guest experience at `/demo` with in-memory interactions.
- Browser tests for the demo and two-account workflows on local Supabase.

- Local Supabase bootstrap and isolated PostgreSQL tests for profiles, publishing, history and assistant quotas.
- Client regression tests for search, caching, storage paths, dates and Russian number forms.
- CI, public environment template, contributor guidance, security reporting and a release checklist.

### Changed

- Standardized the app on npm and Node 24, updated dependencies and included third-party notices in the production build.
- Replaced the cursor module with a Canvas trail, bundled the font locally and replaced legacy media with generated clips and licensed icons. Restricted assistant navigation to internal video links and disabled remote Markdown images.
- Staged a separate assistant update that reserves quota in one PostgreSQL transaction and restricts video context to the caller's access. Apply the reservation migration before deploying the function.

### Fixed

- Corrected timestamps with negative UTC offsets, upload progress timer cleanup and stale duration after resetting the form.
- Restricted file cleanup to URLs from the configured Supabase project and bucket.

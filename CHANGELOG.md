# Changelog

## Unreleased

### Added

- Local Supabase bootstrap and isolated PostgreSQL tests for profiles, publishing, history and assistant quotas.
- Client regression tests for search, caching, storage paths, dates and Russian number forms.
- CI, public environment template, contributor guidance, security reporting and a release checklist.

### Changed

- Standardized the app on npm and Node 24, updated dependencies and included third-party notices in the production build.
- Bundled the pinned cursor module locally. Restricted assistant navigation to internal video links and disabled remote Markdown images.
- Reserved assistant quota in one PostgreSQL transaction and restricted video context to the caller's access. Apply the reservation migration before deploying the function.

### Fixed

- Corrected timestamps with negative UTC offsets, upload progress timer cleanup and stale duration after resetting the form.
- Restricted file cleanup to URLs from the configured Supabase project and bucket.

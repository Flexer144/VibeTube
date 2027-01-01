# Release roadmap

## Reproducible development

- [x] Add an empty local database baseline and execute the migration chain in PostgreSQL tests.
- [x] Exercise browser utilities and database permissions without production credentials.
- [x] Exercise Auth and PostgREST on a clean Docker runner and document local disk requirements.
- [ ] Add browser automation for signup, upload, playback, search, comments and removal using a generated test clip.

## Before the first stable release

- [ ] Confirm copyright and redistribution terms for all media and artwork. Publish an approved project license and preserve dependency notices.
- [ ] Compare the local schema to a sanitized export of the hosted schema. Test migrations, rollback and restores in staging.
- [ ] Validate file ownership, upload limits, admin moderation and Realtime delivery with separate local accounts.
- [ ] Test assistant availability and provider errors with a mock provider. Document user consent and cost controls before enabling it.
- [ ] Verify keyboard use and mobile layouts, resolve blocking bugs and require green CI from a clean checkout.
- [ ] Test a staging deployment with public client configuration, document known limitations and tag a reviewed commit.

## After the first release

- Evaluate resumable uploads and cleanup after interrupted transfers.
- Add an English interface while retaining Russian translations.
- Evaluate pagination and search performance with reproducible synthetic datasets.

# Third-party review

The application lockfile records MIT, Apache-2.0, ISC, OFL-1.1 and 0BSD for runtime packages. These permissive licenses generally allow use alongside original MIT-licensed code with their notices and conditions preserved. Dependencies retain their original terms. This inventory does not grant rights to the application or its media.

| Component | Terms and distribution notes |
| --- | --- |
| React, React DOM, React Router, Supabase JS, React Markdown | MIT. Keep the package copyright and permission notices. |
| Paper Design Shaders | Apache-2.0. Preserve license, notices and modification statements where applicable. |
| Lucide React | ISC, with MIT terms for Feather-derived portions. Preserve both. |
| Staatliches | Bundled locally from Fontsource under SIL OFL 1.1. The font copyright and license are included in the notices. |
| PGlite | Apache-2.0 development dependency for isolated database tests. |

The build writes installed runtime package license files to `dist/THIRD_PARTY_NOTICES.txt`. Review the generated file with every dependency update. Supabase and OpenRouter service terms apply separately.

## Visual assets

The current tree uses Lucide components in place of legacy raster icons, an original vector mark, and a Canvas 2D pointer trail. The sample footage and poster frames are procedural gradients. Recreate them with `sh scripts/media.sh` from the application directory using FFmpeg with libvpx. No external video sources are used.

Older revisions contain legacy media with unconfirmed provenance. Use the reviewed tree when packaging a release. The [MIT license for original source code](../LICENSE) does not relicense third-party software, fonts, branding or user uploads.

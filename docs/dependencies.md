# Third-party review

The application lockfile records MIT, Apache-2.0, ISC and 0BSD for runtime packages. These permissive licenses generally allow use alongside original MIT-licensed code with their notices and conditions preserved. Dependencies retain their original terms. This inventory does not grant rights to the application or its media.

| Component | Terms and distribution notes |
| --- | --- |
| React, React DOM, React Router, Supabase JS, React Markdown | MIT. Keep the package copyright and permission notices. |
| Paper Design Shaders | Apache-2.0. Preserve license, notices and modification statements where applicable. |
| Lucide React | ISC, with MIT terms for Feather-derived portions. Preserve both. |
| threejs-components 0.0.19 | Package metadata declares ISC. The package lacks a standalone license file. Confirm upstream attribution before release. Its cursor embeds Three.js r180 under MIT. |
| Staatliches | Loaded through Google Fonts. Review the [upstream OFL](https://github.com/google/fonts/tree/main/ofl/staatliches) and privacy implications before self-hosting or public rollout. |
| PGlite | Apache-2.0 development dependency for isolated database tests. |

The build writes installed runtime package license files to `dist/THIRD_PARTY_NOTICES.txt`. Review the generated file with every dependency update. Supabase and OpenRouter service terms apply separately.

## Unresolved provenance

The repository includes seven MP4 files under `VibeTube/src/assets/background/`, PNG icons, logos and a Vite SVG. Confirm original authorship, source and redistribution rights asset by asset. Remove or replace anything without adequate rights before general redistribution. User-uploaded media and third-party branding require separate permission.

# wandres.dev

| Carpeta            | Qué es                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| `apps/web/`        | Sitio de Astro (incluye el curriculum en `src/curriculum/`)            |
| `infra/`           | OpenTofu de Cloudflare                                                 |

Cada carpeta tiene su `justfile` y su `.gitlab-ci.yml`. El pipeline raíz corre la detección de secretos, SAST y
la clasificación de riesgo del MR, y dispara el pipeline de cada carpeta solo si cambió.


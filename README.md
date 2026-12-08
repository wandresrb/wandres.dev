# wandres.dev

| Carpeta            | Qué es                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| `apps/web/`        | Sitio de Astro (incluye el curriculum en `src/curriculum/`)            |
| `infra/`           | OpenTofu de Cloudflare                                                 |

Cada carpeta tiene su `justfile`. El CI vive en `.github/workflows/`:

| Workflow           | Cuándo corre                                    | Qué hace                                                          |
| ------------------ | ----------------------------------------------- | ----------------------------------------------------------------- |
| `ci.yml`           | Cada PR                                         | Clasifica el riesgo del PR y lo deja como etiqueta `riesgo:<nivel>` |
| `web.yml`          | PR y `main`, si cambió `apps/web/`              | Lint, tipos, tests, auditoría, ejercicios afectados y despliegue  |
| `web-revertir.yml` | A mano                                          | `wrangler rollback` de producción                                 |
| `infra.yml`        | PR y `main`, si cambió `infra/`                 | `fmt`/`validate`, `plan` y, con aprobación, `apply`               |

La detección de secretos la hacen el *secret scanning* con *push protection* de GitHub y el hook local de
gitleaks (`just --justfile apps/web/justfile hooks`). El análisis estático lo hace CodeQL.

Producción (`wandres.dev` y `tofu apply`) se despliega solo desde `main` y pasa por un *environment* de GitHub
que pide aprobación.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md). Los fallos de seguridad se reportan como dice [SECURITY.md](SECURITY.md).

## Licencia

- **Código** (todo el repo salvo lo de abajo): [GNU AGPL-3.0](LICENSE). Si modificas el código y lo ofreces como
  servicio en red, tienes que publicar tus cambios con la misma licencia.
- **Contenido** (`apps/web/src/content/`, las lecciones): [CC BY-SA 4.0](apps/web/src/content/LICENSE). Puedes
  copiarlo y adaptarlo, citando a wandres.dev y compartiendo tus versiones con la misma licencia.

Las lecciones se generaron con Claude (Anthropic) bajo la dirección, selección y revisión de William Rodríguez.

Algunas dependencias tienen licencias propias que no son de código abierto: [GSAP](https://gsap.com/standard-license)
y [Remotion](https://www.remotion.dev/license) (gratis para personas y equipos de hasta 3 personas).

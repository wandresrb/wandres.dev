# Infraestructura de Cloudflare (OpenTofu)

Cada recurso tiene una sola herramienta dueña.

## Qué crea cada herramienta

| Recurso                                                                                                                            | Dueño                                                             | Dónde                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------- |
| D1 `wandres-prod`, `wandres-preview` (API)                                                                                         | OpenTofu                                                          | `storage.tf`                                              |
| R2 `wandres-buildcache-{prod,preview}` (sccache del CI; todavía sin uso)                                                           | OpenTofu                                                          | `storage.tf`                                              |
| R2 `wandres-tofu-state` (este estado)                                                                                              | OpenTofu, tras crearlo a mano una vez                             | `storage.tf`                                              |
| Turnstile «wandres sign-in» y «wandres sign-in preview»                                                                            | OpenTofu                                                          | `auth.tf`                                                 |
| Email Routing `hola@wandres.dev`                                                                                                   | OpenTofu                                                          | `email.tf`                                                |
| Web Analytics de `wandres.dev`                                                                                                     | OpenTofu                                                          | `analytics.tf`                                            |
| Health checks de staging y notificaciones por correo (SLOs, issue 28)                                                              | OpenTofu; los health checks solo con `health_checks_enabled` (plan Pro) | `monitoring.tf`                                           |
| Worker `wandres-dev` (web y API, ADR 0001), sus rutas, los custom domains, los Durable Objects                                     | wrangler                                                          | `apps/web/wrangler.toml`                                  |
| Migraciones de D1                                                                                                                  | wrangler: staging las aplica en `deploy:preview`; producción solo con Promover (ADR 0004) | `apps/web/migrations` |
| Secretos de los Workers                                                                                                            | `wrangler secret put` / `wrangler preview base-config secret put` | fuera del repo                                            |
| Rate limiting y datasets de Analytics Engine                                                                                       | wrangler (son enteros y nombres en el config, no recursos)        | `apps/web/wrangler.toml`                                  |

La D1 `wandres-content-*` y los buckets `wandres-content-*`/`wandres-private-*` ya no los administra OpenTofu (bloques `removed`); el contenido de los ejercicios sale del build de la web.

Los ids que crea OpenTofu se copian a `wrangler.toml`. `tofu output` los muestra.

## Lo que no maneja OpenTofu (y por qué)

El proveedor de Cloudflare (5.27) no tiene recurso para estas cosas, así que se configuran una vez en
el panel y quedan documentadas aquí:

- **Workers Builds.** Es la conexión de cada Worker con GitHub; se configura en el panel. Cloudflare solo
  permite un trigger por Worker (ADR 0004): `wandres-dev` tiene uno, rama `main`, que
  corre `bun run deploy:preview` y despliega **staging** (`main-wandres-dev.wandresrb.workers.dev`, con los
  bindings de `[previews]`). En el trigger de la web, la
  variable `PUBLIC_TURNSTILE_SITE_KEY` es el output `turnstile_preview_site_key`.

  Las rutas del trigger (`path_includes` / `path_excludes`) deben coincidir con `scripts/worker-paths.sh`, la
  fuente de verdad en el repo, que también usa «Staging en verde» en `promote.yml`. Si cambias uno, cambia el otro.

  **Producción no pasa por Workers Builds.** La despliega el workflow Promover
  (`.github/workflows/promote.yml`) con `wrangler deploy`, en el environment `production` de GitHub (solo
  `main`; sin revisores) y el secreto `CLOUDFLARE_API_TOKEN` de ese environment.
- **Dominio de envío de Email Service.** Se verificó `wandres.dev` para el binding `EMAIL`. El
  recurso `cloudflare_email_sending_subdomain` existe, pero la sesión actual no puede leer su id para
  importarlo.
- **GitHub Apps y apps OAuth de GitHub y GitLab.** No son de Cloudflare.
- **Valores de los secretos.** No se guardan en el repo ni en el estado.

Lo que creaba `r2.sh` ya está aquí: `wandres-buildcache-*` en `storage.tf`.

## Token

OpenTofu ya no usa este token en GitLab: tiene el suyo (ver «Token de infra», en «CI»). Un solo token de cuenta, `wandres-ci`, para OpenTofu en GitHub. Se guarda en Proton Pass
(vault `developer`) y en el secreto `CLOUDFLARE_API_TOKEN` de los environments `production` y `staging` de GitHub. Sus permisos:

| Nivel              | Permiso             | Acceso | Para                                                                                                  |
| ------------------ | ------------------- | ------ | ----------------------------------------------------------------------------------------------------- |
| Account            | D1                  | Edit   | `storage.tf`                                                                                          |
| Account            | Workers R2 Storage  | Edit   | `storage.tf` y el estado (sus llaves S3 salen del mismo token)                                         |
| Account            | Turnstile           | Edit   | `auth.tf`                                                                                             |
| Account            | Account Settings    | Read   | `analytics.tf` (solo se importa; cambiarlo pediría Write)                                             |
| Account            | Workers Scripts     | Edit   | `promote.yml`: `wrangler deploy` de `wandres-dev`                                                     |
| Zone `wandres.dev` | Workers Routes      | Edit   | `promote.yml`: la ruta `wandres.dev` de la web                                                        |
| Zone `wandres.dev` | Email Routing Rules | Edit   | `email.tf`                                                                                            |
| Zone `wandres.dev` | Zone                | Read   | el chequeo de la zona en `main.tf`                                                                    |
| Account            | Notifications       | Edit   | `monitoring.tf` (falta en el token de hoy)                                                            |
| Zone `wandres.dev` | Health Checks       | Edit   | `monitoring.tf`, solo con `health_checks_enabled` (falta en el token de hoy)                          |

Los permisos de D1, R2, Turnstile, Account Settings, Email Routing y Zone Read están en uso hoy; los dos de
`promote.yml` (Workers Scripts Edit, que ya está en el token de hoy, y Workers Routes Edit) los pide el
diseño del ADR 0004 y **no se pudieron confirmar** sin desplegar. Pueden faltar otros: `wrangler deploy` también toca los Durable
Objects y sus migraciones, la ruta personalizada `wandres.dev` (`custom_domain = true`, que puede pedir
DNS Edit en la zona) y los Workers de previews. El primer Promover los revela; se amplía el token y se relanza.
Al desplegar, wrangler no lee ni cambia los secretos de los Workers: viven en Cloudflare.

Las llaves S3 del estado son el id del token y el SHA-256 de su valor
([R2: tokens](https://developers.cloudflare.com/r2/api/tokens/)). `infra.yml` las calcula al correr.

## Runners propios

Todo el CI corre en runners propios, sin runners de GitHub de pago. Los workflows no instalan
herramientas del sistema: las comprueban (`command -v …`) y fallan con un mensaje claro si faltan, así que
las instala quien administra la máquina. Etiquetas: `[self-hosted, Linux, X64, fedora]` para
`home-server`.

### `home-server` (Linux)

Corre `web.yml`, `api.yml` y `claude-review.yml`. Tiene que tener instalado:

| Herramienta             | Para                                                                                 | Comprobar                                             |
| ----------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `gh`                    | `infra.yml` (API de GitHub)                                                          | `gh --version`                                        |
| `jq`                    | `infra.yml`                                                                          | `jq --version`                                        |

Bun lo instala `oven-sh/setup-bun` en cada job. Comprobar todo de una vez, en la máquina
del runner (con el mismo usuario que lo ejecuta, porque el `PATH` puede cambiar de un usuario a otro):

```sh
for t in gh jq; do command -v "$t" >/dev/null && echo "ok  $t" || echo "FALTA $t"; done
```

### Environments de GitHub

Los secretos y variables de despliegue viven en environments limitados a ramas o tags («Selected branches and tags»), no a nivel de repo. El plan Pro no ofrece revisores requeridos en repos privados: la barrera es la rama. Solo `CLAUDE_CODE_OAUTH_TOKEN` queda a nivel de repo, porque Claude review corre en los PR; un PR puede modificar un workflow y leer cualquier secreto de repo, y los de un environment limitado a `main` no. `CLOUDFLARE_ACCOUNT_ID` sigue como variable de repo: no es secreto.

**`production`** (`main`). Lo usan `promote.yml` e `infra.yml` (`tofu`).

| En el environment                | Qué es                                                                                       |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| secreto `CLOUDFLARE_API_TOKEN`   | OpenTofu y migraciones de producción (D1 Edit) (token `wandres-ci`) |
| secreto `TOFU_STATE_PASSPHRASE`  | passphrase del estado de OpenTofu                                                            |
| secreto `ASTRO_KEY`              | clave de cifrado de los server islands de la web (`bunx astro create-key`); `promote.yml` la pasa al build |
| secreto `PUBLISH_TOKEN`          | `POST /api/practice/versions` de la API de la web; valor de prod                              |
| variable `PUBLIC_TURNSTILE_SITE_KEY` | la clave del widget «wandres sign-in» (output `turnstile_site_key`); `promote.yml` la pasa al build de la web |
| variable `API_URL`               | `https://wandres.dev` (`https://host` sin ruta ni barra final)                               |

**`staging`** (`main`). Lo usa `ejercicios.yml`.

| En el environment                | Qué es                                                                                       |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| secreto `PUBLISH_TOKEN`          | valor de preview                                                                             |
| variable `API_URL`               | `https://main-wandres-dev.wandresrb.workers.dev`                                             |

**`release`**: la firma del Mac, solo tags; sin cambios.

`PUBLISH_TOKEN` se crea con `openssl rand -hex 32`, uno por entorno; es el mismo valor que el secreto `PUBLISH_TOKEN` del Worker en ese entorno. `gh secret list --env <env>` y `gh variable list --env <env>` muestran los nombres, nunca los valores.

## Arranque (una vez)

1. Crear el bucket del estado: `bunx wrangler r2 bucket create wandres-tofu-state`.
2. Generar la passphrase del estado y guardarla en Proton Pass. Sin ella el estado no se puede leer.
3. El primer PR que toca `infra/` muestra el plan: solo «import», ningún «create» ni «destroy». Al
   mergear, el CI aplica las importaciones.

## CI

El CI de GitLab (`.gitlab-ci.yml`) corre OpenTofu con la imagen oficial `ghcr.io/opentofu/opentofu`, fijada por versión
y digest; la versión tiene que coincidir con `.opentofu-version` (`just validar` lo comprueba). Los jobs solo llaman a
las recetas de `justfile`, que también se corren en local. Nadie corre `apply` fuera del job `aplicar`, y el merge no
aplica. Hasta esta migración lo hacía `.github/workflows/infra.yml` del monorepo, con los mismos pasos.

| Job       | Cuándo                     | Qué hace                                                                                                   |
| --------- | -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `validar` | MR y `main`                | `just validar`: `fmt -check`, `init -backend=false` y `validate`, sin credenciales ni estado                |
| `plan`    | MR y `main`                | `just plan`: `init` con el estado y `plan -out=infra.tfplan`. Deja como artefacto el plan (cifrado), `plan.txt` (su salida legible) y `plan.exitcode` |
| `aplicar` | `main`, a mano             | `just aplicar`: aplica **ese** plan guardado del mismo pipeline. Si el plan no tenía cambios, no hace nada  |

`plan` y `aplicar` usan el environment `production`; `plan` con `action: prepare`, así que no cuenta como despliegue.
`aplicar` tiene `resource_group: infra` (un apply a la vez, además del lock del backend).

**Las variables son protegidas**, así que solo llegan a pipelines de ramas protegidas (`main`). En un MR desde una rama
sin proteger, `plan` dice que faltan y sale bien, sin fallar el pipeline: el plan real se lee en el pipeline de `main`
después del merge, y `aplicar` se lanza desde ese mismo pipeline. Es a propósito: un MR puede cambiar el CI y leer
cualquier variable que le llegue.

Prácticas que sigue:

- **Plan revisado antes de aplicar.** El plan Free no tiene environments protegidos ni aprobaciones de despliegue,
  así que la aprobación es leer `plan.txt` (artefacto «plan de OpenTofu» del job `plan`) antes de lanzar `aplicar`,
  como recomienda [OpenTofu](https://opentofu.org/docs/intro/core-workflow/). Solo quien puede hacer merge a `main`
  puede lanzar un job manual de `main`.
- **El apply aplica el plan guardado,** nunca un `apply -auto-approve` sin plan. Si el estado cambió desde el plan,
  OpenTofu lo rechaza por viejo; se relanza el pipeline.
- **Versiones fijas:** OpenTofu en `.opentofu-version` y en la imagen; el proveedor y sus hashes en
  `.terraform.lock.hcl`, con `-lockfile=readonly`.
- **Secretos:**
  - Las variables son protegidas y enmascaradas. Las recetas no imprimen el token ni la llave S3 derivada.
  - El estado y los planes van cifrados con la passphrase, también el `infra.tfplan` del artefacto. Los artefactos
    solo los ven quienes tienen rol Developer o más (`artifacts:access: developer`) y vencen en una semana.
  - Cloudflare no acepta tokens federados por OIDC, así que el token es de larga vida: tiene vencimiento y permisos
    mínimos.

### Token

OpenTofu usa el `CLOUDFLARE_API_TOKEN` del grupo (`wandres-ci`), el mismo de los deploys, igual que el workflow de
GitHub. Ya tiene los permisos que piden los `.tf`: D1, Workers R2 Storage, Turnstile y Account Settings en la cuenta, y
Email Routing Rules y Zone en `wandres.dev`. Las llaves S3 del estado se derivan de ese token
(`/accounts/<cuenta>/tokens/verify` y su SHA-256).

### Variables (solo falta una, la crea William)

| Variable                     | Dónde                         | Qué es                                                                 |
| ---------------------------- | ----------------------------- | ---------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`       | grupo `wandres.dev`, ya existe | el token `wandres-ci`                                                 |
| `TOFU_STATE_PASSPHRASE`      | proyecto `infra`              | la passphrase del estado                                               |
| `CLOUDFLARE_ACCOUNT_ID`      | grupo `wandres.dev`, ya existe | la cuenta (no es secreta)                                             |

**`TOFU_STATE_PASSPHRASE` tiene que ser la misma que se usó en GitHub** (secreto `TOFU_STATE_PASSPHRASE` del
environment `production`, copia en Proton Pass `wandres.dev tofu-state`). El estado de `wandres-tofu-state` está
cifrado con ella: con otra, `tofu init` y `plan` no lo pueden leer.

Cada valor se lee de stdin sin eco, así no queda en el historial del shell. Desde la raíz del clon de `infra`:

```sh
read -rs valor && printf '%s' "$valor" | glab variable set TOFU_STATE_PASSPHRASE --masked --protected --raw; unset valor
glab variable list
```

`--raw` evita que GitLab expanda un `$` del valor. Para enmascarar, GitLab pide al menos 8 caracteres y un formato
concreto; si rechaza `--masked` por la passphrase, no se guarda sin enmascarar: cambiarla exige volver a cifrar el
estado y se decide aparte. `glab variable list` muestra los nombres y las banderas, nunca los valores.

## Cambios

- **Recurso nuevo:** se agrega aquí, se abre un PR y se lee el plan. Después de mergear, su id va a
  `wrangler.toml`.
- **Borrar una base o un bucket:** exige quitar a propósito `prevent_destroy` en el mismo PR.

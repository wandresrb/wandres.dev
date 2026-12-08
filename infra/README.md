# Infraestructura de Cloudflare (OpenTofu)

Cada recurso tiene una sola herramienta dueña.

## Qué crea cada herramienta

| Recurso                                                                              | Dueño                                                                   | Dónde                    |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ------------------------ |
| D1 `wandres-prod` (API)                                                              | OpenTofu                                                                | `storage.tf`             |
| R2 `wandres-buildcache-prod` (sccache del CI; todavía sin uso)                       | OpenTofu                                                                | `storage.tf`             |
| R2 `wandres-tofu-state` (este estado)                                                | OpenTofu, tras crearlo a mano una vez                                   | `storage.tf`             |
| Turnstile «wandres sign-in»                                                          | OpenTofu                                                                | `auth.tf`                |
| Email Routing `hola@wandres.dev`                                                     | OpenTofu                                                                | `email.tf`               |
| Web Analytics de `wandres.dev`                                                       | OpenTofu                                                                | `analytics.tf`           |
| Health checks de `wandres.dev` y notificaciones por correo (SLOs, issue 28)          | OpenTofu; los health checks solo con `health_checks_enabled` (plan Pro) | `monitoring.tf`          |
| Worker `wandres-dev` (web y API, ADR 0001), sus rutas, los custom domains, los Durable Objects | wrangler                                                       | `apps/web/wrangler.toml` |
| Migraciones de D1                                                                    | wrangler, en `just desplegar-produccion`                                | `apps/web/migrations`    |
| Secretos de los Workers                                                              | `wrangler secret put`                                                   | fuera del repo           |
| Rate limiting y datasets de Analytics Engine                                         | wrangler (son enteros y nombres en el config, no recursos)              | `apps/web/wrangler.toml` |

La D1 `wandres-content-*` y los buckets `wandres-content-*`/`wandres-private-*` ya no los administra OpenTofu (bloques `removed`); el contenido de los ejercicios sale del build de la web.

Los ids que crea OpenTofu se copian a `wrangler.toml`. `tofu output` los muestra.

## Lo que no maneja OpenTofu (y por qué)

El proveedor de Cloudflare (5.27) no tiene recurso para estas cosas, así que se configuran una vez en
el panel y quedan documentadas aquí:

- **Despliegue del Worker.** Lo hace `.github/workflows/web.yml` con `wrangler deploy` (job `desplegar-produccion`),
  en el environment `production` de GitHub, con aprobación. No hay trigger de Workers Builds.
- **Dominio de envío de Email Service.** Se verificó `wandres.dev` para el binding `EMAIL`. El
  recurso `cloudflare_email_sending_subdomain` existe, pero la sesión actual no puede leer su id para
  importarlo.
- **GitHub Apps y apps OAuth de GitHub y GitLab.** No son de Cloudflare.
- **Valores de los secretos.** No se guardan en el repo ni en el estado.

## Token

Un solo token de cuenta, `wandres-ci`, para OpenTofu y los deploys en GitHub. Se guarda en Proton Pass
(vault `developer`) y en el secreto `CLOUDFLARE_API_TOKEN` de los environments `production`, `infra-plan` e `infra-produccion` de GitHub. Sus permisos:

| Nivel              | Permiso             | Acceso | Para                                                                                                  |
| ------------------ | ------------------- | ------ | ----------------------------------------------------------------------------------------------------- |
| Account            | D1                  | Edit   | `storage.tf`                                                                                          |
| Account            | Workers R2 Storage  | Edit   | `storage.tf` y el estado (sus llaves S3 salen del mismo token)                                         |
| Account            | Turnstile           | Edit   | `auth.tf`                                                                                             |
| Account            | Account Settings    | Read   | `analytics.tf` (solo se importa; cambiarlo pediría Write)                                             |
| Account            | Workers Scripts     | Edit   | `web.yml`: `wrangler deploy` de `wandres-dev`                                                         |
| Zone `wandres.dev` | Workers Routes      | Edit   | `web.yml`: la ruta `wandres.dev` de la web                                                            |
| Zone `wandres.dev` | Email Routing Rules | Edit   | `email.tf`                                                                                            |
| Zone `wandres.dev` | Zone                | Read   | el chequeo de la zona en `main.tf`                                                                    |
| Account            | Notifications       | Edit   | `monitoring.tf` (falta en el token de hoy)                                                            |
| Zone `wandres.dev` | Health Checks       | Edit   | `monitoring.tf`, solo con `health_checks_enabled` (falta en el token de hoy)                          |

Los permisos de D1, R2, Turnstile, Account Settings, Email Routing y Zone Read están en uso hoy. `wrangler deploy`
también toca los Durable Objects y sus migraciones y la ruta personalizada `wandres.dev` (`custom_domain = true`, que
puede pedir DNS Edit en la zona): si un deploy falla por permisos, se amplía el token y se relanza. Al desplegar,
wrangler no lee ni cambia los secretos de los Workers: viven en Cloudflare.

Las llaves S3 del estado son el id del token y el SHA-256 de su valor
([R2: tokens](https://developers.cloudflare.com/r2/api/tokens/)). `scripts/credenciales.sh` las calcula al correr.

## Environments de GitHub

Los secretos y variables de despliegue viven en environments limitados a `main`, nunca a nivel de repo: un PR puede
modificar un workflow y leer cualquier secreto de repo, y los de un environment limitado a `main` no.

**`production`** (`main`, con aprobación). Lo usan `web.yml` y `web-revertir.yml`.

| En el environment                    | Qué es                                                                              |
| ------------------------------------ | ----------------------------------------------------------------------------------- |
| secreto `CLOUDFLARE_API_TOKEN`       | el token `wandres-ci`                                                               |
| secreto `CLOUDFLARE_ACCOUNT_ID`      | la cuenta (no es secreta)                                                           |
| secreto `ASTRO_KEY`                  | clave de cifrado de los server islands de la web (`bunx astro create-key`)          |
| variable `PUBLIC_TURNSTILE_SITE_KEY` | la clave del widget «wandres sign-in» (output `turnstile_site_key`)                 |

`infra-plan` e `infra-produccion` están en «CI», más abajo. `gh secret list --env <env>` y `gh variable list --env <env>`
muestran los nombres, nunca los valores.

## Arranque (una vez)

1. Crear el bucket del estado: `bunx wrangler r2 bucket create wandres-tofu-state`.
2. Generar la passphrase del estado y guardarla en Proton Pass. Sin ella el estado no se puede leer.
3. El primer PR que toca `infra/` muestra el plan: solo «import», ningún «create» ni «destroy». Al
   mergear, el CI aplica las importaciones.

## CI

`.github/workflows/infra.yml` corre OpenTofu con la imagen oficial `ghcr.io/opentofu/opentofu`, fijada por versión y
digest; la versión tiene que coincidir con `.opentofu-version` (`just validar` lo comprueba). Los jobs solo llaman a las
recetas de `justfile`, que también se corren en local. Nadie corre `apply` fuera del job `aplicar`.

| Job       | Cuándo                         | Qué hace                                                                                                   |
| --------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `validar` | PR y `main`, si cambió `infra/` | `just validar`: `fmt -check`, `init -backend=false` y `validate`, sin credenciales ni estado                |
| `plan`    | `main`                         | `just plan`: `init` con el estado y `plan -out=infra.tfplan`. Deja como artefacto el plan (cifrado) y `plan.exitcode`; la salida legible va al resumen del job |
| `aplicar` | `main`, con aprobación          | `just aplicar`: aplica **ese** plan guardado del mismo run. Solo existe si el plan tiene cambios            |

**Los PRs no reciben secretos.** `plan` usa el environment `infra-plan` y `aplicar` el environment `infra-produccion`,
los dos limitados a `main`. Es a propósito: un PR puede cambiar el workflow y leer cualquier secreto que le llegue. El
plan real se lee en el run de `main` después del merge, y `aplicar` espera ahí la aprobación.

Prácticas que sigue:

- **Plan revisado antes de aplicar.** `infra-produccion` exige un revisor: se lee el plan en el resumen del job `plan`
  y después se aprueba `aplicar`, como recomienda [OpenTofu](https://opentofu.org/docs/intro/core-workflow/).
- **El apply aplica el plan guardado,** nunca un `apply -auto-approve` sin plan. Si el estado cambió desde el plan,
  OpenTofu lo rechaza por viejo; se relanza el run.
- **Un apply a la vez:** `concurrency: infra`, además del lock del backend.
- **Versiones fijas:** OpenTofu en `.opentofu-version` y en la imagen; el proveedor y sus hashes en
  `.terraform.lock.hcl`, con `-lockfile=readonly`.
- **Secretos:**
  - Las recetas no imprimen el token ni la llave S3 derivada, y GitHub enmascara los secretos en los logs.
  - El repo es público: los logs, los resúmenes y los artefactos también. El estado y los planes van cifrados con la
    passphrase, también el `infra.tfplan` del artefacto, que vence en una semana. `plan.txt` no se sube; su contenido
    va al resumen con los valores sensibles ya ocultos por OpenTofu.
  - Cloudflare no acepta tokens federados por OIDC, así que el token es de larga vida: tiene vencimiento y permisos
    mínimos.

### Token

OpenTofu usa el token `wandres-ci`, el mismo de los deploys. Ya tiene los permisos que piden los `.tf`: D1, Workers R2
Storage, Turnstile y Account Settings en la cuenta, y Email Routing Rules y Zone en `wandres.dev`. Las llaves S3 del
estado se derivan de ese token (`/accounts/<cuenta>/tokens/verify` y su SHA-256).

### Secretos

| Secreto                 | Environments                    | Qué es                                   |
| ----------------------- | ------------------------------- | ---------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | `infra-plan`, `infra-produccion` | el token `wandres-ci`                    |
| `CLOUDFLARE_ACCOUNT_ID` | `infra-plan`, `infra-produccion` | la cuenta (no es secreta)                |
| `TOFU_STATE_PASSPHRASE` | `infra-plan`, `infra-produccion` | la passphrase del estado                 |

**`TOFU_STATE_PASSPHRASE` tiene que ser la de siempre** (copia en Proton Pass `wandres.dev tofu-state`). El estado de
`wandres-tofu-state` está cifrado con ella: con otra, `tofu init` y `plan` no lo pueden leer.

`gh secret set` lee el valor de stdin sin eco, así no queda en el historial del shell:

```sh
gh secret set TOFU_STATE_PASSPHRASE --env infra-plan
gh secret set TOFU_STATE_PASSPHRASE --env infra-produccion
gh secret list --env infra-plan
```

## Cambios

- **Recurso nuevo:** se agrega aquí, se abre un PR y se lee el plan. Después de mergear, su id va a
  `wrangler.toml`.
- **Borrar una base o un bucket:** exige quitar a propósito `prevent_destroy` en el mismo PR.

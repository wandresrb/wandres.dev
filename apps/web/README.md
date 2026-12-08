# Web

## Hooks locales

`just hooks` instala `pre-commit` y `pre-push` en el directorio de hooks de git. Se instalan en el `.git` común, así que valen para todos los worktrees del clon (y fallan en las ramas que aún no tengan estas recetas). Para probarlos solo en un worktree: `git -c core.hooksPath=<carpeta con pre-commit y pre-push> commit`. No usan husky ni dependencias nuevas: cada hook solo llama a una receta de `just`.

- `just hook-commit` (pre-commit, unos segundos): `prettier --check` y `eslint` de los archivos staged, y `gitleaks git --staged` para secretos. Necesita gitleaks (versión probada 8.30.1): `brew install gitleaks`. Si falta, el hook falla con ese aviso; no baja binarios.
- `just hook-push` (pre-push): baja los datos de curriculum, corre los tipos y después `just test` completo, porque filtrar los tests por lo tocado es frágil. Si `astro check` se cae por el módulo nativo (@emnapi), usa `tsc --noEmit` y lo avisa. Como `tsc` no entiende los `.astro`, ignora esos imports y solo cuenta los errores de archivos cambiados frente a `origin/main`.

Para saltarse un hook en una emergencia: `git commit --no-verify` o `git push --no-verify`. CI repite todo.

Cómo comprobar que bloquea:

```sh
printf 'export const x   =   1\n' > src/lib/roto.ts
git add src/lib/roto.ts
git commit -m "prueba"   # falla: prettier marca src/lib/roto.ts
bunx prettier --write src/lib/roto.ts
git add src/lib/roto.ts
git commit -m "prueba"   # pasa
```

## Despliegue

`.github/workflows/web.yml` corre en cada PR y en `main`, solo si cambió `apps/web/`:

- PR: `lint` (con caché de eslint y prettier), `tipos`, `test (lib|ui|api)`, `test-escenas` (solo si cambian `src/lib/study/escenas`, `src/lib/caracteres` o las dependencias), `auditoria`, `invalida`, `versiones` y `detectar`. `detectar` arma una matriz con los ejercicios afectados por runner y `validar` los valida en paralelo dentro de la imagen de cada runner (`WANDRES_PARALELO_<LENGUAJE>` nodos por lenguaje).
- `main`: `desplegar-produccion` espera la aprobación del environment `production` y le sigue `humo-produccion`.

Los secretos (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `ASTRO_KEY`) y la variable `PUBLIC_TURNSTILE_SITE_KEY` viven en el environment `production` de GitHub. Los PRs no los reciben.

## Humo y rollback

Después de cada deploy corre un humo: solo peticiones GET, sin credenciales. `humo-produccion` va tras `desplegar-produccion`. Para probarlo en local:

```sh
just humo <url>
```

Necesita `curl` y `jq`. Si falla, el job falla y el workflow avisa.

### Revertir producción

El workflow manual `web-revertir` (solo desde `main`) ejecuta `wrangler rollback` sobre wandres.dev con los secretos del environment `production`, así que también pide aprobación. No depende de ningún deploy: se puede lanzar aunque el deploy haya fallado.

1. Mira las versiones con `bunx wrangler versions list` (o el panel de Cloudflare).
2. En GitHub, Actions → `web-revertir` → _Run workflow_ sobre `main`, o `gh workflow run web-revertir.yml -f version_id=<id>`. Sin `version_id` vuelve a la anterior.
3. Verifica con `just humo https://wandres.dev`.

En local es la misma receta: `just revertir-produccion [version-id]`. Un rollback no revierte migraciones de D1 ni secretos: si el deploy trajo una migración, valora su compatibilidad hacia atrás antes de revertir.

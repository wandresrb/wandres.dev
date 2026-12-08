# API de wandres.dev ((`@api/*`))

La librería del servidor (ADR 0001): sus handlers se montan como endpoints de Astro en el Worker
`wandres-dev` (`apps/web/src/pages/api`) y atienden a la web y a
desktop:

- `/api/auth/*`: Better Auth, con login social, magic link y OAuth para desktop.
- el resto de `/api/*`: progreso, repaso, GitHub App y `/api/live`.

Sus migraciones de D1 están en `migrations/` y las aplica el Worker de la web. El contrato está en
[`openapi.yaml`](openapi.yaml).

```sh
bun run check      # tipos
bun run test       # tests (bun:test, D1 sobre SQLite)
```

Las preguntas de las lecciones se corrigen con el índice de contenido que publica el deploy de la
web en el bucket PRIVATE (`src/content-index.ts`). La API no lee las lecciones y no se redespliega
cuando cambian.

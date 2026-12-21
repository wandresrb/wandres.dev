## Ejercicios y `problema.yaml`

Cada ejercicio vive en `exercises/<id>/` y su `problema.yaml` declara id, versión, conceptos, interfaz, perfiles y variantes. El build calcula la versión de cada ejercicio (`src/lib/ejercicios/version.ts`) y la registra en `versiones.json`.

### El registro de versiones (`versiones.json`)

`versiones.json` guarda, por hash de versión, lo que la web necesita saber de esa versión aunque el ejercicio cambie después: problema, partes con su hash, runner, conceptos, variantes con su forma, tarea, tipo, título y las entradas `invalida` que declaraba. Solo se agrega: lo que ya está no se borra ni se cambia.

- `just versiones` agrega la versión vigente de cada ejercicio que falta y regenera `src/api/exercise-catalog.generated.json`, el catálogo que usa la API. Hay que correrlo y commitear los dos archivos al cambiar un ejercicio.
- `just versiones-check` falla si falta una versión vigente, si una entrada cambiaría o si el catálogo está desactualizado.
- En los MR, el job `versiones` (`just versiones-base <base>`) compara con `$CI_MERGE_REQUEST_DIFF_BASE_SHA` y falla si desaparece o cambia una entrada que ya estaba.

### Invalidar una parte (`invalida`)

Se usa cuando una parte ya publicada es defectuosa: los tests aprobaban soluciones malas (`casos-publicos`, `casos-ocultos`) o el enunciado era ambiguo (`enunciado`). El MR publica la parte corregida y declara inválida la anterior en el mismo `problema.yaml`:

```yaml
invalida:
  - { parte: casos-publicos, hash: <64 hex>, motivo: casos-incompletos }
  - { parte: enunciado@b, hash: <64 hex>, motivo: enunciado-ambiguo }
```

- `parte`: `casos-publicos` o `casos-ocultos`, con `motivo: casos-incompletos`; o `enunciado`, con `motivo: enunciado-ambiguo`. Con `@<variante>` si la parte es de una variante declarada en `variantes`.
- `hash`: el de la parte defectuosa, tomado de `partes` de una versión anterior del mismo problema en `versiones.json`. La parte corregida va en la misma versión, con otro hash. `just versiones` y `just versiones-check` fallan si ese hash no es parte de ninguna versión anterior del problema en el registro.
- Solo esas tres claves. La nota interna del autor va en el mensaje del commit, nunca en el contenido, que es público.
- Una entrada que ya está en `main` no se borra ni se cambia: quitarla no devuelve el dominio al alumno y lo publicado no se edita.

Flujo:

1. El MR que corrige la parte agrega la entrada de `invalida` con el hash publicado.
2. Con `casos-incompletos`, la solución mala que pasaba se agrega como equivocada en `exercises/<id>/autor/<lenguaje>/equivocadas/`. `just validar <id>` prueba así que los tests corregidos la rechazan.
3. `just versiones` registra la versión corregida con su `invalida`. La versión anterior queda invalidada en el catálogo generado: desaparece de las alternativas y la web recalcula la maestría de quien la usó (cron de `worker.ts`). La fecha de la invalidación es la de registro de esa entrada.

En los MR, el job `invalida` (`just invalida <base>`, desde `apps/web`, con `scripts/ejercicios/invalida.ts`) compara con `$CI_MERGE_REQUEST_DIFF_BASE_SHA` y falla si desaparece o cambia una entrada de `invalida` que ya estaba, o si el MR agrega una de `casos-*` sin agregar también una equivocada en `autor/` del mismo ejercicio.

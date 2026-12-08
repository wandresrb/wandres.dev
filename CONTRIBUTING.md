# Contribuir a wandres.dev

## Antes de empezar

- Para cambios grandes, abre primero un issue y cuenta qué quieres hacer.
- Los fallos de seguridad no van en issues: lee [SECURITY.md](SECURITY.md).

## En local

Necesitas [Bun](https://bun.sh) 1.4.2 y [just](https://just.systems). Para el hook de commit, también
[gitleaks](https://github.com/gitleaks/gitleaks).

```sh
cd apps/web
bun install
just hooks   # instala los hooks de commit y push
just check   # lint y tipos
just test
```

Para la infraestructura, `cd infra && just validar` (necesita OpenTofu en la versión de `.opentofu-version`).

## Pull requests

1. Haz un fork y una rama desde `main`.
2. Firma cada commit con el [Developer Certificate of Origin](https://developercertificate.org):
   `git commit -s`. Así certificas que tienes derecho a aportar ese cambio con la licencia del repo. Un check
   del PR lo comprueba.
3. Rellena la plantilla del PR: qué cambia, riesgo, cómo se probó y cómo se revierte.

## Licencia de tus aportes

Lo que aportes queda bajo la licencia de la parte que tocas: AGPL-3.0 para el código y CC BY-SA 4.0 para
`apps/web/src/content/`.

set shell := ["bash", "-euo", "pipefail", "-c"]

gitleaks_version := "8.30.1"

default:
    @just --list --unsorted

check: lint tipos

lint:
    pnpm run lint

tipos:
    pnpm run check

# El build necesita ASTRO_KEY y PUBLIC_TURNSTILE_SITE_KEY del environment.
build:
    @for v in ASTRO_KEY PUBLIC_TURNSTILE_SITE_KEY; do [ -n "${!v:-}" ] || { echo "falta $v"; exit 1; }; done
    pnpm run build

# Producción: aplica las migraciones pendientes y despliega wandres.dev.
desplegar-produccion: build
    pnpm exec cf d1 migrations apply ef9dbf7d-0599-44bb-b9a3-61fba531c89f --dir migrations
    pnpm exec cf deploy

# Preview (rama dev): lo mismo que hace Workers Builds en cada push a dev.
# Necesita DATABASE_URL (Neon, rama dev) y ASTRO_KEY.
desplegar-preview:
    @for v in DATABASE_URL ASTRO_KEY; do [ -n "${!v:-}" ] || { echo "falta $v"; exit 1; }; done
    pnpm exec drizzle-kit migrate --config drizzle.neon.config.ts
    pnpm exec cf d1 migrations apply 98b81f8d-94d7-43c9-a074-0d30c74dbb6c --dir migrations
    PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA pnpm exec cf previews deploy --preview-name dev --secrets-file <(printf 'TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA\n')

# Producción: vuelve el Worker a `version` (ver `pnpm exec cf workers versions list --worker wandres-dev`).
revertir-produccion version:
    pnpm exec cf workers deployments create --worker wandres-dev --strategy percentage --versions '[{"version_id":"{{ version }}","percentage":100}]'

# Humo: solo GET y sin credenciales contra `url`. Reintenta por si el deploy aún se propaga.
humo url:
    #!/usr/bin/env bash
    set -euo pipefail
    base="{{ url }}"
    base="${base%/}"
    obtener() {
      curl --fail --silent --show-error --location --max-time 20 --retry 5 --retry-delay 6 --retry-all-errors "$base$1"
    }
    obtener / > /dev/null
    obtener /api/auth/.well-known/openid-configuration | jq -e '.issuer and .token_endpoint' > /dev/null
    echo "humo ok: $base"

# Instala los hooks de commit y push en el directorio de hooks de git (sirve también en un worktree).
hooks:
    #!/usr/bin/env bash
    set -euo pipefail
    dir=$(git rev-parse --git-path hooks)
    mkdir -p "$dir"
    printf '#!/usr/bin/env bash\nexec just --justfile "$(git rev-parse --show-toplevel)/justfile" hook-commit\n' > "$dir/pre-commit"
    printf '#!/usr/bin/env bash\nexec just --justfile "$(git rev-parse --show-toplevel)/justfile" hook-push\n' > "$dir/pre-push"
    chmod +x "$dir/pre-commit" "$dir/pre-push"
    echo "hooks installed in $dir"
    command -v gitleaks >/dev/null || echo "warning: gitleaks {{ gitleaks_version }} is missing; the commit hook requires it"

# Hook de commit: formato y lint de lo staged, y secretos en lo staged.
hook-commit:
    #!/usr/bin/env bash
    set -euo pipefail
    cd "$(git rev-parse --show-toplevel)"
    if ! command -v gitleaks >/dev/null; then
      echo "gitleaks is missing (tested version {{ gitleaks_version }}): https://github.com/gitleaks/gitleaks/releases/tag/v{{ gitleaks_version }}"
      exit 1
    fi
    files=()
    while IFS= read -r -d '' f; do files+=("$f"); done < <(git diff --cached --name-only --diff-filter=ACMR -z)
    if [ "${#files[@]}" -gt 0 ]; then
      pnpm exec prettier --check --ignore-unknown "${files[@]}"
      pnpm exec oxlint "${files[@]}"
    fi
    gitleaks git --staged --redact --no-banner .

# Hook de push: tipos.
hook-push:
    pnpm run check

services:
    podman compose up -d --wait

services-down:
    podman compose down

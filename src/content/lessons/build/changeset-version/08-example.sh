# Publica un adelanto canary por commit, sin gastar los changesets reales
pnpm changeset version --snapshot canary
pnpm changeset publish --tag canary

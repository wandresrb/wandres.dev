# Estrategia sin friccion: oxlint como filtro rapido en pre-commit
# y ESLint solo para las reglas type-aware que aun no cubre
npx oxlint@latest && npx eslint . --rulesdir ./reglas-type-aware

# cualquiera reproduce el repo entero desde un solo origen
git clone "$REPO" && cd repo
pnpm install --frozen-lockfile   # instala EXACTAMENTE el grafo del lockfile
pnpm -r build                    # construye todo desde una sola verdad

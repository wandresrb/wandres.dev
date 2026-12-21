# alguien edita a mano package.json y commitea SOLO eso
- "vite": "^6.0.0"
+ "vite": "^8.0.0"      # el lockfile sigue apuntando a 6.x

pnpm install --frozen-lockfile   # aborta: specifier ^8 frente a lockfile 6.x

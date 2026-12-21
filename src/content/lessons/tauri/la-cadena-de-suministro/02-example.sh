# en el frontend: el árbol completo, no lo que dice package.json
npm ls --all | wc -l

# en el core: lo mismo
cd src-tauri && cargo tree | wc -l

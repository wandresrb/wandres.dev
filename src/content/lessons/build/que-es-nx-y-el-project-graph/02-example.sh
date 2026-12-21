# Sin build system: ejecutas todo, siempre, en el orden que adivines
npm run build -w util && npm run build -w ui && npm run build -w web

# Con Nx: pides el objetivo y el grafo decide el orden y que saltarse
nx build web

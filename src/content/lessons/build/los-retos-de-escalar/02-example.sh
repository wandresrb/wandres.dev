pnpm -r run build          # 48s: construye los 40 paquetes
touch packages/utils/src/index.ts
pnpm -r run build          # 48s otra vez: reconstruye los 40, no solo utils

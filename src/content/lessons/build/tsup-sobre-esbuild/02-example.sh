# Un bundle a partir de un unico punto de entrada
tsup src/index.ts

# Varios formatos y declaraciones, todavia sin archivo de config
tsup src/index.ts --format esm,cjs --dts

# genera dist/index.js (ESM), dist/index.cjs (CJS) y los .d.ts
npx tsdown src/index.ts --format esm,cjs --dts

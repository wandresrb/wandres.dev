import { transform } from '@astrojs/compiler';

const { code, map, styles, scripts, hydratedComponents, diagnostics } =
  await transform(fuente, {
    filename: 'src/pages/index.astro',
    sourcemap: 'external',
  });

console.log(code);              // el modulo JS emitido
console.log(hydratedComponents); // islas detectadas para hidratar

// pruebas/tamano-importaciones.test.mjs
import { test } from 'node:test';
import assert from 'node:assert';
import { build } from 'esbuild';
import { brotliCompressSync } from 'node:zlib';

const limites = [
{ modulo: 'date-fns',            simbolo: 'format',        maxKB: 12 },
{ modulo: '@/componentes/Boton', simbolo: 'Boton',         maxKB: 4 },
{ modulo: '@/util/validacion',   simbolo: 'validarCorreo', maxKB: 3 },
];

for (const { modulo, simbolo, maxKB } of limites) {
test(`${simbolo} de ${modulo} cabe en ${maxKB} KB`, async () => {
    const r = await build({
      stdin: {
        contents: `import { ${simbolo} } from '${modulo}';\nglobalThis.__s = ${simbolo};`,
        resolveDir: process.cwd(),
        loader: 'ts',
      },
      bundle: true,
      minify: true,
      format: 'esm',
      target: 'es2022',
      write: false,
      logLevel: 'silent',
    });
    const kb = brotliCompressSync(r.outputFiles[0].contents).length / 1024;
    assert.ok(kb <= maxKB, `${simbolo}: ${kb.toFixed(1)} KB, límite ${maxKB} KB`);
});
}

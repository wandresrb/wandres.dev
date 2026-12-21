import { brotliCompressSync, constants } from 'node:zlib';
import { performance } from 'node:perf_hooks';

function curva(buffer, niveles = [1, 4, 5, 6, 9, 11]) {
  return niveles.map((nivel) => {
    const t0 = performance.now();
    const salida = brotliCompressSync(buffer, {
      params: { [constants.BROTLI_PARAM_QUALITY]: nivel },
    });
    const ms = performance.now() - t0;
    return {
      nivel,
      bytes: salida.length,
      ratio: +(buffer.length / salida.length).toFixed(2),
      ms: +ms.toFixed(1),
    };
  });
}

const muestra = Buffer.from(JSON.stringify(await obtenerRespuestaTipica()));
console.table(curva(muestra));

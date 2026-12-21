// Presupuesto de tamaño por punto de entrada. Determinista y rapido.
import { readFile, readdir, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const PRESUPUESTOS_KB = {
  'entrada-principal': 180,
  'entrada-panel': 120,
  'estilos': 60
};

async function medirDirectorio(directorio) {
  const ficheros = await readdir(directorio, { recursive: true });
  const medidas = [];
  for (const f of ficheros) {
    if (!/\.(js|css)$/.test(f)) continue;
    const ruta = join(directorio, f);
    if (!(await stat(ruta)).isFile()) continue;
    const contenido = await readFile(ruta);
    medidas.push({
      fichero: f,
      brutoKB: +(contenido.length / 1024).toFixed(1),
      comprimidoKB: +(gzipSync(contenido).length / 1024).toFixed(1)
    });
  }
  return medidas.sort((a, b) => b.comprimidoKB - a.comprimidoKB);
}

const medidas = await medirDirectorio('./dist');
console.table(medidas.slice(0, 25));

let falla = false;
for (const [prefijo, limite] of Object.entries(PRESUPUESTOS_KB)) {
  const total = medidas
    .filter(m => m.fichero.includes(prefijo))
    .reduce((s, m) => s + m.comprimidoKB, 0);
  const estado = total > limite ? 'EXCEDE' : 'ok';
  console.log(`${prefijo}: ${total.toFixed(1)} KB / ${limite} KB -> ${estado}`);
  if (total > limite) falla = true;
}
if (falla) process.exit(1);

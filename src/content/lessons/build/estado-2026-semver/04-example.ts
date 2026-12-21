// Rolldown como bundler autonomo: usable y estable, pero mas joven
// que Rollup en documentacion y ecosistema fuera de Vite
import { rolldown } from 'rolldown'

const bundle = await rolldown({ input: 'src/lib.ts' })
await bundle.write({ dir: 'dist', format: 'esm' })

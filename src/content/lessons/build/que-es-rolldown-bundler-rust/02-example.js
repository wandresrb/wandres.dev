// La API basica de Rolldown reproduce deliberadamente la de Rollup
import { rolldown } from 'rolldown'

const bundle = await rolldown({
  input: 'src/main.ts',
})
await bundle.write({ dir: 'dist', format: 'esm' })

import { createBuilder } from 'vite'

const builder = await createBuilder()
// construye CADA entorno con SU config, la misma que uso en dev
for (const name in builder.environments) {
  await builder.build(builder.environments[name])
}

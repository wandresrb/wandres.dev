// redux-persist: los pasos se declaran por numero y la libreria los encadena.
import { createMigrate } from 'redux-persist'

const migraciones = {
  1: (s) => ({ ...s, idioma: 'es' }),
  2: (s) => ({ ...s, densidad: s.compacto ? 'alta' : 'media' }),
  3: (s) => ({ ...s, duracionMs: Number(s.duracionSeg) * 1000 }),
}

const config = { key: 'raiz', version: 3, storage, migrate: createMigrate(migraciones) }

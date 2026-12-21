// rollup / vite: control fino del analisis
export default {
  treeshake: {
    preset: 'recommended',        // 'safest' | 'recommended' | 'smallest'
    moduleSideEffects: true,      // asumir que los modulos pueden tener efectos
    propertyReadSideEffects: true, // asumir que leer una propiedad puede tener efectos
    unknownGlobalSideEffects: true // asumir que un global desconocido puede tenerlos
  }
}

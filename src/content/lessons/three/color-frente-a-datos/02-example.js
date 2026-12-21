import * as THREE from 'three';

const MAPAS_DE_COLOR = new Set([
  'map', 'emissiveMap', 'sheenColorMap', 'specularColorMap', 'matcap'
]);

const MAPAS_DE_DATOS = new Set([
  'normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'aoMap',
  'alphaMap', 'displacementMap', 'clearcoatMap', 'clearcoatRoughnessMap',
  'clearcoatNormalMap', 'transmissionMap', 'thicknessMap', 'iridescenceMap',
  'iridescenceThicknessMap', 'anisotropyMap', 'sheenRoughnessMap',
  'specularIntensityMap'
]);

export function auditarEspaciosDeColor(raiz) {
  const problemas = [];

  raiz.traverse((objeto) => {
    const materiales = Array.isArray(objeto.material)
      ? objeto.material
      : (objeto.material ? [objeto.material] : []);

    for (const material of materiales) {
      for (const clave of MAPAS_DE_COLOR) {
        const t = material[clave];
        if (t && t.isTexture && t.colorSpace !== THREE.SRGBColorSpace) {
          problemas.push(`${objeto.name || objeto.type}.${clave} deberia ser SRGBColorSpace`);
        }
      }
      for (const clave of MAPAS_DE_DATOS) {
        const t = material[clave];
        if (t && t.isTexture && t.colorSpace === THREE.SRGBColorSpace) {
          problemas.push(`${objeto.name || objeto.type}.${clave} NO deberia ser SRGBColorSpace`);
        }
      }
    }
  });

  return problemas;
}

// Uso tras cargar un modelo.
const fallos = auditarEspaciosDeColor(scene);
if (fallos.length) console.warn(fallos.join('\n'));

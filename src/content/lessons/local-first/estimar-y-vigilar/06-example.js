const UMBRAL_AVISO = 0.8;    // decision de diseno propia, no una cifra del navegador
const UMBRAL_CRITICO = 0.95;

async function vigilar() {
  const m = await medirAlmacenamiento();
  if (!m) return;

  if (m.razon >= UMBRAL_CRITICO) {
    await purgarCachesPrescindibles();
    avisar("Queda muy poco espacio. Exporta o sincroniza tus datos ahora.");
  } else if (m.razon >= UMBRAL_AVISO) {
    avisar(`Estas usando ${m.usadoMB} MB de unos ${m.totalMB} MB disponibles.`);
  }
}

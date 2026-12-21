// muestreo por sesion: la decision solo necesita saber si alguien leyo
let registrado = false
export const bannerCerrado = observar(estado.bannerCerrado, {
  alLeer: () => { if (!registrado) { registrado = true; registrar("obsoleto") } },
})
// retirar esta instrumentacion antes de 2026-12 aunque no se haya decidido nada

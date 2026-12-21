// Lista blanca: lo que no aparece aqui no se guarda, y anadirlo se revisa.
const PERSISTIBLE = {
  tema: true,
  idioma: true,
  densidadTabla: true,
  columnasVisibles: true,
} as const

const seleccionar = (s: Estado) =>
  Object.fromEntries(
    Object.entries(s).filter(([k]) => k in PERSISTIBLE),
  )

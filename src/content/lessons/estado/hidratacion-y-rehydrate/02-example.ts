const PORDEFECTO = { tema: 'claro', idioma: 'es', panelAbierto: false }

function rehidratar() {
  const crudo = localStorage.getItem('ajustes')
  if (!crudo) return PORDEFECTO
  const guardado = JSON.parse(crudo)
  return { ...PORDEFECTO, ...guardado } // fusion: defaults primero, guardado despues
}

const store = crearStore(rehidratar()) // el store nace ya hidratado

const CLAVE = 'instantanea-formulario';

function guardarInstantanea() {
  try {
    const estado = {
      version: 2,
      guardadoEn: Date.now(),
      ruta: location.pathname,
      campos: Object.fromEntries(
        new FormData(document.querySelector('#formulario')).entries()
      ),
      desplazamiento: window.scrollY,
    };
    // Sincrono a proposito: en este instante puede no haber otro despues.
    localStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
    // Cuota llena o almacenamiento bloqueado: no es motivo para romper nada.
  }
}

function restaurarDesdeInstantanea() {
  let estado;
  try {
    estado = JSON.parse(localStorage.getItem(CLAVE) || 'null');
  } catch {
    return;
  }
  if (!estado || estado.version !== 2) return;
  if (estado.ruta !== location.pathname) return;
  // Mas de un dia: probablemente ya no interesa.
  if (Date.now() - estado.guardadoEn > 86400000) return;

  const formulario = document.querySelector('#formulario');
  for (const [nombre, valor] of Object.entries(estado.campos)) {
    const campo = formulario.elements[nombre];
    if (campo) campo.value = valor;
  }
  window.scrollTo(0, estado.desplazamiento);
  avisar('Hemos recuperado lo que estabas escribiendo.');
}

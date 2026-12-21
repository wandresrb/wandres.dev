// Reparto estable por visitante, decidido antes de cargar ningun tercero.
function cubetaTerceros() {
  const clave = 'exp-terceros';
  let v = sessionStorage.getItem(clave);
  if (v === null) {
    v = Math.random() < 0.5 ? 'con' : 'sin';
    sessionStorage.setItem(clave, v);
  }
  return v;
}

const grupo = cubetaTerceros();

// Marca el grupo en todos los datos de campo que envies.
window.__grupoExperimento = grupo;

if (grupo === 'con') {
  cargarChatDeSoporte();
}

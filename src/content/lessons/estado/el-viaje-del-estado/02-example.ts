// SERVIDOR: calcular, deshidratar, serializar e inyectar
const estado = await cargarEstadoInicial(peticion)

const json = JSON.stringify(estado)
  .replace(/</g, '\\u003c')   // evita el cierre prematuro de script
  .replace(/\u2028/g, '\\u2028') // separadores de linea invisibles
  .replace(/\u2029/g, '\\u2029')

const marca = `<script id="estado" type="application/json">${json}</script>`

// escenario-detalle.js
function url() {
  return 'https://ejemplo.com/lista';
}

// La accion que se sospecha que filtra.
async function action(page) {
  await page.click('[data-test="abrir-detalle"]');
  await page.waitForSelector('[data-test="panel-detalle"]');
}

// La vuelta al estado inicial. Sin esto no hay ciclo cerrado.
async function back(page) {
  await page.click('[data-test="cerrar-detalle"]');
  await page.waitForSelector('[data-test="lista"]');
}

module.exports = { url, action, back };

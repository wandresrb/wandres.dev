// Flujo de usuario que combina los tres modos. Se ejecuta en Node.
// npm install lighthouse puppeteer
import puppeteer from 'puppeteer';
import { startFlow } from 'lighthouse';

const navegador = await puppeteer.launch({ headless: true });
const pagina = await navegador.newPage();

const flujo = await startFlow(pagina, { name: 'Recorrido de compra' });

// 1. Modo navegacion: la carga de la pagina de producto
await flujo.navigate('https://ejemplo.com/producto/42');

// 2. Modo intervalo: anadir al carrito y abrirlo
await flujo.startTimespan({ name: 'Anadir al carrito' });
await pagina.click('[data-anadir-carrito]');
await pagina.waitForSelector('[data-carrito-abierto]');
await flujo.endTimespan();

// 3. Modo instantanea: auditar el estado con el carrito abierto
await flujo.snapshot({ name: 'Carrito abierto' });

// 4. Modo navegacion sobre el pago
await flujo.navigate('https://ejemplo.com/pago');

// 5. Modo intervalo: rellenar el formulario
await flujo.startTimespan({ name: 'Rellenar datos' });
await pagina.type('#nombre', 'Nombre de prueba');
await pagina.type('#email', 'prueba@ejemplo.com');
await flujo.endTimespan();

// Informe unico con los cinco pasos
const informe = await flujo.generateReport();
await (await import('node:fs/promises')).writeFile('flujo.html', informe);

// Y los datos en bruto, para comprobaciones automaticas
const resultado = await flujo.createFlowResult();
for (const paso of resultado.steps) {
  console.log(paso.name, '->', paso.lhr.gatherMode);
  const rendimiento = paso.lhr.categories.performance?.score;
  if (rendimiento !== undefined && rendimiento !== null) {
    console.log('  puntuacion de rendimiento:', Math.round(rendimiento * 100));
  }
  const accesibilidad = paso.lhr.categories.accessibility?.score;
  if (accesibilidad !== undefined && accesibilidad !== null) {
    console.log('  puntuacion de accesibilidad:', Math.round(accesibilidad * 100));
  }
}

await navegador.close();

// Comprobacion de rendimiento con repeticiones, medianas y comparacion
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const PRESUPUESTO = {
  'total-blocking-time': { aviso: 200, fallo: 400 },
  'largest-contentful-paint': { aviso: 2500, fallo: 4000 },
  'cumulative-layout-shift': { aviso: 0.1, fallo: 0.25 }
};

async function auditar(url, repeticiones = 5) {
  const chrome = await launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
  const ejecuciones = [];

  try {
    for (let i = 0; i < repeticiones; i++) {
      const { lhr } = await lighthouse(url, {
        port: chrome.port,
        output: 'json',
        logLevel: 'error',
        onlyCategories: ['performance']
      });
      ejecuciones.push({
        puntuacion: Math.round(lhr.categories.performance.score * 100),
        metricas: Object.fromEntries(
          Object.keys(PRESUPUESTO).map(k => [k, lhr.audits[k].numericValue])
        )
      });
      console.log(`  ejecucion ${i + 1}/${repeticiones}: ${ejecuciones.at(-1).puntuacion}`);
    }
  } finally {
    await chrome.kill();
  }

  const mediana = (valores) => {
    const o = valores.slice().sort((a, b) => a - b);
    return o[Math.floor(o.length / 2)];
  };

  const resultado = {
    url,
    puntuacionMediana: mediana(ejecuciones.map(e => e.puntuacion)),
    metricas: Object.fromEntries(
      Object.keys(PRESUPUESTO).map(k => [k, mediana(ejecuciones.map(e => e.metricas[k]))])
    ),
    dispersion: Object.fromEntries(
      Object.keys(PRESUPUESTO).map(k => {
        const vals = ejecuciones.map(e => e.metricas[k]);
        const med = mediana(vals);
        return [k, med ? +(100 * (Math.max(...vals) - Math.min(...vals)) / med).toFixed(1) : 0];
      })
    )
  };
  return resultado;
}

function evaluar(resultado) {
  const problemas = [];
  for (const [metrica, limites] of Object.entries(PRESUPUESTO)) {
    const valor = resultado.metricas[metrica];
    const ruido = resultado.dispersion[metrica];
    if (ruido > 25) {
      console.warn(`AVISO: ${metrica} tiene un ${ruido}% de dispersion. El entorno es ruidoso.`);
    }
    if (valor > limites.fallo) problemas.push({ metrica, valor: Math.round(valor), nivel: 'FALLO', limite: limites.fallo });
    else if (valor > limites.aviso) problemas.push({ metrica, valor: Math.round(valor), nivel: 'aviso', limite: limites.aviso });
  }
  console.table(problemas.length ? problemas : [{ estado: 'todo dentro de presupuesto' }]);
  return problemas.some(p => p.nivel === 'FALLO');
}

const resultado = await auditar(process.env.URL_A_AUDITAR ?? 'https://example.com', 5);
console.log('Puntuacion mediana:', resultado.puntuacionMediana);
console.table([resultado.metricas]);
if (evaluar(resultado)) process.exit(1);

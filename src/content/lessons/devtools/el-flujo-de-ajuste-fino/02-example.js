// Comprueba el coste de una animacion midiendo la cadencia durante su ejecucion
async function medirCosteDeAnimacion(provocar, duracionMs = 1000) {
  const duraciones = [];
  let anterior = performance.now();
  let midiendo = true;

  const paso = ahora => {
    if (!midiendo) return;
    duraciones.push(ahora - anterior);
    anterior = ahora;
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);

  await provocar();
  await new Promise(r => setTimeout(r, duracionMs));
  midiendo = false;

  const ordenadas = duraciones.slice().sort((a, b) => a - b);
  const p = q => ordenadas[Math.floor(ordenadas.length * q)] ?? 0;
  const perdidos = duraciones.filter(d => d > 32).length;

  console.table([{
    fotogramas: duraciones.length,
    medianaMs: +p(0.5).toFixed(1),
    p95Ms: +p(0.95).toFixed(1),
    peorMs: +(ordenadas.at(-1) ?? 0).toFixed(1),
    fotogramasLargos: perdidos
  }]);
  console.log(perdidos === 0
    ? 'Sin fotogramas perdidos. Repite con la ralentizacion de CPU activada.'
    : 'Hay ' + perdidos + ' fotogramas largos: mira el perfil durante la animacion.');
  return duraciones;
}

// Ejemplo ejecutable
const caja = document.createElement('div');
caja.style.cssText = 'width:60px;height:60px;background:#f9e2af;border-radius:10px';
document.body.append(caja);

await medirCosteDeAnimacion(async () => {
  caja.animate(
    [{ transform: 'translateX(0) scale(1)' }, { transform: 'translateX(300px) scale(1.3)' }],
    { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }
  );
}, 900);

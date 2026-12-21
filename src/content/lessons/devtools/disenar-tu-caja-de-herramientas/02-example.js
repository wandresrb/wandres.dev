// Plantilla de interruptor: instala o desinstala segun el estado
(() => {
  const CLAVE = '__nombreDeLaHerramienta';
  if (globalThis[CLAVE]) {
    globalThis[CLAVE]();
    delete globalThis[CLAVE];
    console.log('%cOFF%c herramienta desactivada', 'background:#f38ba8;color:#11111b;padding:1px 6px;border-radius:3px', '');
    return;
  }

  // --- instalacion ---
  const limpiezas = [];
  // ejemplo: un listener
  const fn = e => console.debug('evento', e.type);
  addEventListener('resize', fn);
  limpiezas.push(() => removeEventListener('resize', fn));

  globalThis[CLAVE] = () => limpiezas.forEach(f => { try { f(); } catch (e) { console.warn('fallo al limpiar:', e); } });
  console.log('%cON%c herramienta activada; vuelve a ejecutar para pararla', 'background:#a6e3a1;color:#11111b;padding:1px 6px;border-radius:3px', '');
})();

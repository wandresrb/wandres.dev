// Diagnostico de cookies: que hay, que ocupa y que no puedes leer
(() => {
  const legibles = document.cookie
    ? document.cookie.split('; ').map(par => {
        const i = par.indexOf('=');
        const nombre = par.slice(0, i), valor = par.slice(i + 1);
        return { nombre, bytes: par.length, valor: valor.slice(0, 40) };
      })
    : [];

  console.log('Cookies legibles desde JavaScript:', legibles.length);
  console.table(legibles.sort((a, b) => b.bytes - a.bytes));
  const total = legibles.reduce((s, c) => s + c.bytes, 0);
  console.log('Bytes que viajan en cada peticion, al menos:', total);
  if (total > 4000) console.warn('Sobrepeso de cookies: cada peticion carga con esto.');

  console.log('Las marcadas como solo HTTP no aparecen aqui.');
  console.log('Compara este numero con el de la tabla del panel de aplicacion:');
  console.log('la diferencia son exactamente las cookies protegidas.');

  // Comprobacion de si una peticion concreta llevaria cookies
  window.probarCredenciales = async (url) => {
    const conCred = await fetch(url, { credentials: 'include' }).catch(e => e);
    const sinCred = await fetch(url, { credentials: 'omit' }).catch(e => e);
    console.log('Con credenciales:', conCred.status ?? conCred.message);
    console.log('Sin credenciales: ', sinCred.status ?? sinCred.message);
    console.log('Si difieren, la autenticacion depende de la cookie.');
  };
})();

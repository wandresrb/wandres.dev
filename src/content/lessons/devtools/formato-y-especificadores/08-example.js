const check = (ok, texto) =>
  console.log(`%c${ok ? 'OK' : 'MAL'}%c ${texto}`,
    `background:${ok ? '#a6e3a1' : '#f38ba8'};color:#11111b;padding:1px 6px;border-radius:3px`, '');
check(document.querySelectorAll('img:not([alt])').length === 0, 'todas las imagenes tienen alt');
check(!!document.querySelector('main'), 'existe un landmark main');

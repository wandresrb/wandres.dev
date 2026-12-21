(function (sel) {
  let n = document.querySelector(sel);
  const malos = [];
  while (n && (n = n.parentElement)) {
    const s = getComputedStyle(n);
    if (s.overflowX !== 'visible' || s.overflowY !== 'visible') {
      malos.push({ nodo: n, x: s.overflowX, y: s.overflowY });
    }
  }
  console.table(malos);
})('.mi-sticky');

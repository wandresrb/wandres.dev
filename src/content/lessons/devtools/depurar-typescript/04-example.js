// Que ficheros originales declara el mapa
fetch('/assets/app.min.js.map')
  .then(r => r.json())
  .then(m => console.table(m.sources.map(s => ({ fuente: s, tipo: s.split('.').pop() }))));

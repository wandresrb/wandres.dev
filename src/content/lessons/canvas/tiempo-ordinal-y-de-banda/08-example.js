function escalaOrdinal({ dominio = [], rango = [] }) {
  const mapa = new Map();
  let desconocidos = 0;
  const escala = (x) => {
    const k = String(x);
    if (!mapa.has(k)) {
      const i = mapa.size < dominio.length
        ? dominio.indexOf(x)
        : desconocidos++;
      mapa.set(k, rango[(i >= 0 ? i : mapa.size) % rango.length]);
    }
    return mapa.get(k);
  };
  escala.dominio = () => [...mapa.keys()];
  return escala;
}

const color = escalaOrdinal({
  dominio: ['Norte', 'Sur', 'Este', 'Oeste'],
  rango: ['#89b4fa', '#a6e3a1', '#f9e2af', '#f38ba8'],
});
color('Sur');   // #a6e3a1

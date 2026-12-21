class CacheDeBitmaps {
  constructor(maximo = 60) { this.max = maximo; this.mapa = new Map(); }

  async obtener(url, opciones) {
    const clave = url + JSON.stringify(opciones ?? {});
    const existente = this.mapa.get(clave);
    if (existente) {
      this.mapa.delete(clave);            // reinsertar = mas reciente
      this.mapa.set(clave, existente);
      return existente;
    }
    const promesa = fetch(url)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(b => createImageBitmap(b, opciones));
    this.mapa.set(clave, promesa);
    this.podar();
    return promesa;
  }

  podar() {
    while (this.mapa.size > this.max) {
      const vieja = this.mapa.keys().next().value;
      const p = this.mapa.get(vieja);
      this.mapa.delete(vieja);
      Promise.resolve(p).then(b => b.close?.()).catch(() => {});
    }
  }

  vaciar() {
    for (const p of this.mapa.values()) {
      Promise.resolve(p).then(b => b.close?.()).catch(() => {});
    }
    this.mapa.clear();
  }
}

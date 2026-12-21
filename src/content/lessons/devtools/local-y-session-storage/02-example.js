// Envoltorio seguro: tipos preservados, errores capturados y tamaño vigilado
const almacen = {
  guardar(clave, valor) {
    try {
      const sobre = { v: valor, t: Date.now() };
      const texto = JSON.stringify(sobre, (k, val) => {
        if (val instanceof Date) return { __tipo: 'fecha', v: val.toISOString() };
        if (val instanceof Map) return { __tipo: 'mapa', v: [...val] };
        if (val instanceof Set) return { __tipo: 'conjunto', v: [...val] };
        return val;
      });
      localStorage.setItem(clave, texto);
      return true;
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        console.warn('Cuota de almacenamiento agotada al guardar', clave);
        return false;
      }
      throw e;
    }
  },

  leer(clave, porDefecto = null) {
    const texto = localStorage.getItem(clave);
    if (texto === null) return porDefecto;
    try {
      const sobre = JSON.parse(texto, (k, val) => {
        if (val && typeof val === 'object' && val.__tipo === 'fecha') return new Date(val.v);
        if (val && typeof val === 'object' && val.__tipo === 'mapa') return new Map(val.v);
        if (val && typeof val === 'object' && val.__tipo === 'conjunto') return new Set(val.v);
        return val;
      });
      return sobre.v;
    } catch {
      console.warn('Valor corrupto en', clave, '- se descarta');
      localStorage.removeItem(clave);
      return porDefecto;
    }
  },

  informe() {
    let total = 0;
    const filas = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const bytes = (k.length + localStorage.getItem(k).length) * 2;
      total += bytes;
      filas.push({ clave: k, kb: +(bytes / 1024).toFixed(2) });
    }
    console.table(filas.sort((a, b) => b.kb - a.kb));
    console.log('Total aproximado:', (total / 1024).toFixed(1), 'KB');
    return total;
  }
};

// Ejemplo ejecutable
almacen.guardar('prueba', { creado: new Date(), etiquetas: new Set(['a', 'b']) });
console.log(almacen.leer('prueba'));
almacen.informe();

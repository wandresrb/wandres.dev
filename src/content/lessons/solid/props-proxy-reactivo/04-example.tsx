createComponent(Visor, {
  etiqueta: "conteo",   // estática: valor plano
  get valor() {         // dinámica: getter que reevalúa
    return n();
  },
});

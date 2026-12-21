// El patron de Immer, a mano: copio UNA vez, muto el borrador local, sello.
function aplicarLote(base: Estado, cambios: Cambio[]): Estado {
  const draft = { ...base, items: [...base.items] };   // copia superficial unica
  for (const c of cambios) draft.items[c.i] = c.valor;  // muto el borrador local
  return Object.freeze(draft);               // sello antes de exponerlo
}

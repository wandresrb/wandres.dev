// En el escritor: declarar los temas afectados junto a la operacion
const TEMAS = {
  crearNota: (args) => [`libro:${args.libro}`, 'panel'],
  moverNota: (args) => [`libro:${args.origen}`, `libro:${args.destino}`, 'panel'],
};

function tras(metodo, args, version) {
  const afectados = TEMAS[metodo](args).filter((t) => suscritos.has(t));
  if (afectados.length) difundir({ tipo: 'aviso', version, temas: afectados });
}

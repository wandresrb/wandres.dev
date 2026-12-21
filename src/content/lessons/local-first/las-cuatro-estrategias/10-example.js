const lente = {
  adelante: (d) => ({ ...omitir(d, "autor"), creadoPor: { tipo: "persona", id: d.autor } }),
  atras:    (d) => ({ ...omitir(d, "creadoPor"), autor: d.creadoPor.id }),
};

// La propiedad que se persigue: ir y volver deja el documento equivalente
const ida = lente.adelante(viejo);
const vuelta = lente.atras(ida);
equivalente(viejo, vuelta); // deberia ser cierto para todo documento valido

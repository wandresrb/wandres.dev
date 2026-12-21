// La persona es un grupo; los documentos hablan con el grupo, no con los aparatos
const ana = {
  id: 'ana',
  miembros: [
    { dispositivo: 'portatil', firma: pkFirmaA, cifrado: pkCifradoA },
    { dispositivo: 'telefono', firma: pkFirmaB, cifrado: pkCifradoB }
  ]
};

// Conceder acceso menciona a ana, no a sus dos aparatos
conceder(documento, ana.id, 'lectura');

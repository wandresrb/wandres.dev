// Un participante desconocido invalida la frontera sin avisar
const conocidos   = [{ A: 9, B: 4 }, { A: 9, B: 4 }];
const desconocido = { A: 3, B: 4 };   // portatil configurado sin cobertura

frontera(conocidos);                          // A nueve: parece seguro podar A cuatro
frontera([...conocidos, desconocido]);        // A tres: no lo era

// El error no se manifiesta al podar, sino meses despues, al reaparecer

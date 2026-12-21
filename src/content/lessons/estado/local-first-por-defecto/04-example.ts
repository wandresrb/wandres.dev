// el estado local ahora cambia por dos causas y ambas propagan igual
// 1. el usuario escribe aqui
// 2. la sincronizacion trae un cambio de otro dispositivo o de otra persona
efecto(() => render(pendientes))   // no distingue el origen, y eso es la gracia

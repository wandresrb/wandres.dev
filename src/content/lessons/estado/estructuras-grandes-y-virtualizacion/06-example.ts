// suscripcion por entrada: el cono se estrecha solo
const orden = useStore(s => s.orden)              // cambia al insertar o reordenar
const item = useStore(s => s.porId[id])           // cambia solo si ESA entrada cambia
// editar el elemento 7 no invalida ni el contenedor ni las otras 49 999 filas

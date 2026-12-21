const [pFiltro, startFiltro] = useTransition();
const [pOrden, startOrden]   = useTransition();

const ocupado = () => pFiltro() || pOrden();
// <BarraSuperior activa={ocupado()} /> anuncia cualquiera de las dos

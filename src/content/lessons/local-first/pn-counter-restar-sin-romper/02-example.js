// Lo que NO funciona: dejar que una casilla baje y seguir fusionando por maximo
let ana = { ana: 5 };            // Ana ha aportado cinco
ana = { ana: ana.ana - 3 };      // Ana resta tres en su propia casilla: queda 2

const rezagado = { ana: 5 };     // una copia anterior que seguia circulando
fusionar(ana, rezagado);         // { ana: 5 }: la resta se ha deshecho sola

// Y no es un problema del maximo: con la suma seria { ana: 7 }, aun peor

const esDerivacion = { fn, fuentes: new Set(), observadores: new Set(), estado: SUCIO, valor: undefined };
const esEfecto     = { fn, fuentes: new Set(), estado: SUCIO, efecto: true };

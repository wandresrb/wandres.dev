// Antipatrón: átomos sin relación amontonados por tener menos variables
const [ui, setUi] = createStore({ menuAbierto: false, cargando: false, oscuro: true });

// Mejor: cada átomo independiente es su propio signal
const [menuAbierto, setMenuAbierto] = createSignal(false);
const [cargando, setCargando] = createSignal(false);
const [oscuro, setOscuro] = createSignal(true);

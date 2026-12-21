// Antipatron: banderas sueltas que pueden contradecirse
const [cargando, setCargando] = useState(false);
const [error, setError] = useState(null);
const [datos, setDatos] = useState(null); // cargando y error pueden ser true a la vez

// Fuente minima: un solo estado; las banderas se derivan y no pueden mentir
const [estado, setEstado] = useState({ tipo: "inactivo" });
const cargando = estado.tipo === "cargando";
const hayError = estado.tipo === "error";

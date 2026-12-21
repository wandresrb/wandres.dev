// La URL como fuente: el estado de la vista se deriva, no se duplica
const params = new URLSearchParams(location.search);
const busqueda = params.get("q") ?? "";        // fuente: la URL
const pagina = Number(params.get("p") ?? 1);   // fuente: la URL
// nada de esto se copia a useState; cambiarlo es navegar, no hacer setState

// En un formulario, el valor es fuente; validez y errores se derivan
const [valores, setValores] = useState({ email: "" });
const errores = validar(valores);              // derivado, jamas almacenado
const esValido = Object.keys(errores).length === 0; // derivado del derivado

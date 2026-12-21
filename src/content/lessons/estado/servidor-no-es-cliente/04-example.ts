// El anti-patron: el servidor disfrazado de estado de cliente
const usuariosSlice = createSlice({
  name: "usuarios",
  initialState: { lista: [], cargando: false, error: null },
  reducers: {
    pedir: (s) => { s.cargando = true; },
    llegaron: (s, a) => { s.cargando = false; s.lista = a.payload; },
    fallo: (s, a) => { s.cargando = false; s.error = a.payload; },
  },
});
// Y ahora TU mantienes a mano: caducidad, revalidacion al reenfocar,
// deduplicacion de peticiones e invalidacion tras cada escritura.

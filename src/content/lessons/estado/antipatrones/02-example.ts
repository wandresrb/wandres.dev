// Antipatron: el servidor vive en el store, sincronizado a mano.
const slice = createSlice({
  name: 'usuarios',
  initialState: { lista: [], cargando: false, error: null },
  reducers: {
    peticionIniciada: (s) => { s.cargando = true; },
    peticionExito: (s, a) => { s.lista = a.payload; s.cargando = false; },
    peticionFallo: (s, a) => { s.error = a.payload; s.cargando = false; },
  }, // una cache casera, peor y con bugs de obsolescencia
});

// Correccion: una cache de verdad se encarga de todo eso.
const { data, isPending, isError } = useQuery({
  queryKey: ['usuarios'],
  queryFn: traerUsuarios,
  staleTime: 60_000, // frescura, revalidacion y deduplicacion incluidas
});

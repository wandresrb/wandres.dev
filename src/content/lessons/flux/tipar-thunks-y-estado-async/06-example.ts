type Recurso<T> =
  | { estado: "inactivo" }
  | { estado: "cargando" }
  | { estado: "listo"; datos: T }
  | { estado: "fallo"; error: ErrorApi };

const slice = createSlice({
  name: "usuario",
  initialState: { recurso: { estado: "inactivo" } } as { recurso: Recurso<Usuario> },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarUsuario.pending, (estado) => {
        estado.recurso = { estado: "cargando" };
      })
      .addCase(cargarUsuario.fulfilled, (estado, accion) => {
        estado.recurso = { estado: "listo", datos: accion.payload };
      })
      .addCase(cargarUsuario.rejected, (estado, accion) => {
        // payload solo existe si se uso rejectWithValue
        const error = accion.payload ?? { codigo: 0, mensaje: accion.error.message ?? "error" };
        estado.recurso = { estado: "fallo", error };
      });
  },
});

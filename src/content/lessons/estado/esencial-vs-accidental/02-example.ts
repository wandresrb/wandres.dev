// Accidental: tres flags para una sola realidad. Permite estados imposibles.
type Peticion = { isLoading: boolean; isError: boolean; data: Usuario | null };
// isLoading=true e isError=true a la vez: representable, pero sin sentido.

// Esencial: una union discriminada. Solo existen los casos que el problema tiene.
type Peticion2 =
  | { fase: "inicial" }
  | { fase: "cargando" }
  | { fase: "error"; mensaje: string }
  | { fase: "exito"; data: Usuario };

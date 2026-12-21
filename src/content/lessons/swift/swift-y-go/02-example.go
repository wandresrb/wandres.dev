type Estado struct {
    Cargando bool
    Datos    []Item
    Err      error
}
// nada impide Cargando true con Err no nulo: el tipo admite estados imposibles

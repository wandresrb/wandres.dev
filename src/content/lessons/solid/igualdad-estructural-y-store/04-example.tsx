// Signal: un objeto es una sola unidad de notificacion
const [form, setForm] = createSignal({ nombre: "", email: "" });
setForm((f) => ({ ...f, nombre: v })); // reemplaza el todo, despierta a TODOS

// Store: cada campo es su propia dependencia rastreada
const [campos, setCampos] = createStore({ nombre: "", email: "" });
setCampos("nombre", v); // solo se entera quien lee campos.nombre

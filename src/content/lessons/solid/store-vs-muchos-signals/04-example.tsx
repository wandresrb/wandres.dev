// Store: una forma cohesiva, un solo setter que escribe por ruta
const [doc, setDoc] = createStore({
  titulo: "",
  meta: { autor: "", tags: [] as string[] },
  bloques: [] as Bloque[],
});

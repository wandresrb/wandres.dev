// escribir una clave, o varias de una sola vez
await this.state.storage.put("perfil", { nombre: "Ada", plan: "pro" });
await this.state.storage.put({ visitas: 10, activo: true });

// leer una, o varias; pedir varias devuelve un Map
const perfil = await this.state.storage.get<Perfil>("perfil");
const varias = await this.state.storage.get<number>(["visitas", "intentos"]);

// borrar una clave; devuelve si existia
await this.state.storage.delete("activo");

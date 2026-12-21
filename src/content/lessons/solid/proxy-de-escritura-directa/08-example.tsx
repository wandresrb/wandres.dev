const state = createMutable({ contador: 0, nombre: "Ada" });

createEffect(() => console.log(state.nombre));   // solo depende de nombre

state.contador = 99; // el efecto NO corre: no lee contador
state.nombre = "Grace"; // el efecto corre: lee nombre

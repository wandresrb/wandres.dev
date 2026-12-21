import { createMutable } from "solid-js/store";

const state = createMutable({ nombre: "Ada", apellido: "Byron", edad: 36 });

// Tres asignaciones sueltas -> tres propagaciones
state.nombre = "Grace";    // pasada 1
state.apellido = "Hopper"; // pasada 2 (aqui alguien ve "Grace Byron")
state.edad = 85;           // pasada 3

// PELIGRO en SSR: modulo compartido entre peticiones
export const sesion = createMutable({ usuario: null as string | null });

// Si un componente muta esto durante el render en servidor,
// el siguiente request hereda el usuario del anterior
sesion.usuario = "ada"; // se filtra fuera de esta peticion

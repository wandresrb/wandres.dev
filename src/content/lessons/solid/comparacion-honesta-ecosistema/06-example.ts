// store.ts: estado compartido en un modulo neutro, sin ceremonia
const [sesion, setSesion] = createSignal<Usuario | null>(null);
export const usuario = sesion;                       // getter de solo lectura
export const entrar = (u: Usuario) => setSesion(u);  // dos componentes lo consumen
// Header.tsx y Perfil.tsx importan `usuario` y reaccionan sin provider ni hook:
// el mismo signal, leido desde cualquier sitio, mantiene su reactividad intacta.

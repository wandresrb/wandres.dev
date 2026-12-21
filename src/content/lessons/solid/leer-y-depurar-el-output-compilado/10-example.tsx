// mal: destructurar el store lee sus getters una vez
const { usuario } = store;   // dato plano
// bien: leer la propiedad en el punto de uso conserva el getter
<span>{store.usuario}</span>;

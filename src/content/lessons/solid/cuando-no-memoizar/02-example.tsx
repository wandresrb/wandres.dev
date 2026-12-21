const [precio, setPrecio] = createSignal(100);
const [iva] = createSignal(0.21);

// Reactiva de por sí. No necesita memo para funcionar:
const conIva = () => precio() * (1 + iva());

return <p>Total: {conIva()}</p>; // se actualiza cuando precio cambia

// Lo que escribes
<Fila nombre={usuario().nombre} />

// La forma de lo que se genera
Fila({ get nombre() { return usuario().nombre; } });

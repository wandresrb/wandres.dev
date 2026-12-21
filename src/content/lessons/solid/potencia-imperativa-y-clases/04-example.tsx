const usuario = createMutable({
  nombre: "Grace",
  apellido: "Hopper",
  get completo() {
    return `${this.nombre} ${this.apellido}`;
  },
  set completo(valor: string) {
    const [n, a] = valor.split(" ");
    this.nombre = n;
    this.apellido = a;
  },
});

usuario.completo;                 // "Grace Hopper" (derivado)
usuario.completo = "Ada Lovelace"; // el setter descompone: nombre y apellido cambian
usuario.completo;                 // "Ada Lovelace"

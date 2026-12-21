// Antes (MobX)
// class Tienda {
//   items = [];
//   get total() { return this.items.reduce((s, i) => s + i.precio, 0); }
//   anadir(i) { this.items.push(i); }
// }
// makeAutoObservable(new Tienda());

// Despues (Solid, createMutable): traduccion casi 1 a 1
const tienda = createMutable({
  items: [] as { precio: number }[],
  get total() { return this.items.reduce((s, i) => s + i.precio, 0); },
  anadir(i: { precio: number }) { this.items.push(i); },
});

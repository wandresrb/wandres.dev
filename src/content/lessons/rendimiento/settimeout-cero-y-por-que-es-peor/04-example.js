async function medirCesion(nombre, cederFn, vueltas = 200) {
  const t0 = performance.now();
  for (let i = 0; i < vueltas; i++) {
    // Trabajo minimo: lo que medimos es el coste de ceder
    let x = 0; for (let j = 0; j < 1000; j++) x += j;
    await cederFn();
  }
  const total = performance.now() - t0;
  console.log(`${nombre.padEnd(22)} ${total.toFixed(0)} ms total, ${(total / vueltas).toFixed(2)} ms por cesion`);
}

const canal = new MessageChannel();
const colaMC = [];
canal.port1.onmessage = () => colaMC.shift()?.();
const cederMC = () => new Promise((r) => { colaMC.push(r); canal.port2.postMessage(null); });

await medirCesion('setTimeout(0)', () => new Promise((r) => setTimeout(r, 0)));
await medirCesion('MessageChannel', cederMC);
if (globalThis.scheduler?.postTask) {
  await medirCesion('scheduler.postTask', () => scheduler.postTask(() => {}, { priority: 'user-visible' }));
}
if (globalThis.scheduler?.yield) {
  await medirCesion('scheduler.yield', () => scheduler.yield());
}

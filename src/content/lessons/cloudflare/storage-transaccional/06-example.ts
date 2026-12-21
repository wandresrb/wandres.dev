// modela una coleccion con claves compuestas y ordenables
await this.state.storage.put("sesion:2026-01:abc", { ip: "10.0.0.1" });
await this.state.storage.put("sesion:2026-02:def", { ip: "10.0.0.2" });

// recorre solo un prefijo, ordenado, con tope de resultados
const enero = await this.state.storage.list<Sesion>({
  prefix: "sesion:2026-01:",
  limit: 100,
});

for (const [clave, sesion] of enero) {
  console.log(clave, sesion.ip);
}

const permiso = await navigator.permissions.query({ name: "persistent-storage" });
// permiso.state vale "granted", "denied" o "prompt"
if (permiso.state === "prompt") {
  // Aqui si tiene sentido pedirla, y conviene hacerlo en buen momento
}

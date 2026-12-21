// Log plano: solo buscable por texto
console.log("pedido " + orderId + " fallo con estado " + status);

// Log estructurado: cada campo se vuelve un filtro en el panel
console.log({
  evento: "pedido_fallido",
  orderId,
  status,
  tenant: "acme",
  duracionMs: Date.now() - inicio,
});

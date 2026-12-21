try {
  localStorage.setItem("borrador", texto);
} catch (e) {
  if (e instanceof DOMException && e.name === "QuotaExceededError") {
    // aqui no hay recuperacion elegante: o podas datos viejos o degradas
  }
  throw e;
}

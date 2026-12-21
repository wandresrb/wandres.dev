if (globalThis.scheduler?.postTask) {
  scheduler.postTask(() => construirIndiceDeBusqueda(), { priority: "background" });
  scheduler.postTask(() => pintarPrimerLote(), { priority: "user-blocking" });
}

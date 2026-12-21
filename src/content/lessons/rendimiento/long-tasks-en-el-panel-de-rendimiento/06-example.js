for (const m of performance.getEntriesByType('measure')) {
if (m.duration > 100) enviarMedidaLenta(m.name, m.duration);
}

const a = await metricas('Arial');
const s = await metricas('sans-serif');
console.log(a.anchoMedio === s.anchoMedio ? 'Arial existe aqui' : 'Arial NO existe: la reserva es otra');

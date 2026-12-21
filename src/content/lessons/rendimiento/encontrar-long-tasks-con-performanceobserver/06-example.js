const soportado = (t) => PerformanceObserver.supportedEntryTypes?.includes(t);
const tipo = soportado('long-animation-frame') ? 'long-animation-frame'
           : soportado('longtask') ? 'longtask'
           : null;
if (tipo) new PerformanceObserver(manejar).observe({ type: tipo, buffered: true });

// El presupuesto que casi nadie escribe: bytes por operacion y operaciones por dia
const guardadosPorHora = 120;              // un guardado automatico cada 30 segundos
const bytesPorGuardado = 786_432;          // tres trozos de 256 KiB
const bytesDiarios = guardadosPorHora * 8 * bytesPorGuardado;  // jornada de 8 horas
const arranques = 3;                       // aperturas frias al dia
const bytesArranque = arranques * 209_715_200;
// El arranque en frio domina: verificar entero pesa mas que todo lo que se escribio

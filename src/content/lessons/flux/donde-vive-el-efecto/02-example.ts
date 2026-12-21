type Flujo = {
  esLecturaDeServidor: boolean;
  reaccionaAlFlujo: boolean;
  exigeReificacionOVidaLarga: boolean;
};

function dondeVive(f: Flujo): "rtk-query" | "thunk" | "listener" | "saga" {
  if (f.esLecturaDeServidor) return "rtk-query";
  if (!f.reaccionaAlFlujo) return "thunk"; // recado autocontenido
  if (f.exigeReificacionOVidaLarga) return "saga"; // conversacion densa
  return "listener"; // conversacion del caso comun
}

// En lugar de un captador que calcula
Object.defineProperty(api, 'version', { get: () => calcularVersion() });

// Una funcion normal, analizable y eliminable si nadie la llama
export const version = () => calcularVersion();

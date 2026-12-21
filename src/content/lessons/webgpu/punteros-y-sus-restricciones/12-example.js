const f = navigator.gpu.wgslLanguageFeatures;
const punterosLibres = f.has('unrestricted_pointer_parameters');
const accesoCompuesto = f.has('pointer_composite_access');

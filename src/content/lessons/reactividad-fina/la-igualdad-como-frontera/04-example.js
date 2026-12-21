const config = senal({ tema: 'oscuro' }, { iguales: (a, b) => a.tema === b.tema });
config.set({ tema: 'oscuro' });   // NO propaga

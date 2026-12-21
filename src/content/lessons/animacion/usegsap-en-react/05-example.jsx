// Sin dependencias: se ejecuta una vez al montar
useGSAP(() => { /* ... */ }, { scope: contenedor });

// Con dependencias: se vuelve a ejecutar cuando cambian
useGSAP(() => { /* ... */ }, { scope: contenedor, dependencies: [abierto] });

// Forma corta cuando no necesitas mas configuracion
useGSAP(() => { /* ... */ }, [abierto]);

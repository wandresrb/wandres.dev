const U = GPUBufferUsage;

// Vertices o indices estaticos, escritos una vez al cargar.
{ usage: U.VERTEX | U.COPY_DST }
{ usage: U.INDEX  | U.COPY_DST }

// Uniformes que se actualizan cada fotograma.
{ usage: U.UNIFORM | U.COPY_DST }

// Datos de almacenamiento que escribe la CPU y lee un shader.
{ usage: U.STORAGE | U.COPY_DST }

// Resultado de un compute que hay que leer de vuelta.
{ usage: U.STORAGE | U.COPY_SRC }

// Staging de lectura: recibe la copia y se mapea.
{ usage: U.MAP_READ | U.COPY_DST }

// Staging de escritura: se mapea, se llena y se copia al de trabajo.
{ usage: U.MAP_WRITE | U.COPY_SRC }

// Parametros de un dibujado indirecto escritos por un compute shader.
{ usage: U.INDIRECT | U.STORAGE | U.COPY_DST }

// Simulacion en GPU cuyo resultado se dibuja directamente como vertices.
{ usage: U.STORAGE | U.VERTEX | U.COPY_DST }

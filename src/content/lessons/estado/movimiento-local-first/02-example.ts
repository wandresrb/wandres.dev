// Nube: cada lectura es una peticion a la red, con su espera y su posible fallo
const tareas = await fetch('/api/tareas').then((r) => r.json())

// Local-first: la lectura es local e instantanea; el motor ya la mantiene fresca
const tareas = db.query('SELECT * FROM tareas')  // sin red, sin espera, sin spinner

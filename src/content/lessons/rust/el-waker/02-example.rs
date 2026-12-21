// El runtime INGENUO sin wakers: gira sin descanso quemando un nucleo.
loop {
    for tarea in &mut tareas {
        let _ = tarea.poll(cx); // pregunta "ya?" haya o no datos que leer
    }
    // nunca duerme: aunque TODAS devuelvan Pending, vuelve a empezar la vuelta
}

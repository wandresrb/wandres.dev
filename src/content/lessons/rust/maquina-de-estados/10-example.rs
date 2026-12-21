// El waker es el puente entre "no estoy listo" y "vuelve a intentarlo":
//   future hoja  --Pending-->  registra el waker en el reactor
//   reactor ve el fd listo  -->  waker.wake()  -->  el executor re-encola la tarea

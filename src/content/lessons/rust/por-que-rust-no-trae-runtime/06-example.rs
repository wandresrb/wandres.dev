// Un executor de juguete, en esencia, no es mas que esto:
//   1. toma un future y lo fija en su sitio
//   2. lo avanza con poll
//   3. si dice Pending, se duerme hasta que un waker avise
//   4. al despertar, vuelve a 2
//   5. si dice Ready, entrega el valor y termina
// Tokio hace justo esto, pero con robo de trabajo entre hilos,
// un reactor de E/S sobre epoll/kqueue y temporizadores.

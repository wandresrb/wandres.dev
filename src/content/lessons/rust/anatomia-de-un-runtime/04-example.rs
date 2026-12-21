// Lo que hace, en esencia, un future de lectura al no poder progresar:
//   match socket.try_read(&mut buf) {
//       Ok(n)  => Poll::Ready(Ok(n)),               // habia datos: listo
//       Err(e) if e.kind() == WouldBlock => {
//           reactor.registrar(fd, LEGIBLE, cx.waker());  // deja su waker
//           Poll::Pending                                 // y se aparca
//       }
//       Err(e) => Poll::Ready(Err(e)),
//   }

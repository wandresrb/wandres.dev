waker.wake();          // consume el waker: uso tipico tras take() del Option
waker.wake_by_ref();   // dispara sin consumirlo: util si lo necesitas de nuevo

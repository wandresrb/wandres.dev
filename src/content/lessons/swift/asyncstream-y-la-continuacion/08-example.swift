continuation.finish()                      // fin normal
continuation.finish(throwing: ErrorRed.caida)   // solo en AsyncThrowingStream
// y la tercera: que la continuacion se destruya sin que nadie llame a finish

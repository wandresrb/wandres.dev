/* pin/unpin: cazar que un callback suelte un lock que debia permanecer */
cookie = lockdep_pin_lock(&rq->lock);
invocar_callback(rq);             /* si suelta rq->lock, salta el WARN */
lockdep_unpin_lock(&rq->lock, cookie);

const soloJS  = (as) => as.filter((a) => !(a instanceof CSSAnimation) && !(a instanceof CSSTransition));
const porId   = (as, id) => as.filter((a) => a.id === id);
const porNombre = (as, n) => as.filter((a) => a.animationName === n);

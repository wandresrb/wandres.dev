fn sumar_en(destino: &RefCell<i64>, origen: &RefCell<i64>) {
    let valor = *origen.borrow();
    *destino.borrow_mut() += valor;
}

// Esto NO arranca: main no puede ser async a secas,
// y nadie conduciria el Future que produce.
async fn main() {
    hacer_algo().await; // no hay executor que avance este await
}

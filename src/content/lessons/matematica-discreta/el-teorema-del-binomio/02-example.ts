// binom(n, k) es el coeficiente binomial; coef da el de x^(n-k) · y^k en (a·x + b·y)^n
const coef = (n: number, k: number, a: number, b: number) =>
  binom(n, k) * a ** (n - k) * b ** k

coef(8, 3, 2, -3) // -48384

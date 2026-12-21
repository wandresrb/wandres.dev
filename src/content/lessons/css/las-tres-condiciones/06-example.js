let n = document.querySelector('.mi-sticky');
while (n && n !== document.documentElement) {
  n = n.parentElement;
  const o = getComputedStyle(n).overflow;
  if (o !== 'visible') console.log(n, o);
}

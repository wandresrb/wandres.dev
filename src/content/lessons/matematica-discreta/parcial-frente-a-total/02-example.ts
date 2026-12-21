const xs = [1, 2, 3, 4, 6, 12]
// 0 significa «son equivalentes para el orden», no «no se comparan».
xs.sort((a, b) => (b % a === 0 ? -1 : a % b === 0 ? 1 : 0))

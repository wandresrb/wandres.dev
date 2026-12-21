const warshall = (M: boolean[][]) => {
  const n = M.length
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++)
      if (M[i][k])
        for (let j = 0; j < n; j++)
          if (M[k][j]) M[i][j] = true
  return M
}

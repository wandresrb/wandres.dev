local t = {
  "a",              -- t[1] = "a"
  x = 10,           -- t["x"] = 10   (no toca el contador)
  "b",              -- t[2] = "b"
  [100] = "cien",   -- t[100] = "cien" (tampoco toca el contador)
  "c",              -- t[3] = "c"
}

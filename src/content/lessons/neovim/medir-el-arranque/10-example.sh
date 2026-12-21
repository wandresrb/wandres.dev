# Diez repeticiones, quedandonos con la marca final de cada una
for i in $(seq 10); do
  nvim --startuptime /tmp/r.log +q
  tail -1 /tmp/r.log | awk '{print $1}'
done | sort -n | awk '{v[NR]=$1} END {print "mediana", v[int(NR/2)+1]}'

# O con una herramienta que ya sabe de estadistica
hyperfine --warmup 3 'nvim --headless +q'

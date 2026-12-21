# Que archivos cambian juntos: evidencia de acoplamiento real
git log --format='%H' --since='6 months ago' \
  | while read c; do git diff-tree --no-commit-id --name-only -r "$c"; echo "--"; done \
  | awk '/^--$/{print ""} !/^--$/{printf "%s ", $0}' \
  | sort | uniq -c | sort -rn | head -20

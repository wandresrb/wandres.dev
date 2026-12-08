raiz=$(cd "$(dirname "${BASH_SOURCE[0]}")/../../src/curriculum" && pwd)
cache=${WANDRES_RUNNERS_CACHE:-${XDG_CACHE_HOME:-$HOME/.cache}/wandres/runners}

falla() { echo "error: $*" >&2; exit 1; }

runner_campo() {
  awk -v id="$1" -v campo="$2" '
    /^[^ #]/ { dentro = ($0 == id ":"); next }
    dentro && $1 == campo ":" { print $2; exit }' "${3:-$raiz/runners.yaml}"
}

runner_ids() { awk '/^[^ #].*:$/ { sub(/:$/, ""); print }' "${1:-$raiz/runners.yaml}"; }

runner_dir() {
  local id=$1 repo commit dir tmp
  repo=$(runner_campo "$id" repo)
  commit=$(runner_campo "$id" commit)
  [ -n "$repo" ] && [ -n "$commit" ] || falla "el runner $id no está en runners.yaml"
  dir=$cache/$id/$commit
  if [ ! -f "$dir/profile.json" ]; then
    mkdir -p "$cache/$id"
    tmp=$(mktemp -d "$cache/$id/.clon.XXXXXX")
    git -C "$tmp" init -q
    git -C "$tmp" remote add origin "$repo"
    git -C "$tmp" fetch -q --depth 1 origin "$commit" || git -C "$tmp" fetch -q origin
    git -C "$tmp" checkout -q --detach "$commit"
    [ "$(git -C "$tmp" rev-parse HEAD)" = "$commit" ] || falla "$id: el clon no quedó en $commit"
    if [ -e "$dir" ]; then rm -rf "$tmp"; else mv "$tmp" "$dir"; fi
  fi
  echo "$dir"
}

runner_imagen() {
  local id=$1 repo commit
  repo=$(runner_campo "$id" repo)
  commit=$(runner_campo "$id" commit)
  [ -n "$repo" ] && [ -n "$commit" ] || falla "el runner $id no está en runners.yaml"
  repo=${repo#https://}
  echo "registry.${repo%.git}/ci:${commit:0:8}"
}

problema_campo() { sed -n "s/^$2: *\([A-Za-z0-9_-]*\).*/\1/p" "$raiz/exercises/$1/problema.yaml" | head -n1; }

problema_runner() {
  sed -n 's/^perfiles: *\[\([^],]*\)\].*/\1/p' "$raiz/exercises/$1/problema.yaml" | head -n1
}

limite() {
  local segundos=${WANDRES_LIMITE:-20}
  if command -v timeout > /dev/null; then
    timeout "$segundos" "$@"
  else
    perl -e 'my $s = shift; my $pid = fork; if (!$pid) { setpgrp(0, 0); exec @ARGV; exit 127 }
      $SIG{ALRM} = sub { kill "KILL", -$pid; waitpid $pid, 0; exit 124 };
      alarm $s; waitpid $pid, 0; exit($? >> 8)' "$segundos" "$@"
  fi
}

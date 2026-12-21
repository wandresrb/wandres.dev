git send-email --to="jane@example.org" \
  --cc-cmd='scripts/get_maintainer.pl --nogit-fallback' \
  out/*.patch

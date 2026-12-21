find ./public ./src -iname '*.gif' -size +100k -printf '%s\t%p\n' | sort -rn | head -30

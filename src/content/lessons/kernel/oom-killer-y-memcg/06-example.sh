# ¿quién moriría primero? mayor oom_score = primero en la lista
for p in /proc/[0-9]*; do
	printf '%6s %5s %s\n' "$(cat $p/oom_score 2>/dev/null)" \
		"$(basename $p)" "$(cat $p/comm 2>/dev/null)"
done | sort -rn | head
# proteger un proceso crítico de por vida:
echo -1000 > /proc/$(pidof sshd)/oom_score_adj

/* kernel/sched/fair.c (esencia): el plazo mas temprano que sea elegible */
static struct sched_entity *pick_eevdf(struct cfs_rq *cfs_rq)
{
	struct rb_node *node = cfs_rq->tasks_timeline.rb_root.rb_node;
	struct sched_entity *best = NULL;

	while (node) {
		struct sched_entity *se = __node_2_se(node);

		/* Si el subarbol izquierdo tiene algun elegible, ir alli:
		 * contiene el plazo mas temprano posible */
		if (left_child_elegible(node))
			node = node->rb_left;
		else if (entity_eligible(cfs_rq, se)) {
			best = se;               /* candidato: plazo mas temprano elegible */
			node = node->rb_right;
		} else
			node = node->rb_right;
	}
	return best;
}

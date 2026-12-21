#include <linux/topology.h>
#include <linux/nodemask.h>

int nid;

/* recorre solo los nodos que tienen memoria en linea */
for_each_online_node(nid) {
	const struct cpumask *cpus = cpumask_of_node(nid);
	pr_info("nodo %d: %d CPUs, distancia a si mismo = %d\n",
		nid, cpumask_weight(cpus), node_distance(nid, nid));
}

/* de un nucleo a su nodo, y de un nodo a la distancia con otro */
int mi_nodo = numa_node_id();          /* nodo del nucleo actual  */
int nodo_de_cpu3 = cpu_to_node(3);     /* nodo de un nucleo dado  */
int d = node_distance(0, 1);           /* 10 local, mayor si remoto */

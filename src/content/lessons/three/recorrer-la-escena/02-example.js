import * as THREE from 'three';

const scene = new THREE.Scene();
const grupo = new THREE.Group();
grupo.name = 'vehiculo';
const malla = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
malla.name = 'carroceria';
grupo.add(malla);
scene.add(grupo);

const visitados = [];
scene.traverse((nodo) => visitados.push(nodo.type));
console.log('recorrido completo:', visitados);          // Scene, Group, Mesh

const ancestros = [];
malla.traverseAncestors((nodo) => ancestros.push(nodo.type));
console.log('ancestros:', ancestros);                    // Group, Scene

grupo.visible = false;
const visibles = [];
scene.traverseVisible((nodo) => visibles.push(nodo.type));
console.log('solo visibles:', visibles);                 // Scene

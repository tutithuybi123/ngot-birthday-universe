import * as THREE from 'three';

export function meadowHeight(x: number, z: number): number {
  const distance = Math.max(0, Math.min(1, (-z - 1) / 9));
  return 0.025 + distance * (0.55 + Math.sin(x * 0.23 + z * 0.45) * 0.32 + Math.cos(z * 0.5) * 0.18);
}

export function meadowRoad(z: number): { x: number; width: number } {
  const t = Math.max(0, Math.min(1, (12 - z) / 20));
  return { x: -1.2 + Math.sin(t * Math.PI * 2.1 - 0.45) * 3.7, width: 4.8 * (1 - t) + 0.22 };
}

function hill(color: string, z: number, ridge: number[]): THREE.Mesh {
  const outline = new THREE.Shape();
  outline.moveTo(-32, -4);
  outline.lineTo(-32, ridge[0]);
  for (let i = 0; i < ridge.length - 1; i++) {
    const left = -32 + i * 64 / (ridge.length - 1), right = -32 + (i + 1) * 64 / (ridge.length - 1);
    outline.bezierCurveTo(left + 5, ridge[i], right - 5, ridge[i + 1], right, ridge[i + 1]);
  }
  outline.lineTo(32, -4);
  outline.closePath();
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(outline, 24), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  mesh.position.set(0, 0, z);
  return mesh;
}

export function meadowTerrain(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'rolling-meadow';
  const terrain = new THREE.PlaneGeometry(72, 20, 48, 64);
  terrain.rotateX(-Math.PI / 2);
  const points = terrain.getAttribute('position');
  const colors: number[] = [];
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), z = points.getZ(i) + 2;
    points.setXYZ(i, x, meadowHeight(x, z), z);
    const color = new THREE.Color('#c1d89a').lerp(new THREE.Color('#a6c887'), Math.min(0.65, Math.max(0, -z / 36)));
    colors.push(color.r, color.g, color.b);
  }
  terrain.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrain.computeVertexNormals();
  root.add(new THREE.Mesh(terrain, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  const roadPoints: number[] = [], indices: number[] = [];
  for (let i = 0; i <= 100; i++) {
    const z = 12 - i * 0.2, road = meadowRoad(z);
    for (const side of [-1, 1]) {
      const x = road.x + side * road.width / 2;
      roadPoints.push(x, meadowHeight(x, z) + 0.014, z);
    }
    if (i < 100) { const a = i * 2; indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(roadPoints, 3));
  geometry.setIndex(indices);
  const road = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: '#eee0b6', side: THREE.DoubleSide }));
  road.name = 'winding-meadow-road';
  root.add(road);
  root.add(hill('#b2d1a0', -12, [-1.5, -0.2, -0.8, 0.3, -1.4, -0.1, -0.9]));
  root.add(hill('#9fc48c', -10, [-1, 0.3, -0.7, 0.7, -0.3, 0.5, -0.4]));
  root.add(hill('#afce90', -8, [-0.4, 0.7, -0.2, 0.5, -0.1, 0.9, 0.3]));
  return root;
}
